# Mapa de Calor

> **Pagina:** `packages/frontend/src/pages/Heatmap.tsx` (`/heatmap`, "Mapa de calor" na sidebar)
> **Backend:** `GET/PATCH /api/tracking/heatmap/settings`, `GET /api/tracking/heatmap/pages`, `GET /api/tracking/heatmap`, `GET /api/tracking/heatmap/ads` → `TrackingService`
> **Snippet:** `HEAT_SOURCE` em `packages/backend/src/modules/tracking/tracker-script.ts`
> **Banco:** `supabase/migrations/20261002120000_base.sql`, trechos `20261129120000_mapa_de_calor.sql` e (demonstracao) `20261129130000_area_demo.sql`
> **Ultima atualizacao:** 2026-11-29
>
> **Antes de funcionar:** rodar a migration no SQL Editor do Supabase, fazer o deploy e ligar "Coletar" na pagina.

## 1. Proposito

Mostrar onde os visitantes clicam na pagina de vendas e em que parte dela passam o tempo, e comparar os anuncios pelo engajamento de quem chega por eles (rolagem, cliques, tempo e ida ao checkout).

## 2. Coleta

Desligada por padrao, por area (`workspaces.heatmap_enabled`). Ligada, o `tracker.js` da area ganha o bloco `HEAT_SOURCE`; desligada, o script fica igual ao de antes (o teste de tamanho continua abaixo de 5 KB comprimido). A troca chega as paginas em ate ~5 minutos (cache da CDN do `tracker.js`).

O bloco manda, junto de cada `page_exit`, o campo `heat`:

| Campo | O que e |
|---|---|
| `w` | Largura da janela (abaixo de 768px = celular) |
| `h` | Altura da pagina, em px |
| `d` | Rolagem maxima: a borda de baixo da tela, em % da altura |
| `c` | Ate 30 cliques: `[x em milesimos da largura, y em px da pagina]` |
| `a` | 20 numeros: segundos em que cada faixa de 5% da altura esteve na tela |

Regras:

| ID | Regra |
|---|---|
| RN-01 | O tempo vai para as faixas que estavam na tela desde a medicao anterior. Mede ao rolar (250ms depois), a cada 5s e ao sair |
| RN-02 | Aba escondida nao conta; nenhum intervalo passa de 60s (computador que dormiu) |
| RN-03 | Clique sem posicao (teclado) nao conta |
| RN-04 | Os dados sao acumulados desde a abertura da pagina; como cada exibicao manda ate 3 `page_exit`, a leitura fica com o de maior duracao por (`session_id`, `page_id`) |
| RN-05 | `/collect` valida e limita tudo (`heatData` em `collect-payload.ts`); `heat` em outro tipo de evento e descartado |
| RN-06 | O `heat` fica em `tracking_events.metadata` e sai com a retencao dos eventos (30 dias) |

## 3. Leitura

| Funcao (RPC) | Endpoint | O que faz |
|---|---|---|
| `tracking_heat_views` | (interna) | Um `page_exit` por exibicao, com aparelho, rolagem, altura e o anuncio da sessao |
| `tracking_heatmap_pages` | `/tracking/heatmap/pages` | Ate 50 paginas com mapa no periodo, com exibicoes no celular e no computador |
| `tracking_heatmap` | `/tracking/heatmap` | Uma pagina num aparelho (e, se pedido, so de um anuncio): cliques em quadros de 2% da largura x 0,25% da altura, altura mediana, rolagem media, alcance e atencao por faixa |
| `tracking_ad_engagement` | `/tracking/heatmap/ads` | Por anuncio: exibicoes, rolagem media, % que passou da metade, % que chegou a 90%, cliques por exibicao, tempo medio e % que foi ao checkout |

O anuncio de uma visita sai como na Jornada do cliente: `ad_id` da URL; senao o id numerico dentro do `utm_content`; senao o proprio `utm_content`. O nome vem de `ads.facebook_ad_id`.

A altura de cada exibicao e normalizada (o y do clique vira fracao da altura daquela exibicao), porque a mesma pagina tem alturas diferentes em telas diferentes.

## 4. Tela

- Seletor de pagina, aparelho (celular/computador), modo ("Calor + cliques", o padrao; "So calor"; "So cliques") e "Mostrar pagina".
- A pagina aparece num `iframe` com `sandbox` vazio: sem scripts, entao o tracker nao roda e a visita nao conta. Sites que proibem ser abertos dentro de outro (`X-Frame-Options`) aparecem em branco; o mapa continua sobre um fundo neutro. Partes que dependem de JavaScript podem nao aparecer.
- Paginas com foto (`SNAPSHOTS` em `HeatmapView.tsx`, imagens em `packages/frontend/public/heatmap/`) aparecem pela foto, no lugar do iframe. Serve para pagina feita em JavaScript (fica em branco sem scripts) e para a que usa altura de tela (`vh`), que estica quando o iframe tem a altura da pagina inteira. A foto e tirada numa tela de 390px (celular) e 1366px (computador), e os cliques e as faixas sao posicionados pela altura dela. Hoje: `lt.allantracker.com/`, a pagina da area de demonstracao.
- Cores: escala de calor amarelo-claro, laranja, vermelho e vinho (mais tempo ou mais cliques).
- Cliques: manchas que se fundem onde ha muitos cliques, com nucleo vermelho/vinho.
- Calor: degrade continuo pela pagina, pelo tempo medio na tela de cada faixa de 5% (vai so ate o vermelho; com os cliques por cima, fica mais leve), com linhas onde 75%, 50% e 25% das pessoas ainda estavam. O mouse mostra a faixa (tempo e alcance) e os cliques em volta.
- Tabela de engajamento por anuncio: ordenavel por coluna, destaca o melhor de cada coluna, e anuncios com menos de 10 exibicoes vao para o fim. Clicar num anuncio filtra o mapa.

## 5. Edge Cases

| Caso | Comportamento |
|---|---|
| Migration nao rodou | `tracker.js` sai sem o bloco (erro vale "desligado", cacheado 5 min); a pagina avisa para rodar a migration |
| Pagina sem exibicoes no aparelho | Mensagem no lugar do mapa |
| Anuncio sem nome sincronizado | Mostra o id do anuncio |
| Area de demonstracao | A area de demonstracao (botao no seletor de areas, ou `dados_demo.sql`) vem com o mapa ligado e um `page_exit` com `heat` para cada visita a `https://lt.allantracker.com/` (trecho `20261129130000_area_demo.sql` da migration base): alturas medidas da pagina (13518px no celular, 9809px no computador) e cliques no video, nos botoes de compra, no texto e no rodape |
