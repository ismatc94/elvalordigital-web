// Calculadora de IVA de El Valor Digital.
// Añade el IVA a un precio sin IVA o lo quita de un precio con IVA.
// Quitar el IVA es dividir entre (1 + tipo), no restar el porcentaje.

(function () {
    const form = document.getElementById("iva-form");
    if (!form) return;

    const campos = {
        importe: document.getElementById("iva-importe"),
        tipo: document.getElementById("iva-tipo"),
        modo: form.elements["iva-modo"]
    };

    const salida = {
        base: document.getElementById("iva-base"),
        cuota: document.getElementById("iva-cuota"),
        total: document.getElementById("iva-total"),
        etiquetaImporte: document.getElementById("iva-etiqueta-importe")
    };

    const euros = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        useGrouping: "always"
    });

    // Lee un campo numérico, acepta coma decimal y lo deja dentro de sus límites
    function leer(input) {
        const valor = parseFloat(String(input.value).replace(",", "."));
        const min = parseFloat(input.min);
        const max = parseFloat(input.max);
        if (isNaN(valor)) return isNaN(min) ? 0 : Math.max(min, 0);
        return Math.min(Math.max(valor, min), max);
    }

    function actualizar() {
        const importe = leer(campos.importe);
        const tipo = parseFloat(campos.tipo.value) / 100;
        const quitar = campos.modo.value === "quitar";

        const base = quitar ? importe / (1 + tipo) : importe;
        const total = quitar ? importe : importe * (1 + tipo);

        salida.etiquetaImporte.textContent = quitar ? "Precio con IVA (€)" : "Precio sin IVA (€)";
        salida.base.textContent = euros.format(base);
        salida.cuota.textContent = euros.format(total - base);
        salida.total.textContent = euros.format(total);
    }

    form.addEventListener("input", actualizar);
    form.addEventListener("change", actualizar);
    form.addEventListener("submit", e => e.preventDefault());
    actualizar();
})();
