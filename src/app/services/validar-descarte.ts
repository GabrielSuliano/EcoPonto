import type { Firestore } from 'firebase/firestore';
import { doc, increment, runTransaction, serverTimestamp } from 'firebase/firestore';

/** Valida e pontua na mesma transação; retries não duplicam a recompensa. */
export async function validarDescarteAtomico(banco: Firestore, id: string): Promise<boolean> {
  const registroRef = doc(banco, 'descartes', id);
  return runTransaction(banco, async transacao => {
    const snapshot = await transacao.get(registroRef);
    if (!snapshot.exists() || snapshot.data()['status'] === 'validado') {
      return false;
    }
    const registro = snapshot.data();
    if (registro['status'] !== 'pendente' || typeof registro['usuarioId'] !== 'string'
        || !registro['usuarioId'] || registro['usuarioId'].includes('/')) {
      throw new Error('registro-descarte-invalido');
    }
    transacao.update(registroRef, {
      status: 'validado',
      validadoEm: serverTimestamp()
    });
    transacao.set(doc(banco, 'ranking', registro['usuarioId']), {
      uid: registro['usuarioId'],
      email: registro['email'],
      pontos: increment(10),
      atualizadoEm: serverTimestamp()
    }, { merge: true });
    return true;
  });
}
