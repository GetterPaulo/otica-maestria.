// Configuração da loja (Modelo B). Edite aqui.
window.LOJA = {
  nome: "Ótica Maestria",
  slogan: "Valorizando a sua imagem",
  whatsapp: "553130191563", // [CONFIRMAR] número oficial (55 + DDD + número)
  instagram: "https://www.instagram.com/otica_maestriaa/",
  endpointPedido: "", // vazio na demonstração: o pedido vai só pelo WhatsApp. Com o servidor de pedido no ar, usar "/api/pedido"
  chave: "pedidoB", prefixo: "MB", // usados pelo carrinho (js/pedido.js)
  hero: { foto: "img/hero.jpg", alt: "Mulher de chapéu e óculos de sol na praia (foto de demonstração)" },
  banners: [
    { foto: "img/ban-1.jpg", alt: "Óculos de sol polarizados (foto de demonstração)", titulo: "Solares com proteção", texto: "Escolha o seu e peça pelo WhatsApp.", cat: "solar" },
    { foto: "img/ban-2.jpg", alt: "Verão (foto de demonstração)", titulo: "Armações para todo dia", texto: "Receituário com a ajuda da nossa equipe.", cat: "receituario" }
  ],
  lojas: [
    { nome: "Ótica Maestria · Caiçara", bairro: "Caiçara, Belo Horizonte", endereco: "Rua Cisplatina, 277", telefone: "(31) 3019-1563", pendente: false },
    { nome: "Ótica Maestria · Centro", bairro: "Centro, Belo Horizonte", endereco: "Rua Rio de Janeiro, 300", telefone: "", pendente: false }
  ]
};
