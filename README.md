# VIDA NA TERRA — protótipo 3D inicial

Primeiro protótipo do jogo educacional usando HTML, CSS, JavaScript e Babylon.js.

## Executar

1. Extraia a pasta `VIDA_NA_TERRA_Babylon`.
2. Abra `index.html` em um navegador com acesso à internet, ou use a extensão Live Server no Visual Studio Code.
3. Clique em **ENTRAR NO MUNDO**.
4. Use WASD para movimentar, Shift para correr e o mouse para girar a câmera.

A biblioteca Babylon.js é carregada pelo CDN oficial `cdn.babylonjs.com`, portanto é necessária conexão com a internet.

## Publicar no GitHub Pages

1. Crie um repositório GitHub chamado `vida-na-terra`.
2. Envie `index.html`, `styles.css`, `app.js` e este README para a raiz do repositório.
3. Abra Settings → Pages.
4. Em Build and deployment, selecione Deploy from a branch.
5. Selecione `main` e `/ (root)`, depois Save.

## Estrutura prevista para evolução

- `index.html`: entrada do jogo.
- `styles.css`: interface e HUD.
- `app.js`: cena 3D, câmera e controles.
- `firebase-config.js`: será criado na etapa de integração com Firebase.
- `src/`: futuramente separaremos personagem, mundo, missões, economia e multiplayer.

## Importante

Este é um protótipo local: ainda não possui login, banco de dados, multiplayer ou salvamento de progresso. Não coloque senhas, chaves privadas ou credenciais de servidor no JavaScript público. Na integração Firebase, usaremos configuração pública do projeto e regras de segurança adequadas. A validação de recompensas, dinheiro, inventário e resultados de aprendizagem deverá ocorrer em ambiente confiável no servidor.
