let todosLosLibros = [];
let subseccionActiva = "Todas";

const carrusel = document.getElementById("carrusel-arte");
const buscador = document.getElementById("buscador");
const filtros = document.getElementById("filtros");
const ficha = document.getElementById("ficha-libro");
const listaRecs = document.getElementById("lista-recomendaciones");
const subtituloRecs = document.querySelector("#vista-recomendaciones .subtitulo-seccion");
const lectorArticulo = document.getElementById("lector-articulo");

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
  .then(res => {
    if (!res.ok) throw new Error("No se pudo cargar libros.json");
    return res.json();
  })
  .then(datos => {
    const lista = Array.isArray(datos) ? datos : [];
    const filtradosPorSeccion = lista.filter(
      l => !l.seccion || String(l.seccion).toLowerCase() === "arte"
    );
    todosLosLibros = filtradosPorSeccion.length > 0 ? filtradosPorSeccion : lista;
    crearFiltros();
    renderizarLibros();
  })
  .catch(err => {
    console.error(err);
    carrusel.innerHTML = "<p>Error al cargar libros.json. Revisa su formato.</p>";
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
  const q = (buscador.value || "").toLowerCase().trim();
  const subActivaNorm = String(subseccionActiva || "Todas").toLowerCase();

  const filtrados = todosLosLibros.filter(libro => {
    const subLibro = String(libro.subseccion || "General").trim().toLowerCase();
    const titulo = String(libro.titulo || "").toLowerCase();
    const autor = String(libro.autor || "").toLowerCase();

    const coincideSub = subActivaNorm === "todas" || subLibro === subActivaNorm;
    const coincideTexto = !q || titulo.includes(q) || autor.includes(q) || subLibro.includes(q);
    return coincideSub && coincideTexto;
  });

  carrusel.innerHTML = "";
  if (filtrados.length === 0) {
    carrusel.innerHTML = `<p>${todosLosLibros.length === 0 ? "No hay libros cargados." : "No se encontraron libros con ese criterio."}</p>`;
    return;
  }

  filtrados.forEach(libro => {
    const card = document.createElement("article");
    card.className = "libro-card";
    card.innerHTML = `
      <a href="${libro.enlace || "#"}" target="_blank" rel="noopener">
        <img src="${libro.portada || ""}" alt="${libro.titulo || "Portada"}">
      </a>
      <h3>${libro.titulo || "Sin título"}</h3>
      <p class="autor">${libro.autor || "Autor desconocido"}</p>
      <button type="button" data-id="${libro.id || ""}">Ver ficha y comentarios</button>
    `;
    card.querySelector("button").addEventListener("click", () => abrirFicha(libro));
    carrusel.appendChild(card);
  });
}

function obtenerParrafos(rec) {
  if (Array.isArray(rec.parrafos)) return rec.parrafos;
  if (rec.nota) return [rec.nota];
  return [];
}

function tieneEnlaceValido(enlace) {
  if (!enlace) return false;
  const limpio = enlace.trim();
  return limpio !== "" && limpio !== "#";
}

function renderizarRecomendaciones(recs) {
  listaRecs.innerHTML = "";
  if (!recs || recs.length === 0) {
    listaRecs.innerHTML = "<p>Aún no hay artículos cargados.</p>";
    return;
  }

  recs.forEach(rec => {
    const parrafos = obtenerParrafos(rec);
    const extracto = rec.resumen || parrafos[0] || "";
    const portadaHtml = rec.portada
      ? `<img class="previa-thumb" src="${rec.portada}" alt="${rec.titulo}">`
      : "";

    const card = document.createElement("article");
    card.className = "previa-card";
    card.innerHTML = `
      ${portadaHtml}
      <span class="etiqueta">${rec.etiqueta || "Artículo"}</span>
      <h3>${rec.titulo}</h3>
      <p class="previa-autor">${rec.autor || ""}</p>
      <p class="previa-extracto">${extracto}</p>
      <button type="button" class="btn-leer-articulo">Leer artículo</button>
    `;
    card.querySelector(".btn-leer-articulo").addEventListener("click", () => abrirArticulo(rec));
    listaRecs.appendChild(card);
  });
}

function abrirArticulo(rec) {
  const parrafos = obtenerParrafos(rec);
  document.getElementById("art-etiqueta").textContent = rec.etiqueta || "Artículo";
  document.getElementById("art-fecha").textContent = rec.fecha || "";
  document.getElementById("art-titulo").textContent = rec.titulo;
  document.getElementById("art-autor").textContent = rec.autor || "";

  const portadaLink = document.getElementById("art-portada-link");
  const portadaImg = document.getElementById("art-portada");
  const enlaceBtn = document.getElementById("art-enlace");
  const enlaceOk = tieneEnlaceValido(rec.enlace);

  if (rec.portada) {
    portadaImg.src = rec.portada;
    portadaImg.alt = rec.titulo;
    portadaLink.classList.remove("oculto");
    if (enlaceOk) {
      portadaLink.href = rec.enlace;
      portadaLink.removeAttribute("aria-disabled");
    } else {
      portadaLink.removeAttribute("href");
      portadaLink.setAttribute("aria-disabled", "true");
    }
  } else {
    portadaLink.classList.add("oculto");
  }

  const cuerpo = document.getElementById("art-cuerpo");
  cuerpo.innerHTML = parrafos.map(p => `<p>${p}</p>`).join("");

  if (enlaceOk) {
    enlaceBtn.href = rec.enlace;
    enlaceBtn.classList.remove("oculto");
  } else {
    enlaceBtn.removeAttribute("href");
    enlaceBtn.classList.add("oculto");
  }

  listaRecs.classList.add("oculto");
  subtituloRecs.classList.add("oculto");
  lectorArticulo.classList.remove("oculto");
  lectorArticulo.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("cerrar-articulo").addEventListener("click", () => {
  lectorArticulo.classList.add("oculto");
  listaRecs.classList.remove("oculto");
  subtituloRecs.classList.remove("oculto");
});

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
