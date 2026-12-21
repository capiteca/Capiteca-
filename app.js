let todosLosLibros = [];
let subseccionActiva = "Todas";

const carrusel = document.getElementById("carrusel-arte");
const buscador = document.getElementById("buscador");
const filtros = document.getElementById("filtros");
const ficha = document.getElementById("ficha-libro");

fetch("libros.json")
  .then(res => res.json())
  .then(datos => {
    todosLosLibros = datos.filter(l => l.seccion === "arte");
    crearFiltros();
    renderizarLibros();
  });

function crearFiltros() {
  const subs = ["Todas", ...new Set(todosLosLibros.map(l => l.subseccion))];
  filtros.innerHTML = "";
  subs.forEach(sub => {
    const btn = document.createElement("button");
    btn.textContent = sub;
    if (sub === subseccionActiva) btn.classList.add("activo");
    btn.addEventListener("click", () => {
      subseccionActiva = sub;
      document.querySelectorAll("#filtros button").forEach(b => b.classList.remove("activo"));
      btn.classList.add("activo");
      renderizarLibros();
    });
    filtros.appendChild(btn);
  });
}

function renderizarLibros() {
  const q = buscador.value.toLowerCase().trim();
  const filtrados = todosLosLibros.filter(libro => {
    const coincideSub = subseccionActiva === "Todas" || libro.subseccion === subseccionActiva;
    const coincideTexto =
      libro.titulo.toLowerCase().includes(q) ||
      libro.autor.toLowerCase().includes(q) ||
      libro.subseccion.toLowerCase().includes(q);
    return coincideSub && coincideTexto;
  });

  carrusel.innerHTML = "";
  if (filtrados.length === 0) {
    carrusel.innerHTML = "<p>No se encontraron libros con ese criterio.</p>";
    return;
  }

  filtrados.forEach(libro => {
    const card = document.createElement("article");
    card.className = "libro-card";
    card.innerHTML = `
      <a href="${libro.enlace}" target="_blank" rel="noopener">
        <img src="${libro.portada}" alt="${libro.titulo}">
      </a>
      <h3>${libro.titulo}</h3>
      <p class="autor">${libro.autor}</p>
      <button data-id="${libro.id}">Ver ficha y comentarios</button>
    `;
    card.querySelector("button").addEventListener("click", () => abrirFicha(libro));
    carrusel.appendChild(card);
  });
}

function abrirFicha(libro) {
  document.getElementById("ficha-subseccion").textContent = libro.subseccion;
  document.getElementById("ficha-titulo").textContent = libro.titulo;
  document.getElementById("ficha-autor").textContent = libro.autor;
  document.getElementById("ficha-descripcion").textContent = libro.descripcion;
  document.getElementById("ficha-portada").src = libro.portada;
  document.getElementById("ficha-portada").alt = libro.titulo;
  document.getElementById("ficha-link-img").href = libro.enlace;
  document.getElementById("ficha-boton").href = libro.enlace;
  ficha.classList.remove("oculto");
  ficha.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("cerrar-ficha").addEventListener("click", () => {
  ficha.classList.add("oculto");
});

document.getElementById("prev").addEventListener("click", () => {
  carrusel.scrollBy({ left: -240, behavior: "smooth" });
});

document.getElementById("next").addEventListener("click", () => {
  carrusel.scrollBy({ left: 240, behavior: "smooth" });
});

buscador.addEventListener("input", renderizarLibros);
