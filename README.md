# Ótica Maestria — sites de demonstração + proposta

Dois modelos de site para a Ótica Maestria (Belo Horizonte, 2 lojas: Rua Cisplatina 277, Caiçara; Rua Rio de Janeiro 300, Centro), mais a página da proposta. Projeto da Connect Channels Solutions.

| Pasta | O que é |
|---|---|
| `modelo-a/` | Modelo A, editorial (estilo revista), vídeo de abertura |
| `modelo-b/` | Modelo B, catálogo (estilo loja), filtros e ordenação |
| `proposta/` | Página da proposta com os dois modelos, vídeo e planos |
| `worker/` | Worker do Cloudflare que recebe o pedido (`POST /api/pedido`) e repassa ao Connect |

Os sites são HTML, CSS e JavaScript puros, sem build. Os dois têm: vitrine, carrinho "Meu pedido" (gaveta) com limpar pedido, envio do pedido por WhatsApp com mensagem pronta, registro do pedido no Connect, LGPD, SEO básico, segurança (CSP, sem HTML montado por texto, honeypot) e layout responsivo. Fotos e vídeo são de **demonstração**.

## Rodar localmente
```
cd modelo-a && python3 -m http.server 8765   # http://localhost:8765
cd modelo-b && python3 -m http.server 8766   # http://localhost:8766
cd proposta && python3 -m http.server 8767   # http://localhost:8767
```
O envio ao Connect só funciona com o servidor de pedido (abaixo); sem ele, o WhatsApp abre normalmente e o pedido não é gravado.

## Configurar a loja
`modelo-*/js/config.js`: nome, WhatsApp (`whatsapp`), lojas, avisos, mídia. `modelo-*/js/produtos.js`: catálogo.

## Pedido → Connect
- Automação do Connect: "Site Ótica Maestria - novo pedido" (cria contato e card no painel de pedidos). Receita: webhook interno → criar contato → criar card.
- O servidor de pedido recebe `{numero, nome, telefone, itens, obs}` e chama o webhook com o cabeçalho `X-Webhook-Token`.
- Variáveis (nunca no navegador nem no Git): `CONNECT_WORKFLOWS_URL`, `CONNECT_WORKFLOWS_TOKEN`, `ORIGENS_PERMITIDAS` (origens do site, separadas por vírgula).
- Opções: Cloudflare Worker (`worker/`, `npx wrangler secret put ...` e `npx wrangler deploy`) ou função serverless da Vercel (`modelo-*/api/pedido.js` + `vercel.json` com os cabeçalhos de segurança).

## Publicar (Cloudflare)
Um único projeto da Cloudflare (Workers com arquivos estáticos, o formato novo das Pages) serve tudo no endereço `https://otica-maestria.getterpaulo.workers.dev`:
`/` é a proposta, `/modelo-a/` e `/modelo-b/` são os modelos.

```
bash scripts/montar.sh
npx wrangler deploy
```
- `scripts/montar.sh` copia `proposta/`, `modelo-a/` e `modelo-b/` para a pasta `site/` (que não vai para o Git) e junta `publicar/_headers` (cabeçalhos de segurança no formato da Cloudflare) e `publicar/robots.txt` (fora do Google).
- Na demonstração o carrinho manda o pedido só pelo WhatsApp (`endpointPedido: ""` em `js/config.js`). Para gravar no Connect, publicar o servidor de pedido (`worker/` ou `api/`) e voltar `endpointPedido` para `/api/pedido`.
- `wrangler.jsonc` na raiz manda publicar a pasta `site/`. Atenção: o Wrangler 4 transforma `pages project create` num Worker e escolhe sozinho a pasta (escolheu `modelo-a`); por isso a pasta está fixa nesse arquivo.
- Testar antes: `npx wrangler pages dev site --port 8790` (respeita o `_headers`, diferente do `python -m http.server`).

## Por que os links não abriam para a cliente
1. Os botões "Ver o site" apontavam para `claude.ai/artifact/...`. Artefato do Claude é privado da conta de quem criou. No celular do Paulo abria porque ele estava logado; para a cliente, o Claude pedia login.
2. O Worker em `worker/` procurava a pasta `./public`, que não existe no repositório, por isso `maestria.getterpaulo.workers.dev` respondia 404.
3. Os modelos e a proposta nunca tinham sido publicados num endereço próprio, então não havia para onde apontar os botões.

## Pendências da loja (antes de ir ao ar)
WhatsApp oficial (o número atual veio de um post e não foi confirmado), horário de funcionamento, texto de privacidade, fotos reais dos produtos e das fachadas, telefone da loja do Centro, e confirmação do plano e valores comerciais.

## Créditos
Fotos de demonstração de Wikimedia Commons (ver `modelo-a/img/CREDITOS.txt` e `modelo-b/img/CREDITOS.txt`). Trilha instrumental do vídeo da proposta: original, sintetizada para este projeto.

## Segurança
Sem segredos neste repositório. Não versionar `.env*`. Antes de divulgar em anúncio, usar limite de requisições da hospedagem (KV ou Turnstile), pois o limite em memória é só um freio mínimo.
