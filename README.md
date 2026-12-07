# EcoPonto

Aplicativo para encontrar pontos de coleta, registrar descartes com foto e localização e acompanhar a pontuação de reciclagem. Os registros passam por validação administrativa antes de somar pontos.

Foi desenvolvido como projeto acadêmico em equipe, usando Ionic, Angular e Capacitor. O login usa Firebase Auth e os dados ficam no Firestore. O mapa utiliza MapLibre e Geoapify.

## Executar

Use Node.js 24. Configure o seu projeto Firebase, a chave de mapas e a origem dos pontos de coleta em `src/environments/environment.ts` e `environment.prod.ts`.

```bash
npm ci
npm start
```

Abra `http://localhost:4200`.

As regras do banco estão em `firestore.rules`. O cadastro cria usuários comuns; a primeira conta administrativa deve ser configurada por um responsável no Firebase. Veja [configuração de acesso](docs/SEGURANCA.md).

## Build e testes

```bash
npm run build
npm run test:unit
npm run test:toolchain
npm run test:rules
```

Os testes de regras precisam de Java 21 e usam o Firestore Emulator com dados fictícios. A pontuação e a validação do descarte são gravadas na mesma transação.

Para Android, configure o SDK e o JDK exigidos pelo projeto em `android/`, depois execute `npx cap sync android`. O comando `npm run apk` é específico de Windows e também copia o APK de debug para a Área de Trabalho.

## Pontos de coleta

A pasta [eco-api](eco-api/README.md) contém uma API auxiliar em Express. Ela só é usada pelo app se `apiPontosColetaUrl` apontar para esse endereço. O arquivo `backend_schema.sql` é uma modelagem SQL separada; o aplicativo atual usa Firestore.

Projeto de Gabriel Suliano, Samuel Valentim e Beatriz Freitas. [Licença](LICENSE).
