// app.js — arranca la app verificando sesión primero

// Según qué sesión haya activa (admin/empleado o cliente), mostramos
// la vista correspondiente; si no hay ninguna, mostramos el login.
if (getSesion()) {
    document.querySelector(".sidebar").style.display = "flex";
    actualizarSidebar();
    mostrarInicio();
    mostrarBotonMenu(true);
} else if (getSesionCliente()) {
    document.querySelector(".sidebar").style.display = "none";
    mostrarBotonMenu(false);
    mostrarPortalCliente();
} else {
    mostrarLogin();
    mostrarBotonMenu(false);
}

// ─────────────────────────────────────────────
// Marca el botón activo en el menú lateral
// ─────────────────────────────────────────────
function activarBoton(indice) {
    document
        .querySelectorAll(".sidebar button")
        .forEach(btn => btn.classList.remove("activo"));

    const botones = document.querySelectorAll(".sidebar button");
    if (botones[indice]) botones[indice].classList.add("activo");

    // También limpiar activo de botones dinámicos (Cuentas/Registros)
    document.querySelectorAll(".btn-dinamico").forEach(b => b.classList.remove("activo"));
}