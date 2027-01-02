// Buscador de El Valor Digital: sin servidor. El índice se descarga solo al abrirlo.
(function () {
    const raiz = new URL("../../", document.currentScript.src).href;
    const dialogo = document.querySelector(".buscador");
    const boton = document.querySelector(".nav-buscar");
    if (!dialogo || !boton || !dialogo.showModal) return;

    const campo = dialogo.querySelector("input");
    const lista = dialogo.querySelector(".buscador-lista");
    const estado = dialogo.querySelector(".buscador-estado");
    const atajos = dialogo.querySelector(".buscador-atajos");
    const VACIAS = new Set("a al como con cual cuanto de del el en es esta la las lo los me mi para por que se si son su sus tu un una y o".split(" "));
    let indice = null;

    const normal = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const palabras = (t) => normal(t).match(/[a-z0-9]+/g) || [];

    function cargar() {
        if (indice) return;
        const s = document.createElement("script");
        s.src = raiz + "assets/js/buscador-indice.js";
        s.onload = function () {
            indice = window.EVD_INDICE.map((p) => ({
                p, t: palabras(p.t), d: palabras(p.d), h: palabras(p.h.join(" ")), u: palabras(p.u)
            }));
            pintar();
        };
        s.onerror = function () { s.remove(); estado.textContent = "No se ha podido cargar el buscador. Prueba otra vez."; };
        document.head.appendChild(s);
    }

    // Una palabra cuenta si es el principio de otra; en plural también vale el singular.
    function puntos(x, q) {
        const formas = [q];
        if (/iones$/.test(q)) formas.push(q.slice(0, -2));
        else if (q.length > 3 && q.endsWith("s")) formas.push(q.slice(0, -1));
        const hay = (campo) => formas.some((f) => campo.some((w) => w.startsWith(f)));
        const exacta = (campo) => formas.some((f) => campo.includes(f));
        return (exacta(x.t) ? 6 : 0) + (exacta(x.u) ? 4 : 0) + (hay(x.t) ? 10 : hay(x.u) ? 8 : 0) + (hay(x.d) ? 3 : 0) + (hay(x.h) ? 2 : 0);
    }

    function buscar(texto) {
        let q = palabras(texto);
        const utiles = q.filter((w) => !VACIAS.has(w));
        if (utiles.length) q = utiles;
        return indice.map((x) => {
            const n = q.map((w) => puntos(x, w));
            return { p: x.p, n: n.every(Boolean) ? n.reduce((a, b) => a + b, /^¿?qu[eé] es/i.test(x.p.t) ? 1 : 0) : 0 };
        }).filter((r) => r.n).sort((a, b) => b.n - a.n);
    }

    function pintar() {
        const texto = campo.value.trim();
        lista.textContent = "";
        atajos.hidden = texto !== "";
        if (!texto || !indice) { estado.textContent = ""; return; }
        const r = buscar(texto);
        estado.textContent = r.length === 0 ? "No hay nada con «" + texto + "». Prueba con otra palabra."
            : r.length === 1 ? "1 resultado" : r.length + " resultados";
        r.slice(0, 8).forEach(({ p }) => {
            const li = document.createElement("li");
            const a = document.createElement("a");
            a.href = raiz + p.u;
            [["buscador-tipo tipo-" + p.c, p.s], ["buscador-titulo", p.t], ["buscador-desc", p.d]].forEach(([c, t]) => {
                const s = document.createElement("span");
                s.className = c; s.textContent = t; a.appendChild(s);
            });
            li.appendChild(a); lista.appendChild(li);
        });
    }

    function abrir() { dialogo.showModal(); cargar(); campo.focus(); campo.select(); }

    boton.addEventListener("click", abrir);
    campo.addEventListener("input", pintar);
    dialogo.querySelector(".buscador-cerrar").addEventListener("click", () => dialogo.close());
    dialogo.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });
    // Al abrir con la tecla /, el navegador no devuelve el foco a la lupa por sí solo
    dialogo.addEventListener("close", () => boton.focus({ preventScroll: true }));
    dialogo.querySelector("form").addEventListener("submit", (e) => {
        e.preventDefault();
        const primero = lista.querySelector("a");
        if (primero) primero.click();
    });
    dialogo.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        const f = [campo, ...lista.querySelectorAll("a")];
        const i = f.indexOf(document.activeElement);
        if (i < 0) return;
        e.preventDefault();
        f[Math.max(0, Math.min(f.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))].focus();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || dialogo.open) return;
        if (e.target.closest("input, textarea, select, [contenteditable]")) return;
        e.preventDefault(); abrir();
    });
})();
