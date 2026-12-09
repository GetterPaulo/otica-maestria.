// Vitrine. Para cada óculos: nome, categoria, publico (feminino|masculino|unissex),
// cor (nome da cor) e fotos: ["img/modelo-01.jpg","img/modelo-01-b.jpg"]. Sem foto, aparece o espaço padrão.
// preco: null exibe "Valor sob consulta".
window.CATEGORIAS = [
  { id: "receituario", nome: "Receituário", txt: "Acetato premium para o dia a dia" },
  { id: "solar", nome: "Solar", txt: "Proteção com presença" },
  { id: "infantil", nome: "Infantil", txt: "Leves e resistentes" }
];
window.PUBLICOS = [{ id: "feminino", nome: "Feminino" }, { id: "masculino", nome: "Masculino" }, { id: "unissex", nome: "Unissex" }];
window.PRODUTOS = [
  { id: "m01", nome: "Acetato Premium", cor: "Tartaruga", categoria: "receituario", publico: "feminino", preco: null, fotos: ["img/prod-01.jpg"] },
  { id: "m02", nome: "Acetato Premium", cor: "Havana", categoria: "receituario", publico: "masculino", preco: null, fotos: ["img/prod-02.jpg"] },
  { id: "m03", nome: "Linha Clássica", cor: "Vinho", categoria: "receituario", publico: "unissex", preco: null, fotos: ["img/prod-03.jpg"] },
  { id: "m04", nome: "Linha Clássica", cor: "Preto", categoria: "receituario", publico: "masculino", preco: null, fotos: ["img/prod-04.jpg"] },
  { id: "m05", nome: "Solar Aviador", cor: "Dourado", categoria: "solar", publico: "unissex", preco: null, fotos: ["img/prod-05.jpg"] },
  { id: "m06", nome: "Solar Gatinho", cor: "Tartaruga", categoria: "solar", publico: "feminino", preco: null, fotos: ["img/prod-06.jpg"] },
  { id: "m07", nome: "Solar Quadrado", cor: "Preto", categoria: "solar", publico: "masculino", preco: null, fotos: ["img/prod-07.jpg"] },
  { id: "m08", nome: "Mini Redondo", cor: "Azul", categoria: "infantil", publico: "unissex", preco: null, fotos: ["img/prod-08.jpg"] }
];
