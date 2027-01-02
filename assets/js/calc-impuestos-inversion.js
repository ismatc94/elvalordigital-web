// Calculadora de impuestos al vender una inversión de El Valor Digital.
// Aplica la escala de la base del ahorro del IRPF a la ganancia, teniendo en cuenta
// otras ganancias del ahorro del mismo año. Revisa ESCALA_AHORRO cada enero.

(function () {
    const form = document.getElementById("impinv-form");
    if (!form) return;

    // Escala del ahorro de 2026: [hasta, tipo %]
    const ESCALA_AHORRO = [
        [6000, 19], [50000, 21], [200000, 23], [300000, 27], [Infinity, 30]
    ];

    const campos = {
        compra: document.getElementById("impinv-compra"),
        venta: document.getElementById("impinv-venta"),
        otras: document.getElementById("impinv-otras")
    };

    const salida = {
        ganancia: document.getElementById("impinv-ganancia"),
        impuesto: document.getElementById("impinv-impuesto"),
        neto: document.getElementById("impinv-neto"),
        tipo: document.getElementById("impinv-tipo"),
        nota: document.getElementById("impinv-nota")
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

    function aplicarEscala(base) {
        let cuota = 0;
        let anterior = 0;
        for (const [hasta, tipo] of ESCALA_AHORRO) {
            if (base <= anterior) break;
            cuota += (Math.min(base, hasta) - anterior) * tipo / 100;
            anterior = hasta;
        }
        return cuota;
    }

    function actualizar() {
        const compra = leer(campos.compra);
        const venta = leer(campos.venta);
        const otras = leer(campos.otras);
        const ganancia = venta - compra;

        if (ganancia <= 0) {
            salida.ganancia.textContent = euros.format(ganancia);
            salida.impuesto.textContent = euros.format(0);
            salida.neto.textContent = euros.format(venta);
            salida.tipo.textContent = "-";
            salida.nota.textContent = ganancia < 0
                ? "Con pérdidas no pagas. Además, la pérdida se puede restar de otras ganancias de ese año y de los cuatro siguientes, con algunos límites."
                : "Sin ganancia no hay nada que pagar.";
            return;
        }

        // Solo se paga por la ganancia, en los tramos que deja libres el resto del año
        const impuesto = aplicarEscala(otras + ganancia) - aplicarEscala(otras);

        salida.ganancia.textContent = euros.format(ganancia);
        salida.impuesto.textContent = euros.format(impuesto);
        salida.neto.textContent = euros.format(venta - impuesto);
        salida.tipo.textContent = (impuesto / ganancia * 100).toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " %";
        salida.nota.textContent = "Se paga sobre la ganancia, no sobre todo lo que recibes al vender.";
    }

    form.addEventListener("input", actualizar);
    form.addEventListener("submit", e => e.preventDefault());
    actualizar();
})();
