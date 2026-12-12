# Já Joguei — minha vitrine de jogos

Aplicativo web simples e acolhedor para guardar os jogos que você já jogou:
a capa de cada jogo flutua em destaque numa **vitrine escura elegante** e,
ao tocar nela, abre uma **página pautada** com a capa real, sua nota
e suas anotações.

## Como é

- **Livro com vitrine**: lombada em tinta azul-marinho com menu lateral de
  divisórias coloridas (Vitrine, Jogando, Terminei, Quero jogar, Favoritos,
  Anotações, Opções), **recolhível** para dar espaço à vitrine escura de
  moldura dourada sobre a página pautada creme. Capas carimbadas com a
  situação; carimbos e reflexo podem ser desligados em Opções.
- **Livro aberto**: capa real do jogo, nota em estrelas, situação, horas,
  favorito e anotações em página de caderno.
- **Adicionar sem burocracia**: digite o nome, escolha o resultado e a busca
  automática preenche capa, ano, gênero, desenvolvedora e sinopse
  (RAWG → Steam → Wikipedia; tudo editável, cadastro manual continua).
- Login com email/senha ou Google; jogos salvos na sua conta (Firestore).
- Exportar ranking, lixeira e sair da conta ficam na divisória Opções.

Recursos antigos (estatísticas, coleções, fila, diário) saíram da frente para
o app ficar simples; os dados continuam preservados.

Teste agora mesmo :)
https://ja-joguei.netlify.app/

## Busca de capas e informações

A busca usa, nesta ordem: RAWG (chave `RAWG_KEY` na função Netlify
`netlify/functions/game-search.js`), Steam (mesma função, pois a loja não
libera CORS) e Wikipedia PT (direto do navegador). Sem a chave da RAWG, a
busca cai automaticamente para Steam/Wikipedia.
