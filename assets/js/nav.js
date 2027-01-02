// Menú de El Valor Digital.
// El desplegable funciona sin JS (<details>); esto solo lo cierra
// al pulsar fuera o con la tecla Escape.

(function () {
    const menus = document.querySelectorAll(".nav details");
    if (!menus.length) return;

    document.addEventListener("click", function (e) {
        menus.forEach(function (menu) {
            if (menu.open && !menu.contains(e.target)) menu.open = false;
        });
    });

    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        menus.forEach(function (menu) {
            if (!menu.open) return;
            menu.open = false;
            menu.querySelector("summary").focus();
        });
    });
})();
