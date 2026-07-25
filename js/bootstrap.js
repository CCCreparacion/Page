// =============================================
// bootstrap.js
// Carga inicial de todos los datos desde Firebase y,
// recién cuando terminan de llegar, arranca la app
// (antes esto se hacía de forma síncrona con localStorage).
//
// Además deja "escuchando" cada colección: si otro dispositivo
// modifica los datos, esta pestaña los recibe automáticamente
// (se reflejan la próxima vez que se navega a esa sección).
// =============================================

function esperarPrimeraCarga(key, valorPorDefecto, asignar){
    return new Promise(resolve => {
        let primeraVezYaLlegó = false;
        dbEscuchar(key, valorPorDefecto, valor => {
            asignar(valor);
            if (!primeraVezYaLlegó) {
                primeraVezYaLlegó = true;
                resolve();
            }
        });
    });
}

async function iniciarApp(){

    // Pantalla de carga mientras llegan los datos de Firebase
    document.getElementById("contenido").innerHTML = `
        <div style="
            display:flex; align-items:center; justify-content:center;
            height:100vh; font-size:15px; font-weight:700;
            letter-spacing:1px; color:#9ED1F7; text-transform:uppercase;
        ">
            Cargando datos…
        </div>
    `;

    await Promise.all([
        esperarPrimeraCarga("ordenes",           [],   v => ordenes           = v),
        esperarPrimeraCarga("ultimoNumeroOrden", 1,    v => ultimoNumeroOrden = v),
        esperarPrimeraCarga("caja",              [],   v => caja              = v),
        esperarPrimeraCarga("registros",         [],   v => registros         = v),
        esperarPrimeraCarga("stock",             [],   v => stock             = v),
        esperarPrimeraCarga("tecnicos",          [],   v => tecnicos          = v),
        esperarPrimeraCarga("facturacionExtra",  [],   v => facturacionExtra  = v),
        esperarPrimeraCarga("pagosTecnicos",     [],   v => pagosTecnicos     = v),
        esperarPrimeraCarga("cuentas",           null, v => cuentas           = v)
    ]);

    // Asegurar que exista la cuenta Admin (antes esto lo hacía getCuentas())
    if (!cuentas) cuentas = [];
    if (!cuentas.find(c => c.usuario === "Admin")) {
        cuentas.push({ id: "admin", usuario: "Admin", password: "Maxinic99", rol: "admin" });
        dbSet("cuentas", cuentas);
    }

    // ── Arranque normal, según qué sesión haya activa ──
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
}

iniciarApp();
