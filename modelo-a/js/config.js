// Configuração da loja. Edite aqui.
window.LOJA = {
  nome: "Ótica Maestria",
  slogan: "Valorizando a sua imagem",
  // TODO: confirmar o número oficial de WhatsApp (55 + DDD + número). Este veio de um post: [CONFIRMAR]
  whatsapp: "553130191563",
  instagram: "https://www.instagram.com/otica_maestriaa/",
  horario: "[PREENCHER] horário de funcionamento",
  endpointPedido: "", // vazio na demonstração: o pedido vai só pelo WhatsApp. Com o servidor de pedido no ar, usar "/api/pedido"
  chave: "pedido", prefixo: "MA", // usados pelo carrinho (js/pedido.js)
  // A Ótica Maestria tem 2 lojas. "foto" é a fachada (4:3). pendente:true mostra "dados a confirmar".
  // Mídia de campanha. Hoje vazia: aparecem espaços "foto em breve". Preencha com arquivos de img/ e video/ (ver img/LEIAME.txt).
  midia: {
    hero: { video: "video/hero.mp4", poster: "img/hero.jpg", alt: "Homem de chapéu e óculos de sol redondos (foto de demonstração)" },
    editoriais: [
      { titulo: "Óculos de sol", texto: "Proteção com presença. Veja as novidades da estação.", botao: "Comprar solares", cat: "solar", foto: "img/ed-solar.jpg" },
      { titulo: "Óculos de grau", texto: "Acetato premium para o dia a dia, escolhido a dedo.", botao: "Comprar de grau", cat: "receituario", foto: "img/ed-grau.jpg" }
    ],
    galeria: ["img/gal-1.jpg", "img/gal-2.jpg", "img/gal-3.jpg", "img/gal-4.jpg", "img/gal-5.jpg", "img/gal-6.jpg"]
  },
  avisos: ["Peça pelo WhatsApp e retire na loja", "Atendimento nas 2 lojas", "Valores sob consulta"],
  lojas: [
    { nome: "Ótica Maestria · Caiçara", bairro: "Caiçara · Belo Horizonte", endereco: "Rua Cisplatina, 277", telefone: "(31) 3019-1563", foto: "img/loja-1.jpg", pendente: false },
    { nome: "Ótica Maestria · Centro", bairro: "Centro · Belo Horizonte", endereco: "Rua Rio de Janeiro, 300", telefone: "", foto: "img/loja-2.jpg", pendente: false }
  ]
};
