// Calculadora de ahorro para un objetivo de El Valor Digital.
// Calcula la aportación mensual necesaria para llegar a una cantidad en un plazo.
// Mismo método que la de interés compuesto: mes a mes, aportación al final de
// cada mes y rentabilidad constante (que en la realidad no existe).

(function () {
    const form = document.getElementById("obj-form");
    if (!form) return;

    const campos = {
        objetivo: document.getElementById("obj-objetivo"),
        actual: document.getElementById("obj-actual"),
        anios: document.getElementById("obj-anios"),
        rentabilidad: document.getElementById("obj-rentabilidad")
    };

    const salida = {
        mensual: document.getElementById("obj-mensual"),
        aportado: document.getElementById("obj-aportado"),
        generado: document.getElementById("obj-generado"),
        grafico: document.getElementById("obj-grafico")
    };

    const euros = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
        useGrouping: "always"
    });

    const eurosCentimos = new Intl.NumberFormat("es-ES", {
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

    function calcular(objetivo, actual, anios, rentabilidad) {
        const n = anios * 12;
        const tasaMes = Math.pow(1 + rentabilidad / 100, 1 / 12) - 1;
        const actualAlFinal = actual * Math.pow(1 + tasaMes, n);
        const falta = objetivo - actualAlFinal;

        let mensual = 0;
        if (falta > 0) {
            mensual = tasaMes === 0 ? falta / n : falta * tasaMes / (Math.pow(1 + tasaMes, n) - 1);
        }

        // Evolución año a año con esa aportación
        let saldo = actual;
        let aportado = actual;
        const porAnio = [];
        for (let anio = 1; anio <= anios; anio++) {
            for (let mes = 0; mes < 12; mes++) {
                saldo = saldo * (1 + tasaMes) + mensual;
                aportado += mensual;
            }
            porAnio.push({ anio, saldo, aportado });
        }

        return { mensual, aportado, saldo, porAnio };
    }

    function pintarGrafico(porAnio) {
        salida.grafico.innerHTML = "";
        const maximo = Math.max(...porAnio.map(p => Math.max(p.saldo, p.aportado)), 1);

        porAnio.forEach(p => {
            const barra = document.createElement("div");
            barra.className = "calc-barra";

            const ganado = Math.max(p.saldo - p.aportado, 0);
            const base = Math.min(p.aportado, p.saldo);

            const segGanado = document.createElement("span");
            segGanado.className = "calc-seg-ganado";
            segGanado.style.height = (ganado / maximo * 100) + "%";

            const segAportado = document.createElement("span");
            segAportado.className = "calc-seg-aportado";
            segAportado.style.height = (base / maximo * 100) + "%";

            barra.title = "Año " + p.anio + ": " + euros.format(p.saldo) +
                " (aportado " + euros.format(p.aportado) + ")";

            barra.append(segGanado, segAportado);
            salida.grafico.appendChild(barra);
        });
    }

    function actualizar() {
        const r = calcular(
            leer(campos.objetivo),
            leer(campos.actual),
            Math.round(leer(campos.anios)),
            leer(campos.rentabilidad)
        );

        salida.mensual.textContent = r.mensual > 0 ? eurosCentimos.format(r.mensual) : "Ya llegas sin aportar más";
        salida.aportado.textContent = euros.format(r.aportado);
        salida.generado.textContent = euros.format(Math.max(r.saldo - r.aportado, 0));
        pintarGrafico(r.porAnio);
    }

    form.addEventListener("input", actualizar);
    form.addEventListener("submit", e => e.preventDefault());
    actualizar();
})();
