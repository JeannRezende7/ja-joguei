# Diário de Jogos

Aplicativo web para registrar os jogos que você jogou: capa real, nota em
estrelas, situação, horas, favorito e anotações datadas — como um diário
editorial da sua vida jogando.

## Como é

- **Três abas**: **Diário** (estatísticas, jogando agora e anotações
  recentes), **Coleção** (grade densa de capas com busca e filtros por
  situação) e **Ano** (retrospectiva dos jogos zerados por ano e mês).
- **Tema claro e escuro**, alternáveis pelo botão lua/sol, seguindo o
  aparelho ao abrir e lembrando a preferência.
- **Folha do jogo**: ao tocar numa capa, dá para avaliar, mudar a situação,
  ajustar horas, favoritar e escrever a anotação ali mesmo.
- **Registrar sem burocracia**: digite o nome, escolha o resultado e a busca
  automática preenche capa, ano, gênero, desenvolvedora e sinopse
  (RAWG → Steam → Wikipedia; tudo editável, cadastro manual continua).
- Login com email/senha ou Google; jogos salvos na sua conta (Firestore).
- **Instalável pela web (PWA)**: opção "Instalar app" no cabeçalho, no menu
  "···" e na tela de login. No Android/computador abre o convite do
  navegador; no iPhone, mostra o caminho Compartilhar → Adicionar à Tela
  de Início. O visual do app, fontes e capas já vistas ficam em cache só
  no aparelho para abrir rápido (e abrir offline, com aviso); instalar
  não cria leitura nem escrita nova no banco.
- Exportar ranking e lixeira ficam recolhidos no menu "···".

Teste agora mesmo :)
https://ja-joguei.netlify.app/

## Busca de capas e informações

A busca usa, nesta ordem: RAWG (chave `RAWG_KEY` na função Netlify
`netlify/functions/game-search.js`), Steam (mesma função, pois a loja não
libera CORS) e Wikipedia PT (direto do navegador). Sem a chave da RAWG, a
busca cai automaticamente para Steam/Wikipedia.
