(function () {
  "use strict";

  const ENDPOINT = "api/index.php";

  function disponible() {
    return (
      window.location.protocol === "http:" ||
      window.location.protocol === "https:"
    );
  }

  async function solicitar(action, options = {}) {
    if (!disponible()) {
      throw new Error(
        "Debes ejecutar EcoMap desde Docker."
      );
    }

    const url = new URL(
      ENDPOINT,
      window.location.href
    );

    url.searchParams.set("action", action);

    if (options.id) {
      url.searchParams.set("id", options.id);
    }

    const response = await fetch(url, {
      method: options.method || "GET",

      headers: options.body
        ? {
            "Content-Type": "application/json"
          }
        : {},

      body: options.body
        ? JSON.stringify(options.body)
        : undefined
    });

    const contentType =
      response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      throw new Error(
        "El servidor no devolvió información JSON."
      );
    }

    const payload = await response.json();

    if (!response.ok || !payload.success) {
      throw new Error(
        payload.data?.message ||
        "La operación no se pudo completar."
      );
    }

    return payload.data;
  }

  window.EcoMapApi = Object.freeze({
    disponible: disponible,

    listar: function () {
      return solicitar("index");
    },

    crear: function (centro) {
      return solicitar("store", {
        method: "POST",
        body: centro
      });
    },

    actualizar: function (id, centro) {
      return solicitar("update", {
        method: "PUT",
        id: id,
        body: centro
      });
    },

    eliminar: function (id) {
      return solicitar("delete", {
        method: "DELETE",
        id: id
      });
    }
  });
})();