# 🎮 Já Joguei - Gerenciador de Jogos

Aplicativo web para organizar e gerenciar sua biblioteca de jogos pessoal.

## 🚀 Recursos

- ✅ Sistema de Login (Email/Senha ou Google Demo)
- ✅ Adicionar, editar e deletar jogos
- ✅ Avaliação com estrelas (1-5)
- ✅ Status (Completado, Jogando, Abandonado, Backlog)
- ✅ Múltiplas plataformas (PC, PlayStation, Xbox, Switch, Mobile)
- ✅ Tags/Gêneros personalizáveis
- ✅ Registro de horas jogadas e data de finalização
- ✅ Notas e comentários pessoais
- ✅ Filtros por status e plataforma
- ✅ Busca por nome
- ✅ Estatísticas (total, completados, média de notas, horas)
- ✅ **Estante de jogos**: biblioteca como prateleira de madeira, capas reais em pé agrupadas por situação (grade e lista compacta continuam disponíveis)
- ✅ **Busca automática**: digitar o nome busca em RAWG, Steam e Wikipedia e preenche capa, ano, gênero, desenvolvedora e sinopse (tudo editável; cadastro manual continua)
- ✅ Jogo sem capa ganha capa gerada com título e plataforma
- ✅ Design moderno e responsivo
- ✅ Dados salvos localmente no navegador

Teste agora mesmo :)
https://ja-joguei.netlify.app/

## 🔎 Busca de capas e informações

A busca usa, nesta ordem: RAWG (chave `RAWG_KEY` na função Netlify
`netlify/functions/game-search.js`), Steam (mesma função, pois a loja não
libera CORS) e Wikipedia PT (direto do navegador). Sem a chave da RAWG, a
busca cai automaticamente para Steam/Wikipedia.
