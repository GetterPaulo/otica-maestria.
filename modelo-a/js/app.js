(function () {
  var L = window.LOJA, fc = "todos", fp = "todos";
  var $ = function (id) { return document.getElementById(id); };
  var wa = "https://wa.me/" + L.whatsapp, tones = ["t0", "t1", "t2", "t3"];
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function preco(p) { return p == null ? "Valor sob consulta" : "R$ " + p.toFixed(2).replace(".", ","); }
  function nomeCompleto(p) { return p.nome + ", " + p.cor; }
  var nomePub = { feminino: "feminino", masculino: "masculino", unissex: "unissex" };

  // Espaço de foto padrão. Com fotos: 1ª imagem e, no hover, a 2ª.
  function foto(p, i, wide) {
    var f = el("div", "pf t" + (i % 4));
    if (p.fotos && p.fotos.length) {
      f.className = "pf";
      p.fotos.slice(0, 2).forEach(function (src) { var im = el("img"); im.src = src; im.alt = nomeCompleto(p); im.loading = i < 8 ? "eager" : "lazy"; f.appendChild(im); });
    } else f.appendChild(el("span", null, "foto em breve"));
    return f;
  }
  function addCart(p) { window.PEDIDO.add({ id: p.id, nome: nomeCompleto(p) }); }
  function fil(box, itens, atual, set) {
    box.textContent = "";
    [{ id: "todos", nome: "Todos" }].concat(itens).forEach(function (c) {
      var b = el("button", null, c.nome); b.type = "button"; b.setAttribute("aria-pressed", String(c.id === atual));
      b.onclick = function () { set(c.id); filtros(); lista(); }; box.appendChild(b);
    });
  }
  function filtros() { fil($("fCat"), window.CATEGORIAS, fc, function (v) { fc = v; }); fil($("fPub"), window.PUBLICOS, fp, function (v) { fp = v; }); }
  function cardEl(p, i) {
    var c = el("div", "card"); c.tabIndex = 0; c.setAttribute("role", "button"); c.setAttribute("aria-label", "Ver " + nomeCompleto(p));
    c.style.animationDelay = (Math.min(i, 8) * 45) + "ms";
    var cn = window.CATEGORIAS.find(function (x) { return x.id === p.categoria; });
    c.appendChild(foto(p, i));
    var inf = el("div", "cinfo"), row = el("div", "crow");
    row.appendChild(el("h3", null, p.nome)); row.appendChild(el("span", "preco", p.preco == null ? "sob consulta" : preco(p.preco)));
    inf.appendChild(row); inf.appendChild(el("span", "tag", (cn ? cn.nome : "") + " · " + p.cor + " · " + nomePub[p.publico]));
    var ver = el("button", "ln", "Ver detalhes"); ver.type = "button"; ver.onclick = function (e) { e.stopPropagation(); detalhe(p, i); };
    var adv = el("button", "ln", "Adicionar ao pedido"); adv.type = "button"; adv.onclick = function (e) { e.stopPropagation(); addCart(p); };
    inf.appendChild(ver); inf.appendChild(adv); c.appendChild(inf);
    var abrir = function () { detalhe(p, i); }; c.onclick = abrir; c.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); } };
    return c;
  }
  function lista() {
    var g = $("lista"); g.textContent = "";
    var itens = window.PRODUTOS.filter(function (p) { return (fc === "todos" || p.categoria === fc) && (fp === "todos" || p.publico === fp || p.publico === "unissex"); });
    itens.forEach(function (p, i) { g.appendChild(cardEl(p, i)); });
    if (!itens.length) g.appendChild(el("p", "nota", "Nenhum modelo nesta seleção ainda. Fale com a equipe pelo WhatsApp."));
  }
  function carrossel() {
    var c = $("car"); window.PRODUTOS.slice(0, 8).forEach(function (p, i) { c.appendChild(cardEl(p, i)); });
    function passo() { return c.clientWidth * 0.8; }
    $("carL").onclick = function () { c.scrollBy({ left: -passo(), behavior: "smooth" }); };
    $("carR").onclick = function () { c.scrollBy({ left: passo(), behavior: "smooth" }); };
    c.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") c.scrollBy({ left: passo(), behavior: "smooth" }); if (e.key === "ArrowLeft") c.scrollBy({ left: -passo(), behavior: "smooth" }); });
  }
  // Mídia de campanha: hero (vídeo/foto), editoriais, galeria. Sem arquivo: espaço "foto em breve".
  function midia() {
    var M = L.midia || {}, h = M.hero || {}, hm = $("heroM"), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (h.poster) { var pi = el("img"); pi.src = h.poster; pi.alt = h.alt || ""; hm.appendChild(pi); }
    if (h.video && !calm && window.matchMedia("(min-width: 821px)").matches) {
      var v = document.createElement("video"); var so = el("source"); so.src = h.video.replace(/\.mp4$/, ".webm"); so.type = "video/webm"; v.appendChild(so); var sm = el("source"); sm.src = h.video; sm.type = "video/mp4"; v.appendChild(sm); v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute("aria-hidden", "true"); if (h.poster) v.poster = h.poster;
      hm.appendChild(v); var pb = $("heroP"); pb.hidden = false;
      var sb = $("heroS"); sb.hidden = false; sb.onclick = function () { v.muted = !v.muted; sb.textContent = v.muted ? "Som" : "Mudo"; sb.setAttribute("aria-label", v.muted ? "Ativar som" : "Desativar som"); if (!v.muted && v.paused) v.play(); };
      pb.onclick = function () { if (v.paused) { v.play(); pb.textContent = "||"; pb.setAttribute("aria-label", "Pausar vídeo"); } else { v.pause(); pb.textContent = "▶"; pb.setAttribute("aria-label", "Tocar vídeo"); } };
    }
    var box = $("edits");
    (M.editoriais || []).forEach(function (e) {
      var s = el("section", "ed"), m = el("div", "ed__m");
      if (e.foto) { var im = el("img"); im.src = e.foto; im.alt = ""; im.loading = "lazy"; m.appendChild(im); } else s.appendChild(el("span", "ed__l", "foto de campanha em breve"));
      s.appendChild(m); var t = el("div", "ed__t"); t.appendChild(el("h2", null, e.titulo)); t.appendChild(el("p", null, e.texto));
      var b = el("a", "btn-d", e.botao); b.href = "#vitrine"; b.onclick = function () { fc = e.cat || "todos"; fp = "todos"; filtros(); lista(); };
      t.appendChild(b); s.appendChild(t); box.appendChild(s);
    });
    var mos = $("mos"); (M.galeria || []).forEach(function (src, i) {
      var f = el("div", "pf t" + (i % 4)); if (src) { var im = el("img"); im.src = src; im.alt = "Inspiração " + (i + 1); im.loading = "lazy"; f.appendChild(im); } else f.appendChild(el("span", null, "foto em breve")); mos.appendChild(f);
    });
    $("galIg").href = L.instagram;
  }
  function detalhe(p, i) {
    var b = $("pdBody"); b.textContent = ""; b.appendChild(foto(p, i));
    var info = el("div", "info"), cn = window.CATEGORIAS.find(function (x) { return x.id === p.categoria; });
    info.appendChild(el("div", "meta", cn ? cn.nome : "")); info.appendChild(el("h2", null, p.nome));
    info.appendChild(el("div", "meta", p.cor + ", " + nomePub[p.publico])); info.appendChild(el("div", "preco", preco(p.preco)));
    info.appendChild(el("p", null, "Disponível para grau ou solar. Confirme medidas e prazos com a equipe pelo WhatsApp."));
    var add = el("button", "btn", "Adicionar ao pedido"); add.type = "button"; add.onclick = function () { $("pd").close(); addCart(p); };
    info.appendChild(add); b.appendChild(info); $("pd").showModal();
  }
  // Lojas
  function lojas() {
    var g = $("lg");
    L.lojas.forEach(function (s, i) {
      var c = el("article", "loja" + (s.pendente ? " pend" : "")), f = el("div", "pf t" + ((i + 1) % 4));
      if (s.foto) { f.className = "pf"; var im = el("img"); im.src = s.foto; im.alt = "Fachada da " + s.nome; im.loading = "lazy"; f.appendChild(im); } else f.appendChild(el("span", null, "foto da fachada"));
      c.appendChild(f); c.appendChild(el("div", "lab", s.bairro.replace(" · ", ", "))); c.appendChild(el("h3", null, s.nome));
      var ad = el("address"); ad.appendChild(document.createTextNode(s.endereco)); if (s.telefone) { ad.appendChild(document.createElement("br")); var t = el("a", null, s.telefone); t.href = "tel:+55" + s.telefone.replace(/\D/g, ""); ad.appendChild(t); } c.appendChild(ad);
      if (!s.pendente) {
        var m = el("a", "ln", "Visite-nos"); m.target = "_blank"; m.rel = "noopener"; m.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.endereco + ", " + s.bairro.replace(" · ", ", "));
        var w = el("a", "ln", "Falar no WhatsApp"); w.target = "_blank"; w.rel = "noopener"; w.href = wa; c.appendChild(m); c.appendChild(w);
      } else c.appendChild(el("span", "meta", "Dados a confirmar"));
      g.appendChild(c);
    });
  }

  $("fIg").href = L.instagram; $("fab").href = wa;
  $("pdX").onclick = function () { $("pd").close(); };
  $("abrirPriv").onclick = function (e) { e.preventDefault(); $("priv").showModal(); }; $("fecharPriv").onclick = function () { $("priv").close(); };
  ["pd", "priv"].forEach(function (id) { $(id).addEventListener("click", function (e) { if (e.target === this) this.close(); }); });
  filtros(); lista(); lojas(); 

  // Links do menu: filtram a vitrine
  document.querySelectorAll("a[data-cat]").forEach(function (l) { l.addEventListener("click", function () { fc = l.getAttribute("data-cat"); fp = "todos"; filtros(); lista(); }); });
  $("fWa").href = wa;
  carrossel(); midia();
})();
