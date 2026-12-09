// Pedido (carrinho em gaveta lateral) no padrão das propostas da Connect.
// Uso: PEDIDO.add({id, nome}). Lê window.LOJA (whatsapp, endpointPedido, chave, prefixo).
(function () {
  "use strict";
  var L = window.LOJA, KEY = L.chave || "pedido", PRE = L.prefixo || "M", WA = "https://wa.me/" + L.whatsapp;
  var cart = [], ultimo = null, foco = null, fimToast;
  try { cart = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { cart = []; }
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  var NS = "http://www.w3.org/2000/svg";
  var ICONES = {
    lixo: ["M4 7h16", "M9 7V4h6v3", "M6 7l1 13h10l1-13", "M10 11v6", "M14 11v6"],
    fechar: ["M6 6l12 12", "M18 6L6 18"],
    zap: ["M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 21l2.2-5.5A8.5 8.5 0 1 1 21 11.5z", "M9 9.5c.3 1.8 1.7 3.6 3.6 4.4l1.2-1.1 2 .8-.5 1.6c-3.4.2-6.6-3-6.4-6.4l1.6-.5.8 2z"],
    ok: ["M5 12.5l4.5 4.5L19 7.5"]
  };
  function icone(nome, tam) {
    var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
    s.setAttribute("width", tam || 18); s.setAttribute("height", tam || 18);
    ICONES[nome].forEach(function (d) { var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); s.appendChild(p); });
    return s;
  }
  function total() { return cart.reduce(function (a, i) { return a + i.q; }, 0); }
  function salvar() {
    localStorage.setItem(KEY, JSON.stringify(cart));
    var n = total(), q = $("qtd"); if (q) { q.textContent = n; q.classList.remove("pulo"); void q.offsetWidth; q.classList.add("pulo"); }
    desenhar();
  }
  // Máscara de telefone (DDD + número)
  function mascara(v) {
    var d = String(v).replace(/\D/g, "").slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    var r = d.slice(2), m = r.length > 8 ? 5 : 4;
    return "(" + d.slice(0, 2) + ") " + (r.length > m ? r.slice(0, m) + "-" + r.slice(m) : r);
  }

  // ----- Construção da gaveta -----
  var fundo = el("div", "gv-fundo"), gv = el("aside", "gaveta"); gv.id = "gaveta"; gv.setAttribute("role", "dialog"); gv.setAttribute("aria-modal", "true"); gv.setAttribute("aria-labelledby", "gvTit"); gv.setAttribute("aria-hidden", "true");
  var topo = el("div", "gv-topo"), tit = el("h2", null, "Meu pedido"); tit.id = "gvTit";
  var acoes = el("div", "gv-acoes"), limpar = el("button", "gv-limpar"); limpar.type = "button"; limpar.setAttribute("aria-label", "Limpar pedido"); limpar.appendChild(icone("lixo", 17)); var lt = el("span", "gv-lt", "Limpar pedido"); limpar.appendChild(lt);
  var fechar = el("button", "gv-fechar"); fechar.type = "button"; fechar.setAttribute("aria-label", "Fechar"); fechar.appendChild(icone("fechar", 20));
  acoes.appendChild(limpar); acoes.appendChild(fechar); topo.appendChild(tit); topo.appendChild(acoes);
  var corpo = el("div", "gv-corpo"), lista = el("div", "gv-lista"), form = el("form", "gv-dados"); form.noValidate = true; form.hidden = true;
  form.appendChild(el("h3", null, "Seus dados"));
  function campo(id, rot, tipo, extra) {
    var w = el("div", "gv-campo"), l = el("label", null, rot); l.setAttribute("for", id);
    var i = el(tipo === "textarea" ? "textarea" : "input"); i.id = id; i.name = id; if (tipo !== "textarea") i.type = tipo; Object.keys(extra || {}).forEach(function (k) { i.setAttribute(k, extra[k]); });
    var m = el("span", "gv-erro"); m.id = id + "E"; m.setAttribute("aria-live", "polite"); i.setAttribute("aria-describedby", id + "E");
    w.appendChild(l); w.appendChild(i); w.appendChild(m); form.appendChild(w); return i;
  }
  var iNome = campo("gvNome", "Nome", "text", { autocomplete: "name", maxlength: "80", required: "" });
  var iTel = campo("gvTel", "WhatsApp com DDD", "tel", { autocomplete: "tel", inputmode: "tel", maxlength: "15", placeholder: "(31) 99999-9999", required: "" });
  var iObs = campo("gvObs", "Observações (receita, retirada)", "textarea", { rows: "2", maxlength: "500" });
  var hp = el("input", "gv-hp"); hp.name = "site"; hp.tabIndex = -1; hp.setAttribute("autocomplete", "off"); hp.setAttribute("aria-hidden", "true"); form.appendChild(hp);
  var lg = el("label", "gv-lgpd"), ck = el("input"); ck.type = "checkbox"; ck.id = "gvLgpd"; lg.appendChild(ck); lg.appendChild(document.createTextNode(" Concordo em compartilhar meus dados para o atendimento do pedido."));
  var eLg = el("span", "gv-erro"); eLg.setAttribute("aria-live", "polite"); form.appendChild(lg); form.appendChild(eLg);
  corpo.appendChild(lista); corpo.appendChild(form);
  var pe = el("div", "gv-pe"), enviarBt = el("button", "gv-whats"); enviarBt.type = "submit"; enviarBt.setAttribute("form", "gvForm"); form.id = "gvForm"; enviarBt.hidden = true;
  var cont = el("button", "gv-cont", "Continuar escolhendo"); cont.type = "button";
  pe.appendChild(enviarBt); pe.appendChild(cont);
  var ok = el("div", "gv-ok"); ok.hidden = true;
  var okI = el("span", "gv-ok-i"); okI.appendChild(icone("ok", 30)); var okT = el("h3", null, "Pedido registrado"), okP = el("p", null, "Se o WhatsApp não abriu sozinho, toque no botão para enviar a mensagem pronta.");
  var okL = el("a", "gv-whats"); okL.target = "_blank"; okL.rel = "noopener"; okL.appendChild(icone("zap", 20)); okL.appendChild(document.createTextNode(" Abrir o WhatsApp"));
  var okF = el("button", "gv-cont", "Fechar"); okF.type = "button";
  ok.appendChild(okI); ok.appendChild(okT); ok.appendChild(okP); ok.appendChild(okL); ok.appendChild(okF);
  gv.appendChild(topo); gv.appendChild(corpo); gv.appendChild(pe); gv.appendChild(ok);
  var toast = el("div", "gv-toast"); toast.setAttribute("role", "status"); toast.setAttribute("aria-live", "polite");
  document.body.appendChild(gv); document.body.appendChild(fundo); document.body.appendChild(toast);

  function desenhar() {
    lista.textContent = "";
    var n = total();
    limpar.hidden = n === 0; form.hidden = n === 0; enviarBt.hidden = n === 0;
    enviarBt.textContent = ""; enviarBt.appendChild(icone("zap", 20)); enviarBt.appendChild(document.createTextNode(" Enviar pelo WhatsApp")); enviarBt.appendChild(el("span", "gv-n", "(" + n + ")"));
    if (!cart.length) { var v = el("div", "gv-vazio"); v.appendChild(el("b", null, "Seu pedido está vazio")); v.appendChild(el("span", null, "Escolha um modelo e toque em adicionar.")); lista.appendChild(v); return; }
    cart.forEach(function (i) {
      var r = el("div", "gv-item"); r.appendChild(el("span", "gv-nome", i.nome));
      var st = el("div", "gv-qtd"), m = el("button", null, "−"), q = el("span", null, String(i.q)), p = el("button", null, "+");
      m.type = p.type = "button"; m.setAttribute("aria-label", "Diminuir " + i.nome); p.setAttribute("aria-label", "Aumentar " + i.nome);
      m.onclick = function () { i.q--; cart = cart.filter(function (x) { return x.q > 0; }); salvar(); };
      p.onclick = function () { i.q = Math.min(99, i.q + 1); salvar(); };
      st.appendChild(m); st.appendChild(q); st.appendChild(p); r.appendChild(st);
      var t = el("button", "gv-tirar"); t.type = "button"; t.setAttribute("aria-label", "Remover " + i.nome); t.appendChild(icone("lixo", 16));
      t.onclick = function () { cart = cart.filter(function (x) { return x !== i; }); salvar(); }; r.appendChild(t); lista.appendChild(r);
    });
  }

  // ----- Abrir / fechar -----
  function abrir() {
    ok.hidden = true; corpo.hidden = false; pe.hidden = false; desenhar();
    foco = document.activeElement; gv.classList.add("on"); fundo.classList.add("on"); gv.setAttribute("aria-hidden", "false"); document.documentElement.classList.add("gv-aberta");
    toast.classList.remove("on"); setTimeout(function () { fechar.focus(); }, 60);
  }
  function fecharGv() {
    gv.classList.remove("on"); fundo.classList.remove("on"); gv.setAttribute("aria-hidden", "true"); document.documentElement.classList.remove("gv-aberta");
    if (foco && foco.focus) try { foco.focus(); } catch (e) {}
  }
  fechar.onclick = fecharGv; fundo.onclick = fecharGv; cont.onclick = fecharGv; okF.onclick = fecharGv;
  document.addEventListener("keydown", function (e) {
    if (!gv.classList.contains("on")) return;
    if (e.key === "Escape") fecharGv();
    if (e.key === "Tab") { // prende o foco dentro da gaveta
      var fs = [].filter.call(gv.querySelectorAll("button,a[href],input,textarea"), function (x) { return !x.disabled && x.offsetParent !== null && !x.classList.contains("gv-hp"); });
      if (!fs.length) return; var a = fs[0], z = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  // ----- Aviso (toast) -----
  function aviso(msg, rotulo, fn) {
    toast.textContent = ""; toast.appendChild(el("span", null, msg));
    if (rotulo) { var b = el("button", null, rotulo); b.type = "button"; b.onclick = function () { toast.classList.remove("on"); fn(); }; toast.appendChild(b); }
    toast.classList.add("on"); clearTimeout(fimToast); fimToast = setTimeout(function () { toast.classList.remove("on"); }, 5000);
  }

  // ----- Ações -----
  function add(item) {
    var i = cart.find(function (x) { return x.id === item.id; }); if (i) i.q = Math.min(99, i.q + 1); else cart.push({ id: item.id, nome: item.nome, q: 1 });
    salvar(); aviso("Adicionado ao pedido", "Ver pedido", abrir);
  }
  limpar.onclick = function () {
    ultimo = cart.slice(); cart = []; salvar();
    aviso("Pedido limpo", "Desfazer", function () { cart = ultimo || []; salvar(); abrir(); });
  };
  iTel.addEventListener("input", function () { iTel.value = mascara(iTel.value); });
  function erro(i, msg) { var m = $(i.id + "E"); if (m) m.textContent = msg || ""; i.setAttribute("aria-invalid", msg ? "true" : "false"); }
  [iNome, iTel].forEach(function (i) { i.addEventListener("input", function () { erro(i, ""); }); });
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var nome = iNome.value.trim(), tel = iTel.value.replace(/\D/g, ""), bad = null;
    erro(iNome, ""); erro(iTel, ""); eLg.textContent = "";
    if (nome.length < 2) { erro(iNome, "Preencha o nome."); bad = bad || iNome; }
    if (tel.length < 10 || tel.length > 11) { erro(iTel, "Confira o WhatsApp com DDD."); bad = bad || iTel; }
    if (!ck.checked) { eLg.textContent = "Marque a caixa para continuar."; bad = bad || ck; }
    if (!cart.length) { aviso("Adicione ao menos um item."); return; }
    if (bad) { bad.focus(); return; }
    var obs = iObs.value.trim(), num = PRE + Date.now().toString(36).toUpperCase();
    var texto = "Olá! Pedido " + num + "\nNome: " + nome + "\n" + cart.map(function (i) { return "- " + i.q + "x " + i.nome; }).join("\n") + (obs ? "\nObs: " + obs : "");
    var url = WA + "?text=" + encodeURIComponent(texto);
    try { window.open(url, "_blank", "noopener"); } catch (e) {}
    if (L.endpointPedido) fetch(L.endpointPedido, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ numero: num, nome: nome, telefone: tel, itens: cart, obs: obs, site: hp.value }) }).catch(function () {});
    cart = []; salvar(); form.reset(); okL.href = url; corpo.hidden = true; pe.hidden = true; ok.hidden = false; okL.focus();
  });
  var bt = $("abrirCarrinho"); if (bt) bt.onclick = abrir;
  salvar();
  window.PEDIDO = { add: add, abrir: abrir };
})();
