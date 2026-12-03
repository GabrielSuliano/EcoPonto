import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where, deleteField } from 'firebase/firestore';
import { validarDescarteAtomico } from '../src/app/services/validar-descarte.ts';

let ambiente;
before(async () => {
  ambiente = await initializeTestEnvironment({ projectId: 'demo-ecoponto', firestore: {
    rules: await readFile(new URL('../firestore.rules', import.meta.url), 'utf8')
  }});
});
after(async () => ambiente?.cleanup());
beforeEach(async () => {
  await ambiente.clearFirestore();
  await ambiente.withSecurityRulesDisabled(async contexto => {
    const db = contexto.firestore();
    await setDoc(doc(db, 'usuarios', 'admin'), { tipo: 'admin', email: 'admin@example.invalid', nome: 'Admin' });
    await setDoc(doc(db, 'usuarios', 'alice'), { tipo: 'usuario', nome: 'Alice', email: 'alice@example.invalid' });
    await setDoc(doc(db, 'usuarios', 'bob'), { tipo: 'usuario', nome: 'Bob' });
    await setDoc(doc(db, 'descartes', 'registro'), { usuarioId: 'alice', email: 'alice@example.invalid', status: 'pendente' });
  });
});
const db = uid => ambiente.authenticatedContext(uid).firestore();
test('anônimo não lê usuários ou ranking', async () => {
  const anonimo = ambiente.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(anonimo, 'usuarios', 'alice')));
  await assertFails(getDocs(collection(anonimo, 'ranking')));
});
test('cadastro não pode criar administrador, mesmo com e-mail declarado', async () => {
  const cadastro = ambiente.authenticatedContext('novo', { email: 'admin@example.invalid', email_verified: true }).firestore();
  await assertFails(setDoc(doc(cadastro, 'usuarios', 'novo'), { tipo: 'admin' }));
  await assertSucceeds(setDoc(doc(cadastro, 'usuarios', 'novo'), { tipo: 'usuario' }));
});
test('usuário não promove a si próprio nem lê outro perfil', async () => {
  await assertFails(updateDoc(doc(db('alice'), 'usuarios', 'alice'), { tipo: 'admin' }));
  await assertFails(getDoc(doc(db('alice'), 'usuarios', 'bob')));
});
test('admin altera papel, mas não adiciona/remove outros campos', async () => {
  await assertSucceeds(updateDoc(doc(db('admin'), 'usuarios', 'bob'), { tipo: 'admin' }));
  await assertFails(updateDoc(doc(db('admin'), 'usuarios', 'alice'), { campoInjetado: true }));
  await assertFails(updateDoc(doc(db('admin'), 'usuarios', 'alice'), { nome: deleteField() }));
});
test('histórico por UID permite proprietário e bloqueia outro usuário', async () => {
  const historico = query(collection(db('alice'), 'descartes'), where('usuarioId', '==', 'alice'));
  assert.equal((await assertSucceeds(getDocs(historico))).size, 1);
  await assertFails(getDoc(doc(db('bob'), 'descartes', 'registro')));
});
test('usuário não cria descarte validado nem pontua diretamente', async () => {
  await assertFails(setDoc(doc(db('alice'), 'descartes', 'forjado'), { usuarioId: 'alice', status: 'validado' }));
  await assertFails(setDoc(doc(db('alice'), 'ranking', 'alice'), { pontos: 1000 }));
});
test('validações concorrentes pontuam exatamente uma vez', async () => {
  const banco = db('admin');
  const resultados = await Promise.all([validarDescarteAtomico(banco, 'registro'), validarDescarteAtomico(banco, 'registro')]);
  assert.equal(resultados.filter(Boolean).length, 1);
  assert.equal((await getDoc(doc(banco, 'ranking', 'alice'))).data().pontos, 10);
  assert.equal(await validarDescarteAtomico(banco, 'registro'), false);
});
test('validação não autorizada falha sem alterar status/pontos', async () => {
  await assertFails(validarDescarteAtomico(db('alice'), 'registro'));
  const banco = db('admin');
  assert.equal((await getDoc(doc(banco, 'descartes', 'registro'))).data().status, 'pendente');
  assert.equal((await getDoc(doc(banco, 'ranking', 'alice'))).exists(), false);
});
