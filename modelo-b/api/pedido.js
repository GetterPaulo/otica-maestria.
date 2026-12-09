// Função serverless (Vercel/Netlify-style): repassa o pedido ao webhook do Connect.
// Variáveis de ambiente (NUNCA no navegador): CONNECT_WORKFLOWS_URL, CONNECT_WORKFLOWS_TOKEN
// Automação do Connect: "Site Ótica Maestria - novo pedido" (id 65c80f2d-8531-45b9-b0f2-a96910512514), cabeçalho X-Webhook-Token.
// [PENDENTE] Trocar DOMINIO-REAL pelo domínio publicado (ou definir ORIGENS_PERMITIDAS, separadas por vírgula).
// Limite de requisições em memória é só um freio mínimo (não vale entre instâncias serverless);
// antes de divulgar em anúncio, use rate limit da hospedagem, KV ou Turnstile.
const hits = new Map();
const ORIGENS = new Set((process.env.ORIGENS_PERMITIDAS || "https://DOMINIO-REAL").split(",").map(s => s.trim()));

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  if (!ORIGENS.has(req.headers.origin || "")) return res.status(403).end();
  if (Number(req.headers["content-length"] || 0) > 10000) return res.status(413).end();

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "x";
  const agora = Date.now(), lista = (hits.get(ip) || []).filter(t => agora - t < 60000);
  if (lista.length >= 5) return res.status(429).end();
  hits.set(ip, lista.concat(agora));
  if (hits.size > 5000) hits.clear(); // evita crescer sem limite

  const b = req.body && typeof req.body === "object" ? req.body : {};
  if (b.site) return res.status(204).end(); // honeypot: finge sucesso
  const nome = String(b.nome || "").trim().slice(0, 80);
  const tel = String(b.telefone || "").replace(/\D/g, "");
  if (nome.length < 2 || tel.length < 10 || tel.length > 13 || !Array.isArray(b.itens) || !b.itens.length) return res.status(400).end();

  const itens = b.itens.slice(0, 30).map(i => ({
    nome: String((i && i.nome) || "").slice(0, 80),
    q: Math.min(99, Math.max(1, Number(i && i.q) || 1))
  }));

  try {
    const r = await fetch(process.env.CONNECT_WORKFLOWS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Webhook-Token": process.env.CONNECT_WORKFLOWS_TOKEN },
      body: JSON.stringify({ numero: String(b.numero || "").slice(0, 20), nome, telefone: tel, itens, resumo: itens.map(i => "- " + i.q + "x " + i.nome).join("\n"), obs: String(b.obs || "").slice(0, 500) })
    });
    return res.status(r.ok ? 200 : 502).end();
  } catch (e) { return res.status(502).end(); } // sem detalhes na resposta
};
