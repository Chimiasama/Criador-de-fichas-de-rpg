# Plano de implantação da Forja de Fichas

1. Criar um workflow manual no GitHub Actions. Verificar tipos, compilar e rodar testes de navegador antes de empacotar o aplicativo Android e anexar o APK à execução.
2. Proteger os dados. Validar fichas e backups antes de importá-los, pedir confirmação para substituir a coleção e exibir o estado do salvamento. Migrar o armazenamento da coleção para IndexedDB com leitura do formato local anterior.
3. Corrigir a impressão de várias páginas e testar a fidelidade de imagens no editor, no PDF, no SVG e no PNG. Revisar os 14 moldes quanto ao espaço disponível, incluindo formatos pequenos.
4. Simplificar Nova ficha com entradas por sistema, por layout e em branco. Mostrar prévias e permitir salvar um molde com ou sem preenchimento.
5. Dar à imagem quatro usos. Retrato dentro de um bloco, carimbo posicionado livremente, marca d’água atrás dos campos e estampa repetida. Preservar arte decorativa na ficha em branco.
6. Verificar os fluxos em desktop e em tela móvel. Rodar a suíte, gerar o APK e verificar a instalação em Android quando houver um dispositivo disponível.

## Critérios de aceitação

- Um JSON incompatível deixa os dados atuais intactos e apresenta um erro legível.
- A coleção e as imagens sobrevivem ao recarregamento. Uma falha de gravação fica visível.
- Um documento de quatro páginas gera um PDF de quatro páginas em impressão página por folha.
- O menu principal permanece acessível em desktop, tablet e celular.
- Uma execução manual bem-sucedida oferece um APK instalável. O APK de depuração destina-se ao teste direto, e uma distribuição com assinatura própria é uma etapa separada.

## Rodar e instalar

- Use Node.js 24 e `npm ci --legacy-peer-deps`. O parâmetro resolve o conflito de peer opcional entre as versões de Vite e esbuild declaradas no projeto.
- Execute `npm run lint`, `npm run build`, `npx playwright install chromium` e `npm test`.
- No GitHub, abra **Actions → Testes e APK Android → Run workflow**. Na execução concluída, baixe **forja-de-fichas-android**, extraia `app-debug.apk` e abra o arquivo no Android (6.0 ou superior).
- Para gerar localmente, instale o JDK 21 e o SDK Android 35, execute `npm run android:prepare` depois da build web e rode `android/gradlew -p android assembleDebug`. O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`.
- Cada ambiente de compilação pode usar uma chave de depuração diferente. Antes de desinstalar uma versão por incompatibilidade de assinatura, exporte um backup das fichas.
