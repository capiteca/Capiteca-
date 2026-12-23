let todosLosLibros = [];
let subseccionActiva = "Todas";

const carrusel = document.getElementById("carrusel-arte");
const buscador = document.getElementById("buscador");
const filtros = document.getElementById("filtros");
const ficha = document.getElementById("ficha-libro");
const listaRecs = document.getElementById("lista-recomendaciones");

// Cambio de página interna (Libros / Recomendaciones)
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("activo"));
    btn.classList.add("activo");

    const destino = btn.dataset.vista;
    document.querySelectorAll(".vista").forEach(v => {
      if (v.id === destino) {
        v.classList.remove("oculto");
      } else {
        v.classList.add("oculto");
      }
    });
  });
});

// Cargar libros
fetch("libros.json")
  .then(res => res.json())
  .then(datos => {
    todosLosLibros = datos.filter(l => l.seccion.toLowerCase() === "arte");
    crearFiltros();
    renderizarLibros();
  });

// Cargar recomendaciones
fetch("recomendaciones.json")
  .then(res => res.json())
  .then(recs => renderizarRecomendaciones(recs))
  .catch(() => {
    listaRecs.innerHTML = "<p>Aún no hay artículos cargados.</p>";
  });

function crearFiltros() {
  const mapaSubs = new Map();
  todosLosLibros.forEach(l => {
    const clave = l.subseccion.trim().toLowerCase();
    if (!mapaSubs.has(clave)) {
      mapaSubs.set(clave, l.subseccion.trim());
    }
  });

  const subs = ["Todas", ...mapaSubs.values()];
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
  const subActivaNorm = subseccionActiva.toLowerCase();

  const filtrados = todosLosLibros.filter(libro => {
    const coincideSub =
      subseccionActiva === "Todas" ||
      libro.subseccion.trim().toLowerCase() === subActivaNorm;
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

function renderizarRecomendaciones(recs) {
  listaRecs.innerHTML = "";
  if (!recs || recs.length === 0) {
    listaRecs.innerHTML = "<p>Aún no hay artículos cargados.</p>";
    return;
  }

  recs.forEach(rec => {
    const parrafos = Array.isArray(rec.parrafos)
      ? rec.parrafos
      : rec.nota
        ? [rec.nota]
        : [];

    const htmlParrafos = parrafos.map(p => `<p>${p}</p>`).join("");
    const fechaHtml = rec.fecha ? `<span>${rec.fecha}</span>` : "";
    const portadaHtml = rec.portada
      ? `<a class="articulo-portada-wrap" href="${rec.enlace}" target="_blank" rel="noopener">
           <img src="${rec.portada}" alt="${rec.titulo}">
         </a>`
      : "";

    const art = document.createElement("article");
    art.className = "articulo-card";
    art.innerHTML = `
      <div class="articulo-meta">
        <span class="etiqueta">${rec.etiqueta || "Artículo"}</span>
        ${fechaHtml}
      </div>
      <h3>${rec.titulo}</h3>
      <p class="articulo-autor">${rec.autor || ""}</p>
      ${portadaHtml}
      <div class="articulo-cuerpo">${htmlParrafos}</div>
      <a class="articulo-link" href="${rec.enlace}" target="_blank" rel="noopener">Abrir enlace</a>
    `;
    listaRecs.appendChild(art);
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
