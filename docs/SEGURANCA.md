# Autorização e validação

O cadastro público cria apenas usuários comuns. O cliente não atribui privilégios por e-mail: o papel administrativo vem do documento persistido no Firestore, protegido pelas regras.

Para o primeiro administrador, um responsável autorizado deve conferir a identidade e promover o UID no Console Firebase ou em ferramenta administrativa confiável. Nunca conceder privilégios por e-mail informado no cadastro. As contas administrativas já persistidas precisam ser revisadas separadamente; esta alteração não revoga acessos existentes.

O histórico individual consulta por UID, conforme a regra de propriedade. A validação de descarte e o incremento do ranking usam uma transação para evitar pontuação duplicada em validações concorrentes e escritas parciais.

O comando de teste de regras usa apenas o Emulator, com identidades e dados fictícios. Não acessa o projeto Firebase real. As regras versionadas precisam ser implantadas explicitamente e conferidas no projeto proprietário; merge no GitHub não comprova implantação no Firebase.

O ranking atual inclui e-mail e pode ser lido por usuários autenticados. Antes de liberar para pessoas reais, definir uma política de identidade pública e migrar dados de exibição. App Check e restrições das chaves devem ser verificados no Console; não são comprovados pelo código do cliente.

## Dependências verificadas

Angular permanece na linha 20 com patches atualizados. Capacitor core/Android/CLI foram alinhados na linha 8; MapLibre foi atualizado para uma versão corrigida, com importação adaptada e build validado. Firebase Tools usa a linha 15. Os overrides de gRPC e tar removem avisos de alta gravidade nos componentes transitivos; a criação/extração de arquivos consumida pela CLI tem teste de compatibilidade.

O npm audit continua indicando avisos moderados transitivos no ecossistema da ferramenta Firebase. Não se deve interpretar a ausência de alertas altos/críticos na consulta desta revisão como garantia de segurança. APK, câmera, localização e comportamento em dispositivos Android precisam de validação específica antes de distribuir uma nova versão.

O build usa `@angular/build`, removendo dependências legadas de Webpack que não eram necessárias ao builder de aplicação. A suíte Angular existente também é executada em ChromeHeadless no CI. A auditoria completa desta revisão registrou 23 avisos moderados e nenhum alto/crítico; o resultado pode mudar quando novos avisos forem publicados.
