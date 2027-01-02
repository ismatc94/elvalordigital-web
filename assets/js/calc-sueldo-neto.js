// Calculadora de sueldo neto de El Valor Digital.
// Estimación anual: bruto - Seguridad Social - IRPF. El IRPF se calcula con la
// escala de retención unificada (estatal + autonómica), sin las escalas propias
// de cada comunidad. Revisa DATOS cada enero.

(function () {
    const form = document.getElementById("neto-form");
    if (!form) return;

    // Datos de 2027 (revisar cada año)
    const DATOS = {
        cotizacion: { indefinido: 0.0652, temporal: 0.0657 },
        // Provisional: proyecto de orden de cotización de 2027. Confirmar cuando salga en el BOE.
        baseMaximaAnual: 5341.20 * 12,
        escala: [
            [12450, 19], [20200, 24], [35200, 30],
            [60000, 37], [300000, 45], [Infinity, 47]
        ],
        otrosGastos: 2000,
        minimoPersonal: 5550,
        minimoHijos: [2400, 2700, 4000, 4500],
        smi: { importe: 1033.58, limite: 18004, fin: 23171.89 }
    };

    const campos = {
        bruto: document.getElementById("neto-bruto"),
        pagas: document.getElementById("neto-pagas"),
        hijos: document.getElementById("neto-hijos"),
        contrato: document.getElementById("neto-contrato")
    };

    const salida = {
        mensual: document.getElementById("neto-mensual"),
        pagas: document.getElementById("neto-res-pagas"),
        anual: document.getElementById("neto-anual"),
        ss: document.getElementById("neto-ss"),
        irpf: document.getElementById("neto-irpf"),
        tipo: document.getElementById("neto-tipo")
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

    // Aplica la escala por tramos a una cantidad
    function aplicarEscala(base) {
        let cuota = 0;
        let anterior = 0;
        for (const [hasta, tipo] of DATOS.escala) {
            if (base <= anterior) break;
            cuota += (Math.min(base, hasta) - anterior) * tipo / 100;
            anterior = hasta;
        }
        return cuota;
    }

    function reduccionTrabajo(rendimiento) {
        if (rendimiento <= 14852) return 7302;
        if (rendimiento <= 17673.52) return 7302 - 1.75 * (rendimiento - 14852);
        if (rendimiento < 19747.5) return 2364.34 - 1.14 * (rendimiento - 17673.52);
        return 0;
    }

    function deduccionSmi(bruto) {
        const s = DATOS.smi;
        if (bruto <= s.limite) return s.importe;
        if (bruto < s.fin) return Math.max(s.importe - 0.2 * (bruto - s.limite), 0);
        return 0;
    }

    function calcular(bruto, hijos, contrato) {
        const ss = Math.min(bruto, DATOS.baseMaximaAnual) * DATOS.cotizacion[contrato];
        const rendimiento = bruto - ss;
        const base = Math.max(rendimiento - DATOS.otrosGastos - reduccionTrabajo(rendimiento), 0);

        let minimo = DATOS.minimoPersonal;
        for (let i = 0; i < hijos; i++) {
            minimo += DATOS.minimoHijos[Math.min(i, DATOS.minimoHijos.length - 1)];
        }

        const cuota = aplicarEscala(base) - aplicarEscala(Math.min(minimo, base));
        const irpf = Math.max(cuota - deduccionSmi(bruto), 0);

        return { ss, irpf, neto: bruto - ss - irpf };
    }

    function actualizar() {
        const bruto = leer(campos.bruto);
        const pagas = parseInt(campos.pagas.value, 10);
        const r = calcular(bruto, Math.round(leer(campos.hijos)), campos.contrato.value);

        salida.mensual.textContent = euros.format(r.neto / pagas);
        salida.pagas.textContent = pagas;
        salida.anual.textContent = euros.format(r.neto);
        salida.ss.textContent = euros.format(r.ss);
        salida.irpf.textContent = euros.format(r.irpf);
        salida.tipo.textContent = bruto > 0
            ? (r.irpf / bruto * 100).toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " %"
            : "-";
    }

    form.addEventListener("input", actualizar);
    form.addEventListener("change", actualizar);
    form.addEventListener("submit", e => e.preventDefault());
    actualizar();
})();
