// Calculadora de cuota (hipoteca y préstamo) de El Valor Digital.
// Sistema francés: cuota constante con tipo fijo. En un tipo variable, la cuota
// cambia en cada revisión: aquí se supone que el tipo no cambia en todo el plazo.

(function () {
    const form = document.getElementById("cuota-form");
    if (!form) return;

    const campos = {
        importe: document.getElementById("cuota-importe"),
        anios: document.getElementById("cuota-anios"),
        interes: document.getElementById("cuota-interes"),
        ingresos: document.getElementById("cuota-ingresos")
    };

    const salida = {
        cuota: document.getElementById("cuota-mensual"),
        intereses: document.getElementById("cuota-intereses"),
        total: document.getElementById("cuota-total"),
        esfuerzo: document.getElementById("cuota-esfuerzo"),
        esfuerzoNota: document.getElementById("cuota-esfuerzo-nota"),
        grafico: document.getElementById("cuota-grafico"),
        tabla: document.getElementById("cuota-tabla")
    };

    const euros = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        useGrouping: "always"
    });

    const eurosRedondo = new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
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

    function calcular(importe, anios, interes) {
        const n = anios * 12;
        const i = interes / 100 / 12;
        const cuota = i === 0 ? importe / n : importe * i / (1 - Math.pow(1 + i, -n));

        let pendiente = importe;
        const porAnio = [];

        for (let anio = 1; anio <= anios; anio++) {
            let intereses = 0;
            let capital = 0;
            for (let mes = 0; mes < 12; mes++) {
                const interesMes = pendiente * i;
                intereses += interesMes;
                capital += cuota - interesMes;
                pendiente -= cuota - interesMes;
            }
            porAnio.push({ anio, intereses, capital, pendiente: Math.max(pendiente, 0) });
        }

        return { cuota, total: cuota * n, intereses: cuota * n - importe, porAnio };
    }

    // Una barra por año: abajo el capital devuelto, arriba los intereses
    function pintarGrafico(porAnio) {
        salida.grafico.innerHTML = "";
        const maximo = Math.max(...porAnio.map(p => p.capital + p.intereses), 1);

        porAnio.forEach(p => {
            const barra = document.createElement("div");
            barra.className = "calc-barra";

            const segIntereses = document.createElement("span");
            segIntereses.className = "calc-seg-intereses";
            segIntereses.style.height = (p.intereses / maximo * 100) + "%";

            const segCapital = document.createElement("span");
            segCapital.className = "calc-seg-aportado";
            segCapital.style.height = (p.capital / maximo * 100) + "%";

            barra.title = "Año " + p.anio + ": " + eurosRedondo.format(p.intereses) +
                " de intereses y " + eurosRedondo.format(p.capital) + " de capital";

            barra.append(segIntereses, segCapital);
            salida.grafico.appendChild(barra);
        });
    }

    function pintarTabla(porAnio) {
        salida.tabla.innerHTML = porAnio.map(p =>
            "<tr><th scope=\"row\">" + p.anio + "</th>" +
            "<td>" + eurosRedondo.format(p.intereses) + "</td>" +
            "<td>" + eurosRedondo.format(p.capital) + "</td>" +
            "<td>" + eurosRedondo.format(p.pendiente) + "</td></tr>"
        ).join("");
    }

    // Parte de los ingresos que se lleva la cuota (solo si la página tiene ese campo)
    function pintarEsfuerzo(cuota) {
        if (!campos.ingresos || !salida.esfuerzo) return;

        const ingresos = leer(campos.ingresos);
        if (ingresos <= 0) {
            salida.esfuerzo.textContent = "-";
            salida.esfuerzoNota.textContent = "Pon tus ingresos netos al mes para ver qué parte se lleva la cuota.";
            return;
        }

        const porcentaje = Math.round(cuota / ingresos * 100);
        salida.esfuerzo.textContent = porcentaje + " %";
        salida.esfuerzoNota.textContent = porcentaje > 35
            ? "Por encima del 30-35 % que suelen usar los bancos como máximo, contando todas tus deudas."
            : "Dentro del 30-35 % que suelen usar los bancos como máximo, contando todas tus deudas.";
    }

    function actualizar() {
        const r = calcular(
            leer(campos.importe),
            Math.round(leer(campos.anios)),
            leer(campos.interes)
        );

        salida.cuota.textContent = euros.format(r.cuota);
        salida.intereses.textContent = euros.format(r.intereses);
        salida.total.textContent = euros.format(r.total);
        pintarEsfuerzo(r.cuota);
        pintarGrafico(r.porAnio);
        pintarTabla(r.porAnio);
    }

    form.addEventListener("input", actualizar);
    form.addEventListener("submit", e => e.preventDefault());
    actualizar();
})();
