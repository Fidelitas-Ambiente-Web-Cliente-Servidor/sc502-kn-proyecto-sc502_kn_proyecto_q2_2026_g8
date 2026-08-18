// ============================================
// ECOMAP - PANEL ADMINISTRATIVO
// ============================================

"use strict";

// ============================================
// ESTADO GENERAL
// ============================================

const appState = {
  isLoggedIn: false,
  currentUser: null,
  centros: [],
  dataSource: "local",
  deletingId: null
};

const ADMIN_CREDENTIALS = {
  email: "admin@ecomap.com",
  password: "123456"
};

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener("DOMContentLoaded", async function () {
  configurarEventos();
  restaurarSesion();
  await cargarCentros();
});

// ============================================
// CONFIGURACIÓN DE EVENTOS
// ============================================

function configurarEventos() {
  const loginForm = document.getElementById("loginForm");
  const logoutBtn = document.getElementById("logoutBtn");
  const centroForm = document.getElementById("centroForm");
  const confirmDelete = document.getElementById("confirmDelete");
  const cancelDelete = document.getElementById("cancelDelete");
  const closeMessage = document.getElementById("closeMessage");
  const searchCentros = document.getElementById("searchCentros");

  if (loginForm) {
    loginForm.addEventListener("submit", iniciarSesion);
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", cerrarSesion);
  }

  if (centroForm) {
    centroForm.addEventListener("submit", async function (evento) {
      evento.preventDefault();
      await guardarCentro();
    });

    centroForm.addEventListener("reset", function () {
      window.setTimeout(restablecerEstilosMateriales, 0);
    });
  }

  if (confirmDelete) {
    confirmDelete.addEventListener(
      "click",
      confirmarEliminacion
    );
  }

  if (cancelDelete) {
    cancelDelete.addEventListener("click", function () {
      cerrarModal("deleteModal");
      appState.deletingId = null;
    });
  }

  if (closeMessage) {
    closeMessage.addEventListener("click", function () {
      cerrarModal("messageModal");
    });
  }

  if (searchCentros) {
    searchCentros.addEventListener(
      "input",
      buscarEnTabla
    );
  }

  document.addEventListener("click", function (evento) {
    const elemento = evento.target.closest("[data-tab]");

    if (!elemento) {
      return;
    }

    if (
      elemento.type === "submit" ||
      elemento.type === "reset"
    ) {
      return;
    }

    const tabName =
      elemento.getAttribute("data-tab");

    if (tabName) {
      evento.preventDefault();
      cambiarPestana(tabName);
    }
  });

  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
      cerrarModal("deleteModal");
      cerrarModal("messageModal");
    }
  });

  configurarMateriales();
}

// ============================================
// INICIO Y CIERRE DE SESIÓN
// ============================================

function restaurarSesion() {
  const savedUser =
    localStorage.getItem("ecomap_user");

  if (!savedUser) {
    return;
  }

  try {
    const user = JSON.parse(savedUser);
    mostrarPanel(user);
  } catch (error) {
    localStorage.removeItem("ecomap_user");
  }
}

function iniciarSesion(evento) {
  evento.preventDefault();

  const email =
    document.getElementById("email")?.value.trim() || "";

  const password =
    document.getElementById("password")?.value || "";

  if (
    email === ADMIN_CREDENTIALS.email &&
    password === ADMIN_CREDENTIALS.password
  ) {
    const user = {
      email: email,
      name: "Administrador"
    };

    localStorage.setItem(
      "ecomap_user",
      JSON.stringify(user)
    );

    mostrarPanel(user);
  } else {
    mostrarMensaje(
      "Error de autenticación",
      "Correo o contraseña incorrectos.",
      "error"
    );
  }
}

function mostrarPanel(user) {
  appState.isLoggedIn = true;
  appState.currentUser = user;

  const loginContainer =
    document.getElementById("loginContainer");

  const adminContainer =
    document.getElementById("adminContainer");

  const userDisplay =
    document.getElementById("userDisplay");

  if (loginContainer) {
    loginContainer.style.display = "none";
  }

  if (adminContainer) {
    adminContainer.style.display = "block";
  }

  if (userDisplay) {
    userDisplay.textContent =
      user.name || "Administrador";
  }

  actualizarPanel();
}

function cerrarSesion() {
  const confirmar = window.confirm(
    "¿Está seguro de que desea cerrar sesión?"
  );

  if (!confirmar) {
    return;
  }

  localStorage.removeItem("ecomap_user");
  window.location.reload();
}

// ============================================
// NAVEGACIÓN ENTRE PESTAÑAS
// ============================================

function cambiarPestana(
  tabName,
  limpiarFormulario = true
) {
  document
    .querySelectorAll(".tab-content")
    .forEach(function (tab) {
      tab.classList.remove("active");
    });

  const activeTab =
    document.getElementById(tabName);

  if (activeTab) {
    activeTab.classList.add("active");
  }

  document
    .querySelectorAll(".nav-item")
    .forEach(function (item) {
      const esActivo =
        item.getAttribute("data-tab") === tabName;

      item.classList.toggle("active", esActivo);
    });

  if (tabName === "agregar" && limpiarFormulario) {
    limpiarFormularioCentro();
  }

  if (tabName === "centros") {
    cargarTablaCentros();
  }

  if (tabName === "estadisticas") {
    cargarEstadisticas();
  }
}

// ============================================
// CARGA DE CENTROS
// ============================================

async function cargarCentros() {
  try {
    if (
      window.EcoMapApi &&
      window.EcoMapApi.disponible()
    ) {
      const resultado =
        await window.EcoMapApi.listar();

      appState.centros =
        Array.isArray(resultado) ? resultado : [];

      appState.dataSource = "base-de-datos";

      guardarCopiaLocal();
    } else {
      cargarCentrosLocales();
    }
  } catch (error) {
    console.error(
      "No fue posible consultar MySQL:",
      error
    );

    cargarCentrosLocales();
  }

  actualizarPanel();

  const pestanaCentros =
    document.getElementById("centros");

  if (
    pestanaCentros &&
    pestanaCentros.classList.contains("active")
  ) {
    cargarTablaCentros();
  }
}

function cargarCentrosLocales() {
  if (window.EcoMapData) {
    appState.centros =
      window.EcoMapData.obtenerCentros();

    appState.dataSource = "local";
    return;
  }

  try {
    const guardados =
      localStorage.getItem("ecomap_centros");

    const datos = guardados
      ? JSON.parse(guardados)
      : [];

    appState.centros =
      Array.isArray(datos) ? datos : [];

    appState.dataSource = "local";
  } catch (error) {
    appState.centros = [];
    appState.dataSource = "local";
  }
}

function guardarCopiaLocal() {
  if (window.EcoMapData) {
    window.EcoMapData.guardarCentros(
      appState.centros
    );

    return;
  }

  localStorage.setItem(
    "ecomap_centros",
    JSON.stringify(appState.centros)
  );
}

// ============================================
// TABLA DE CENTROS
// ============================================

function cargarTablaCentros() {
  const tbody =
    document.getElementById("centrosTableBody");

  if (!tbody) {
    return;
  }

  tbody.innerHTML = "";

  if (appState.centros.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">
          No hay centros registrados.
        </td>
      </tr>
    `;

    return;
  }

  appState.centros.forEach(function (centro) {
    const row = document.createElement("tr");

    const materiales =
      Array.isArray(centro.materiales)
        ? centro.materiales
        : [];

    const materialesHTML = materiales
      .slice(0, 2)
      .map(function (material) {
        return `
          <span class="tag">
            ${escaparHtml(material)}
          </span>
        `;
      })
      .join("");

    const restantes =
      materiales.length > 2
        ? `
          <span class="tag">
            +${materiales.length - 2}
          </span>
        `
        : "";

    row.innerHTML = `
      <td>${Number(centro.id)}</td>

      <td>
        <strong>
          ${escaparHtml(centro.nombre)}
        </strong>
      </td>

      <td>
        ${escaparHtml(centro.direccion)}
      </td>

      <td>
        ${escaparHtml(centro.horario)}
      </td>

      <td>
        <strong>
          ${escaparHtml(
            centro.contacto || "No disponible"
          )}
        </strong>

        <br>

        <small>
          ${escaparHtml(centro.correo || "")}
        </small>
      </td>

      <td>
        <div class="material-tags">
          ${materialesHTML}
          ${restantes}
        </div>
      </td>

      <td>
        <div class="action-buttons">
          <button
            type="button"
            class="action-btn-small"
            data-edit-id="${Number(centro.id)}"
          >
            ✏️ Editar
          </button>

          <button
            type="button"
            class="action-btn-small delete"
            data-delete-id="${Number(centro.id)}"
          >
            🗑️ Eliminar
          </button>
        </div>
      </td>
    `;

    tbody.appendChild(row);
  });

  tbody
    .querySelectorAll("[data-edit-id]")
    .forEach(function (button) {
      button.addEventListener("click", function () {
        editarCentro(
          Number(button.dataset.editId)
        );
      });
    });

  tbody
    .querySelectorAll("[data-delete-id]")
    .forEach(function (button) {
      button.addEventListener("click", function () {
        solicitarEliminacion(
          Number(button.dataset.deleteId)
        );
      });
    });
}

// ============================================
// FORMULARIO DE CENTROS
// ============================================

async function guardarCentro() {
  const formulario =
    document.getElementById("centroForm");

  if (!formulario) {
    return;
  }

  if (!formulario.checkValidity()) {
    formulario.reportValidity();
    return;
  }

  const id =
    document.getElementById("centroId")?.value || "";

  const formData = obtenerDatosFormulario();

  if (!coordenadasValidas(formData)) {
    mostrarMensaje(
      "Ubicación inválida",
      "La latitud debe estar entre -90 y 90 y la longitud entre -180 y 180.",
      "error"
    );

    return;
  }

  if (formData.materiales.length === 0) {
    mostrarMensaje(
      "Materiales requeridos",
      "Selecciona al menos un material aceptado.",
      "error"
    );

    return;
  }

  const submitButton =
    formulario.querySelector(
      'button[type="submit"]'
    );

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Guardando...";
  }

  try {
    if (id) {
      await actualizarCentro(
        Number(id),
        formData
      );
    } else {
      await crearCentro(formData);
    }

    guardarCopiaLocal();
    actualizarPanel();

    mostrarMensaje(
      "Éxito",
      id
        ? "Centro actualizado correctamente."
        : "Centro agregado correctamente.",
      "success"
    );

    limpiarFormularioCentro();

    window.setTimeout(function () {
      cambiarPestana("centros", false);
    }, 900);
  } catch (error) {
    mostrarMensaje(
      "No se pudo guardar",
      error.message ||
        "Ocurrió un error al guardar el centro.",
      "error"
    );
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent =
        "💾 Guardar Centro";
    }
  }
}

async function crearCentro(formData) {
  if (
    appState.dataSource === "base-de-datos" &&
    window.EcoMapApi
  ) {
    const centroCreado =
      await window.EcoMapApi.crear(formData);

    appState.centros.push(centroCreado);
    return;
  }

  const ids = appState.centros.map(function (centro) {
    return Number(centro.id) || 0;
  });

  const newId =
    Math.max(...ids, 0) + 1;

  appState.centros.push({
    id: newId,
    estado: true,
    ...formData
  });
}

async function actualizarCentro(id, formData) {
  const index =
    appState.centros.findIndex(function (centro) {
      return Number(centro.id) === Number(id);
    });

  if (index === -1) {
    throw new Error(
      "El centro seleccionado no existe."
    );
  }

  if (
    appState.dataSource === "base-de-datos" &&
    window.EcoMapApi
  ) {
    appState.centros[index] =
      await window.EcoMapApi.actualizar(
        id,
        formData
      );

    return;
  }

  appState.centros[index] = {
    ...appState.centros[index],
    ...formData
  };
}

function obtenerDatosFormulario() {
  const materiales = [];

  document
    .querySelectorAll(
      'input[name="materiales"]:checked'
    )
    .forEach(function (checkbox) {
      materiales.push(checkbox.value);
    });

  return {
    nombre:
      document.getElementById("nombre")
        ?.value.trim() || "",

    direccion:
      document.getElementById("direccion")
        ?.value.trim() || "",

    horario:
      document.getElementById("horario")
        ?.value.trim() || "",

    contacto:
      document.getElementById("contacto")
        ?.value.trim() || "No disponible",

    correo:
      document.getElementById("correo")
        ?.value.trim() || "",

    lat: Number(
      document.getElementById("latitud")?.value
    ),

    lng: Number(
      document.getElementById("longitud")?.value
    ),

    materiales: materiales,

    observaciones:
      document.getElementById("observaciones")
        ?.value.trim() || ""
  };
}

function coordenadasValidas(centro) {
  if (
    window.EcoMapData &&
    typeof window.EcoMapData.coordenadasValidas ===
      "function"
  ) {
    return window.EcoMapData.coordenadasValidas(
      centro
    );
  }

  return (
    Number.isFinite(centro.lat) &&
    centro.lat >= -90 &&
    centro.lat <= 90 &&
    Number.isFinite(centro.lng) &&
    centro.lng >= -180 &&
    centro.lng <= 180
  );
}

function editarCentro(id) {
  const centro =
    appState.centros.find(function (item) {
      return Number(item.id) === Number(id);
    });

  if (!centro) {
    mostrarMensaje(
      "Centro no encontrado",
      "No fue posible encontrar el centro seleccionado.",
      "error"
    );

    return;
  }

  // Primero abre y limpia la pestaña.
  cambiarPestana("agregar", true);

  colocarValor("centroId", centro.id);
  colocarValor("nombre", centro.nombre);
  colocarValor("direccion", centro.direccion);
  colocarValor("horario", centro.horario);
  colocarValor("contacto", centro.contacto || "");
  colocarValor("correo", centro.correo || "");
  colocarValor("latitud", centro.lat);
  colocarValor("longitud", centro.lng);

  colocarValor(
    "observaciones",
    centro.observaciones || ""
  );

  const materiales =
    Array.isArray(centro.materiales)
      ? centro.materiales
      : [];

  document
    .querySelectorAll('input[name="materiales"]')
    .forEach(function (checkbox) {
      checkbox.checked =
        materiales.includes(checkbox.value);

      actualizarEstiloMaterial(checkbox);
    });

  const formTitle =
    document.getElementById("formTitle");

  if (formTitle) {
    formTitle.textContent =
      `Editar: ${centro.nombre}`;
  }
}

function colocarValor(id, valor) {
  const elemento = document.getElementById(id);

  if (elemento) {
    elemento.value = valor ?? "";
  }
}

function limpiarFormularioCentro() {
  const formulario =
    document.getElementById("centroForm");

  if (formulario) {
    formulario.reset();
  }

  colocarValor("centroId", "");

  const formTitle =
    document.getElementById("formTitle");

  if (formTitle) {
    formTitle.textContent =
      "Nuevo Centro de Reciclaje";
  }

  restablecerEstilosMateriales();
}

// ============================================
// ELIMINAR CENTROS
// ============================================

function solicitarEliminacion(id) {
  appState.deletingId = Number(id);

  const modal =
    document.getElementById("deleteModal");

  if (modal) {
    modal.classList.add("active");
  }
}

async function confirmarEliminacion() {
  if (!appState.deletingId) {
    return;
  }

  const button =
    document.getElementById("confirmDelete");

  if (button) {
    button.disabled = true;
    button.textContent = "Eliminando...";
  }

  try {
    if (
      appState.dataSource === "base-de-datos" &&
      window.EcoMapApi
    ) {
      await window.EcoMapApi.eliminar(
        appState.deletingId
      );
    }

    appState.centros =
      appState.centros.filter(function (centro) {
        return (
          Number(centro.id) !==
          Number(appState.deletingId)
        );
      });

    guardarCopiaLocal();
    actualizarPanel();
    cargarTablaCentros();
    cerrarModal("deleteModal");

    mostrarMensaje(
      "Éxito",
      "Centro eliminado correctamente.",
      "success"
    );

    appState.deletingId = null;
  } catch (error) {
    mostrarMensaje(
      "No se pudo eliminar",
      error.message ||
        "Ocurrió un error al eliminar.",
      "error"
    );
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = "Eliminar";
    }
  }
}

// ============================================
// BUSCADOR
// ============================================

function buscarEnTabla(evento) {
  const searchTerm =
    evento.target.value.toLocaleLowerCase("es");

  document
    .querySelectorAll("#centrosTableBody tr")
    .forEach(function (row) {
      const texto =
        row.textContent.toLocaleLowerCase("es");

      row.style.display =
        texto.includes(searchTerm) ? "" : "none";
    });
}

// ============================================
// ACTUALIZAR PANEL
// ============================================

function actualizarPanel() {
  const totalCentros =
    document.getElementById("totalCentros");

  const centrosActivos =
    document.getElementById("centrosActivos");

  const ultimaActualizacion =
    document.getElementById(
      "ultimaActualizacion"
    );

  const fuenteDatos =
    document.getElementById("fuenteDatos");

  const cantidadActivos =
    appState.centros.filter(function (centro) {
      return centro.estado !== false;
    }).length;

  if (totalCentros) {
    totalCentros.textContent =
      appState.centros.length;
  }

  if (centrosActivos) {
    centrosActivos.textContent =
      cantidadActivos;
  }

  if (ultimaActualizacion) {
    ultimaActualizacion.textContent =
      new Date().toLocaleDateString("es-ES", {
        year: "numeric",
        month: "long",
        day: "numeric"
      });
  }

  if (fuenteDatos) {
    fuenteDatos.textContent =
      appState.dataSource === "base-de-datos"
        ? "Conectado a MySQL"
        : "Modo local";

    fuenteDatos.dataset.source =
      appState.dataSource;
  }
}

// ============================================
// ESTADÍSTICAS
// ============================================

function cargarEstadisticas() {
  const statTotal =
    document.getElementById(
      "statTotalRegistros"
    );

  const statRegiones =
    document.getElementById("statRegiones");

  const statMateriales =
    document.getElementById("statMateriales");

  if (statTotal) {
    statTotal.textContent =
      appState.centros.length;
  }

  const regiones = new Set();

  appState.centros.forEach(function (centro) {
    const partes =
      String(centro.direccion || "").split(",");

    const region =
      partes.length > 1
        ? partes[partes.length - 2].trim()
        : partes[0].trim();

    if (region) {
      regiones.add(region);
    }
  });

  if (statRegiones) {
    statRegiones.textContent = regiones.size;
  }

  const materialesUnicos = new Set();

  appState.centros.forEach(function (centro) {
    const materiales =
      Array.isArray(centro.materiales)
        ? centro.materiales
        : [];

    materiales.forEach(function (material) {
      materialesUnicos.add(material);
    });
  });

  if (statMateriales) {
    statMateriales.textContent =
      materialesUnicos.size;
  }

  cargarGraficoMateriales();
  cargarInformacionHorarios();
}

function cargarGraficoMateriales() {
  const container =
    document.getElementById("materialesChart");

  if (!container) {
    return;
  }

  const conteo = {};

  appState.centros.forEach(function (centro) {
    const materiales =
      Array.isArray(centro.materiales)
        ? centro.materiales
        : [];

    materiales.forEach(function (material) {
      conteo[material] =
        (conteo[material] || 0) + 1;
    });
  });

  const ordenados =
    Object.entries(conteo).sort(function (a, b) {
      return b[1] - a[1];
    });

  if (ordenados.length === 0) {
    container.innerHTML =
      "<p>No hay información disponible.</p>";

    return;
  }

  container.innerHTML = ordenados
    .map(function ([material, cantidad]) {
      return `
        <div class="material-item">
          <span class="material-name">
            ${escaparHtml(material)}
          </span>

          <span class="material-count">
            ${cantidad}
            centro${cantidad === 1 ? "" : "s"}
          </span>
        </div>
      `;
    })
    .join("");
}

function cargarInformacionHorarios() {
  const container =
    document.getElementById("horariosInfo");

  if (!container) {
    return;
  }

  const horarios = {};

  appState.centros.forEach(function (centro) {
    const horario =
      centro.horario || "Sin horario";

    horarios[horario] =
      (horarios[horario] || 0) + 1;
  });

  if (Object.keys(horarios).length === 0) {
    container.innerHTML =
      "<p>No hay información disponible.</p>";

    return;
  }

  container.innerHTML =
    Object.entries(horarios)
      .map(function ([horario, cantidad]) {
        return `
          <div class="info-row">
            <strong>
              ${escaparHtml(horario)}
            </strong>

            <span>
              ${cantidad}
              centro${cantidad === 1 ? "" : "s"}
            </span>
          </div>
        `;
      })
      .join("");
}

// ============================================
// MATERIALES
// ============================================

function configurarMateriales() {
  document
    .querySelectorAll('input[name="materiales"]')
    .forEach(function (checkbox) {
      checkbox.addEventListener(
        "change",
        function () {
          actualizarEstiloMaterial(checkbox);
        }
      );
    });
}

function actualizarEstiloMaterial(checkbox) {
  const etiqueta =
    checkbox.closest(".checkbox-group");

  if (!etiqueta) {
    return;
  }

  etiqueta.style.background =
    checkbox.checked
      ? "rgba(46, 139, 87, 0.1)"
      : "var(--surface)";

  etiqueta.style.borderColor =
    checkbox.checked
      ? "var(--primary)"
      : "var(--border)";
}

function restablecerEstilosMateriales() {
  document
    .querySelectorAll('input[name="materiales"]')
    .forEach(function (checkbox) {
      actualizarEstiloMaterial(checkbox);
    });
}

// ============================================
// MENSAJES Y MODALES
// ============================================

function mostrarMensaje(
  title,
  text,
  type = "success"
) {
  const modal =
    document.getElementById("messageModal");

  const icon =
    document.getElementById("messageIcon");

  const titleElement =
    document.getElementById("messageTitle");

  const textElement =
    document.getElementById("messageText");

  if (icon) {
    if (type === "error") {
      icon.textContent = "❌";
    } else if (type === "warning") {
      icon.textContent = "⚠️";
    } else {
      icon.textContent = "✅";
    }
  }

  if (titleElement) {
    titleElement.textContent = title;
  }

  if (textElement) {
    textElement.textContent = text;
  }

  if (modal) {
    modal.classList.add("active");
  } else {
    console.log(title + ": " + text);
  }
}

function cerrarModal(id) {
  const modal = document.getElementById(id);

  if (modal) {
    modal.classList.remove("active");
  }
}

// ============================================
// SEGURIDAD PARA CONTENIDO HTML
// ============================================

function escaparHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ============================================
// ESTILOS DE ETIQUETAS
// ============================================

const style = document.createElement("style");

style.textContent = `
  .material-tags {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }

  .tag {
    display: inline-block;
    background: linear-gradient(
      90deg,
      var(--primary),
      #3aa66e
    );
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
  }
`;

document.head.appendChild(style);