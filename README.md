# Já Joguei — minha estante de jogos

Aplicativo web simples e acolhedor para guardar os jogos que você já jogou:
cada jogo vira um **livrinho de lombada colorida numa estante de madeira** e,
ao tocar nele, o livro abre numa **página pautada** com a capa real, sua nota
e suas anotações.

## Como é

- **Uma tela só**: a estante, agrupada por situação (Jogando, Terminei,
  Quero jogar, Abandonei), com busca discreta e etiquetas simples de filtro.
- **Livro aberto**: capa real do jogo, nota em estrelas, situação, horas,
  favorito e anotações em página de caderno.
- **Adicionar sem burocracia**: digite o nome, escolha o resultado e a busca
  automática preenche capa, ano, gênero, desenvolvedora e sinopse
  (RAWG → Steam → Wikipedia; tudo editável, cadastro manual continua).
- Login com email/senha ou Google; jogos salvos na sua conta (Firestore).
- Exportar ranking e lixeira ficam recolhidos no menu "···".

Recursos antigos (estatísticas, coleções, fila, diário) saíram da frente para
o app ficar simples; os dados continuam preservados.

Teste agora mesmo :)
https://ja-joguei.netlify.app/

## Busca de capas e informações

A busca usa, nesta ordem: RAWG (chave `RAWG_KEY` na função Netlify
`netlify/functions/game-search.js`), Steam (mesma função, pois a loja não
libera CORS) e Wikipedia PT (direto do navegador). Sem a chave da RAWG, a
busca cai automaticamente para Steam/Wikipedia.
