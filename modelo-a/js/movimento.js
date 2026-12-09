/* Movimento no padrão da connectchannelssolutions.com.br/sites/, sem biblioteca.
   Carregar no <head> SEM defer: liga html.mv antes da pintura e inicia o resto quando o DOM estiver pronto. */
(() => {
  "use strict";
  const H = document.documentElement;
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduz || !("IntersectionObserver" in window)) return;
  H.classList.add("mv");
  const seguranca = setTimeout(() => H.classList.add("mv-tudo"), 3000);

  const mouseFino = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const CARDS = ".grupo-card,.prod-card,.ferr-big,.ferr-card,.motivo,.guia-card,.dica-card,.marca,.publico,.card,.care-card,.bloco,.info-box,.valores li,.canal,.setores a,.comp,.ferr,.passo,.tempo li";
  const BRILHO = ".grupo-card,.prod-card,.guia-card,.dica-card,.motivo,.publico,.marca,.card,.care-card,.bloco,.canal,.setores a,.info-box";
  const TILT = ".grupo-card,.ferr-big,.prod-card,.mv-tilt-on";
  const MAG = ".btn,.lista-btn";

  function iniciar() {
    clearTimeout(seguranca);
    const io = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting) return;
      x.target.classList.add("mv-in");
      io.unobserve(x.target);
    }), { rootMargin: "0px 0px -12% 0px" });

    /* 1. títulos em palavras */
    const principal = document.querySelector("main h1");
    $$("main h1, main h2").forEach(h => {
      if (h.classList.contains("mv-split")) return;
      const passo = h === principal ? 70 : 50, base = h === principal ? 200 : 0;
      let i = 0;
      const anda = no => {
        [...no.childNodes].forEach(n => {
          if (n.nodeType === 3) {
            const partes = n.textContent.split(/( +|\n+)/);
            if (partes.length === 1 && !partes[0].trim()) return;
            const frag = document.createDocumentFragment();
            partes.forEach(p => {
              if (!p) return;
              if (!p.trim()) { frag.appendChild(document.createTextNode(p)); return; }
              const m = document.createElement("span"); m.className = "mw";
              const d = document.createElement("span"); d.className = "mw-i"; d.textContent = p;
              d.style.setProperty("--d", base + passo * i++ + "ms");
              m.appendChild(d); frag.appendChild(m);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && !/^(SVG|IMG|BR)$/i.test(n.tagName) && !n.classList.contains("mw")) anda(n);
        });
      };
      anda(h);
      h.classList.add("mv-split");
      if (h === principal) setTimeout(() => h.classList.add("mv-in"), 40);
      else io.observe(h);
    });

    /* 2. entrada dos blocos e cards (com intervalo entre irmãos) */
    $$(CARDS).forEach(c => c.classList.add("mv-card"));
    $$(".rev").forEach(el => {
      if (el.classList.contains("mv-card")) {
        const irmaos = [...el.parentElement.children].filter(x => x.classList.contains("rev"));
        el.style.setProperty("--d", Math.min(irmaos.indexOf(el), 5) * 120 + "ms");
      }
      io.observe(el);
    });
    $$(".eyebrow").forEach(el => io.observe(el));

    /* 3. brilho e inclinação: marcar e ouvir por delegação (vale para cards criados depois) */
    const marcar = () => { $$(BRILHO).forEach(c => c.classList.add("mv-brilho")); $$(TILT).forEach(c => c.classList.add("mv-tilt")); $$(CARDS).forEach(c => c.classList.add("mv-card")); };
    marcar();
    new MutationObserver(marcar).observe(document.body, { childList: true, subtree: true });
    if (mouseFino) {
      let atual = null;
      document.addEventListener("pointermove", e => {
        const b = e.target.closest(".mv-brilho");
        if (b) { const r = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px"); }
        const t = e.target.closest(".mv-tilt");
        if (atual && atual !== t) { atual.style.setProperty("--rx", "0deg"); atual.style.setProperty("--ry", "0deg"); }
        atual = t;
        if (t) { const r = t.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
          t.style.setProperty("--ry", (px * 8).toFixed(2) + "deg"); t.style.setProperty("--rx", (-py * 6).toFixed(2) + "deg"); }
        /* 4. botões magnéticos */
        const m = e.target.closest(MAG);
        $$(".mv-mag").forEach(x => { if (x !== m) { x.classList.remove("mv-mag"); x.style.setProperty("--bx", "0px"); x.style.setProperty("--by", "0px"); } });
        if (m) { const r = m.getBoundingClientRect(); m.classList.add("mv-mag");
          m.style.setProperty("--bx", ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + "px");
          m.style.setProperty("--by", ((e.clientY - r.top - r.height / 2) * .30).toFixed(1) + "px"); }
      }, { passive: true });
      document.addEventListener("pointerleave", () => $$(".mv-mag").forEach(x => { x.classList.remove("mv-mag"); x.style.setProperty("--bx", "0px"); x.style.setProperty("--by", "0px"); }));
    }

    /* 5. números contando (de 35% até o valor, 1,25 s) */
    const fmt = (n, c) => n.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
    const ioN = new IntersectionObserver(es => es.forEach(x => {
      if (!x.isIntersecting) return; ioN.unobserve(x.target);
      const el = x.target, alvo = parseFloat(el.dataset.contar || el.textContent.replace(/\./g, "").replace(",", ".")), casas = +(el.dataset.casas || 0);
      if (!isFinite(alvo)) return;
      const ini = Math.round(alvo * .35), t0 = performance.now(), dur = 1250, atraso = +(el.dataset.atraso || 0);
      const passo = agora => {
        const t = Math.min(1, Math.max(0, (agora - t0 - atraso) / dur)), k = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        el.textContent = fmt(ini + (alvo - ini) * k, casas);
        if (t < 1) requestAnimationFrame(passo);
      };
      el.textContent = fmt(ini, casas); requestAnimationFrame(passo);
    }), { rootMargin: "0px 0px -15% 0px" });
    $$("[data-contar]").forEach(el => ioN.observe(el));

    /* 6. check desenhado */
    $$("[data-check] li, .lista-check li").forEach((li, k, arr) => {
      if (li.querySelector(".mv-check")) return;
      const pos = [...li.parentElement.children].indexOf(li);
      li.style.position = "relative";
      const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), c = document.createElementNS(NS, "circle"), p = document.createElementNS(NS, "path");
      svg.setAttribute("class", "mv-check"); svg.setAttribute("viewBox", "0 0 20 20"); svg.setAttribute("aria-hidden", "true");
      svg.style.setProperty("--d", (150 + pos * 60) + "ms"); // via JavaScript, aceito pela regra de segurança (CSP)
      c.setAttribute("cx", "10"); c.setAttribute("cy", "10"); c.setAttribute("r", "10"); p.setAttribute("d", "M5.8 10.3l2.7 2.7 5.6-6");
      svg.append(c, p); li.prepend(svg);
      li.classList.add("mv-com-check");
      io.observe(li.parentElement);
    });

    /* 7. palavras que acendem com a rolagem, fio do processo, saída do herói, parallax e topo */
    const acende = $$("[data-acende]").map(el => {
      const ws = [];
      const anda = no => [...no.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (!p.trim()) frag.appendChild(document.createTextNode(p)); else { const s = document.createElement("span"); s.className = "mv-ac"; s.textContent = p; ws.push(s); frag.appendChild(s); } });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) anda(n);
      });
      anda(el); return { el, ws };
    });
    const fios = $$("[data-fio]").map(el => { const f = document.createElement("span"); f.className = "mv-fio"; f.setAttribute("aria-hidden", "true"); el.style.position = el.style.position || "relative"; el.prepend(f); return { el, f, etapas: $$("[data-etapa]", el) }; });
    const sai = $$("[data-sai]");
    const nav = document.querySelector("header.nav");
    let ultimoY = scrollY, pedindo = false;
    const rolar = () => {
      pedindo = false;
      const vh = innerHeight;
      acende.forEach(({ el, ws }) => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .85 - vh * .45 + r.height * .6)));
        ws.forEach((w, i) => { const o = Math.min(1, Math.max(0, p * ws.length - i)); w.style.opacity = (.22 + .78 * o).toFixed(3); });
      });
      fios.forEach(({ el, f, etapas }) => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * .7 - r.top) / (r.height + vh * .1)));
        f.style.setProperty("--p", p.toFixed(3));
        etapas.forEach((e, k) => e.classList.toggle("mv-on", p >= (k + .3) / etapas.length));
        el.classList.toggle("mv-fim", p >= .999);
      });
      sai.forEach(el => {
        const alto = el.closest("section")?.offsetHeight || vh;
        const p = Math.min(1, Math.max(0, scrollY / alto));
        el.style.translate = `0 ${(-120 * p).toFixed(1)}px`;
        el.style.opacity = Math.max(0, 1 - p / .7).toFixed(3);
      });
      if (nav) {
        const desce = scrollY > ultimoY, aberto = document.querySelector("#menu.aberto, .menu li.aberto, .gaveta.on");
        nav.classList.toggle("mv-oculto", !aberto && desce && scrollY > 480);
        ultimoY = scrollY;
      }
    };
    addEventListener("scroll", () => { if (!pedindo) { pedindo = true; requestAnimationFrame(rolar); } }, { passive: true });
    addEventListener("resize", rolar, { passive: true });
    rolar();

    /* parallax do cursor nas camadas do topo (só com mouse) */
    const camadas = $$("[data-prof]");
    if (mouseFino && camadas.length) {
      let alvoX = 0, alvoY = 0, x = 0, y = 0, rodando = false;
      const anima = () => {
        x += (alvoX - x) * .08; y += (alvoY - y) * .08;
        camadas.forEach(c => { const d = +c.dataset.prof; c.style.translate = `${(x * d).toFixed(2)}px ${(y * d).toFixed(2)}px`; });
        if (Math.abs(alvoX - x) > .001 || Math.abs(alvoY - y) > .001) requestAnimationFrame(anima); else rodando = false;
      };
      addEventListener("pointermove", e => { alvoX = e.clientX / innerWidth - .5; alvoY = e.clientY / innerHeight - .5; if (!rodando) { rodando = true; requestAnimationFrame(anima); } }, { passive: true });
    }
    document.dispatchEvent(new CustomEvent("mv:pronto"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
