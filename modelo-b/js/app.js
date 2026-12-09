(function () {
  var L = window.LOJA, fc = "todos", fp = "todos", ord = "rel";
  var $ = function (id) { return document.getElementById(id); };
  var wa = "https://wa.me/" + L.whatsapp;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function nomeCompleto(p) { return p.nome + ", " + p.cor; }
  function catNome(id) { var c = window.CATEGORIAS.find(function (x) { return x.id === id; }); return c ? c.nome : ""; }
  function addCart(p) { window.PEDIDO.add({ id: p.id, nome: nomeCompleto(p) }); }
  function foto(p) {
    var f = el("div", "pf");
    if (p.foto) { var im = el("img"); im.src = p.foto; im.alt = nomeCompleto(p); f.appendChild(im); } else f.appendChild(el("span", null, "foto em breve"));
    if (p.selo) f.appendChild(el("span", "selo", p.selo));
    return f;
  }
  function card(p) {
    var c = el("article", "card"); c.appendChild(foto(p));
    var inf = el("div", "ci"); inf.appendChild(el("span", "cat-l", catNome(p.categoria)));
    inf.appendChild(el("h3", null, p.nome)); inf.appendChild(el("span", "cor", p.cor));
    inf.appendChild(el("span", "preco", "Valor sob consulta"));
    var b = el("button", "btn btn--s", "Adicionar ao pedido"); b.type = "button"; b.onclick = function (e) { e.stopPropagation(); addCart(p); };
    var v = el("button", "ln", "Ver detalhes"); v.type = "button"; v.onclick = function (e) { e.stopPropagation(); detalhe(p); };
    inf.appendChild(b); inf.appendChild(v); c.appendChild(inf);
    c.querySelector(".pf").onclick = function () { detalhe(p); };
    return c;
  }
  function filtros() {
    function mk(box, itens, atual, set) {
      box.textContent = "";
      [{ id: "todos", nome: "Todos" }].concat(itens).forEach(function (c) {
        var b = el("button", null, c.nome); b.type = "button"; b.setAttribute("aria-pressed", String(c.id === atual));
        b.onclick = function () { set(c.id); filtros(); lista(); }; box.appendChild(b);
      });
    }
    mk($("fCat"), window.CATEGORIAS, fc, function (v) { fc = v; }); mk($("fPub"), window.PUBLICOS, fp, function (v) { fp = v; });
  }
  function lista() {
    var g = $("lista"); g.textContent = "";
    var itens = window.PRODUTOS.filter(function (p) { return (fc === "todos" || p.categoria === fc) && (fp === "todos" || p.publico === fp || p.publico === "unissex"); });
    if (ord === "az") itens = itens.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt"); });
    itens.forEach(function (p) { g.appendChild(card(p)); });
    if (!itens.length) g.appendChild(el("p", "nota", "Nenhum modelo nesta seleção ainda. Fale com a equipe pelo WhatsApp."));
    $("contador").textContent = itens.length + (itens.length === 1 ? " modelo" : " modelos");
  }
  function detalhe(p) {
    var b = $("pdBody"); b.textContent = ""; b.appendChild(foto(p));
    var info = el("div", "info"); info.appendChild(el("span", "cat-l", catNome(p.categoria))); info.appendChild(el("h2", null, p.nome));
    info.appendChild(el("span", "cor", p.cor)); info.appendChild(el("div", "preco", "Valor sob consulta"));
    info.appendChild(el("p", null, "Disponível para grau ou solar. Confirme medidas e prazos com a equipe pelo WhatsApp."));
    var add = el("button", "btn", "Adicionar ao pedido"); add.type = "button"; add.onclick = function () { $("pd").close(); addCart(p); };
    info.appendChild(add); b.appendChild(info); $("pd").showModal();
  }
  function irCat(id) { fc = id || "todos"; fp = "todos"; filtros(); lista(); }
  function vitrine() {
    var h = L.hero, hm = $("heroM"); if (h.foto) { var im = el("img"); im.src = h.foto; im.alt = h.alt; hm.appendChild(im); }
    var t = $("tiles"); window.CATEGORIAS.forEach(function (c) {
      var a = el("a", "tile", c.nome); a.href = "#catalogo"; a.onclick = function () { irCat(c.id); }; t.appendChild(a);
    });
    var mp = $("maisPedidos"); window.PRODUTOS.filter(function (p) { return p.selo === "Mais pedido"; }).concat(window.PRODUTOS.filter(function (p) { return p.selo === "Novo"; })).slice(0, 4).forEach(function (p) { mp.appendChild(card(p)); });
    var bs = $("bans"); L.banners.forEach(function (b) {
      var s = el("div", "ban"), im = el("img"); im.src = b.foto; im.alt = b.alt; im.loading = "lazy"; s.appendChild(im);
      var tx = el("div", "ban__t"); tx.appendChild(el("h2", null, b.titulo)); tx.appendChild(el("p", null, b.texto));
      var a = el("a", "btn", "Ver modelos"); a.href = "#catalogo"; a.onclick = function () { irCat(b.cat); }; tx.appendChild(a); s.appendChild(tx); bs.appendChild(s);
    });
  }
  function lojas() {
    var g = $("lg");
    L.lojas.forEach(function (s) {
      var c = el("article", "loja"); c.appendChild(el("span", "cat-l", s.bairro)); c.appendChild(el("h3", null, s.nome));
      var ad = el("address"); ad.appendChild(document.createTextNode(s.endereco));
      if (s.telefone) { ad.appendChild(document.createElement("br")); var t = el("a", null, s.telefone); t.href = "tel:+55" + s.telefone.replace(/\D/g, ""); ad.appendChild(t); }
      c.appendChild(ad);
      if (!s.pendente) {
        var m = el("a", "ln", "Como chegar"); m.target = "_blank"; m.rel = "noopener"; m.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.endereco + ", " + s.bairro);
        var w = el("a", "ln", "Falar no WhatsApp"); w.target = "_blank"; w.rel = "noopener"; w.href = wa; c.appendChild(m); c.appendChild(w);
      } else c.appendChild(el("span", "cor", "Dados a confirmar"));
      g.appendChild(c);
    });
  }
  $("fIg").href = L.instagram; $("fab").href = wa; $("fWa").href = wa;
  $("pdX").onclick = function () { $("pd").close(); };
  $("abrirPriv").onclick = function (e) { e.preventDefault(); $("priv").showModal(); }; $("fecharPriv").onclick = function () { $("priv").close(); };
  ["pd", "priv"].forEach(function (id) { $(id).addEventListener("click", function (e) { if (e.target === this) this.close(); }); });
  $("ordem").onchange = function () { ord = this.value; lista(); };
  $("limpar").onclick = function () { irCat("todos"); };
  document.querySelectorAll("a[data-cat]").forEach(function (l) { l.addEventListener("click", function () { irCat(l.getAttribute("data-cat")); }); });
  vitrine(); filtros(); lista(); lojas(); 
})();
