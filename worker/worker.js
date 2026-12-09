// Recebe o pedido dos sites (POST /api/pedido) e repassa ao webhook do Connect.
// Segredos (wrangler secret put): CONNECT_WORKFLOWS_URL, CONNECT_WORKFLOWS_TOKEN. Nunca no navegador.
const hits = new Map();
const fim = (status) => new Response(null, { status });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== "/api/pedido") return env.ASSETS.fetch(req);
    if (req.method !== "POST") return fim(405);
    const origens = String(env.ORIGENS_PERMITIDAS || "").split(",").map(s => s.trim());
    if (!origens.includes(req.headers.get("origin") || "")) return fim(403);

    const ip = req.headers.get("cf-connecting-ip") || "x";
    const agora = Date.now(), lista = (hits.get(ip) || []).filter(t => agora - t < 60000);
    if (lista.length >= 5) return fim(429);
    hits.set(ip, lista.concat(agora));
    if (hits.size > 5000) hits.clear();

    const texto = await req.text();
    if (texto.length > 10000) return fim(413);
    let b; try { b = JSON.parse(texto); } catch (e) { return fim(400); }
    if (!b || typeof b !== "object") return fim(400);
    if (b.site) return fim(204); // honeypot
    const nome = String(b.nome || "").trim().slice(0, 80);
    const tel = String(b.telefone || "").replace(/\D/g, "");
    if (nome.length < 2 || tel.length < 10 || tel.length > 13 || !Array.isArray(b.itens) || !b.itens.length) return fim(400);
    const itens = b.itens.slice(0, 30).map(i => ({ nome: String((i && i.nome) || "").slice(0, 80), q: Math.min(99, Math.max(1, Number(i && i.q) || 1)) }));
    try {
      const r = await fetch(env.CONNECT_WORKFLOWS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Webhook-Token": env.CONNECT_WORKFLOWS_TOKEN },
        body: JSON.stringify({ numero: String(b.numero || "").slice(0, 20), nome, telefone: tel, itens, resumo: itens.map(i => "- " + i.q + "x " + i.nome).join("\n"), obs: String(b.obs || "").slice(0, 500) })
      });
      return fim(r.ok ? 200 : 502);
    } catch (e) { return fim(502); }
  }
};
