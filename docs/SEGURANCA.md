# Acesso e configuração do Firebase

## Contas administrativas

O cadastro público cria usuários comuns. O papel administrativo fica no documento do usuário no Firestore e é protegido pelas regras de acesso.

Para configurar o primeiro administrador, um responsável deve confirmar a identidade e promover o UID pelo Console Firebase ou por uma ferramenta administrativa confiável. Contas administrativas criadas em versões anteriores precisam ser revisadas separadamente.

## Descartes e ranking

Cada usuário consulta seu histórico pelo UID. A validação de um descarte e o acréscimo dos pontos são feitos na mesma transação, evitando pontuação duplicada em validações concorrentes.

O ranking contém e-mail e permite leitura por usuários autenticados. Antes de usar com dados de pessoas reais, defina quais informações devem ser públicas e adapte os documentos existentes. A foto do descarte é gravada como `fotoDataUrl` no próprio documento; considere o limite de tamanho do Firestore.

## Regras e testes

`npm run test:rules` executa os testes com dados fictícios no Firestore Emulator. As regras usadas pelo projeto estão em `firestore.rules`; a publicação delas no Firebase é separada do push para o GitHub.

Confira no Console as regras publicadas, as restrições das chaves e o App Check. Para distribuir uma nova versão Android, valide também câmera, localização e mapa no dispositivo.

## Dependências

Use `npm ci` para instalar as versões do lockfile e `npm audit` para consultar os alertas atuais. O build usa `@angular/build`. Os testes de regras precisam de Java 21 e os scripts do projeto usam Node.js 24.
