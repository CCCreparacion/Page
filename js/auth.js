// =============================================
// AUTH.JS — Sistema de login, cuentas y registros
// =============================================

// ── CUENTAS ──────────────────────────────────
// Se guardan en localStorage como array de objetos:
// { id, usuario, password, rol }
// rol: "admin" | "usuario"
// La cuenta admin siempre existe y no se puede eliminar

function getCuentas() {
    let cuentas = JSON.parse(localStorage.getItem("cuentasCCC")) || [];
    // Siempre asegurar que exista la cuenta admin
    if (!cuentas.find(c => c.usuario === "Admin")) {
        cuentas.push({ id: "admin", usuario: "Admin", password: "Maxinic99", rol: "admin" });
        localStorage.setItem("cuentasCCC", JSON.stringify(cuentas));
    }
    return cuentas;
}

function guardarCuentas(cuentas) {
    localStorage.setItem("cuentasCCC", JSON.stringify(cuentas));
}

// ── SESIÓN ────────────────────────────────────
// Guardamos el usuario logueado en sessionStorage (se borra al cerrar pestaña)

function getSesion() {
    return JSON.parse(sessionStorage.getItem("sesionCCC")) || null;
}

function setSesion(cuenta) {
    sessionStorage.setItem("sesionCCC", JSON.stringify({ id: cuenta.id, usuario: cuenta.usuario, rol: cuenta.rol }));
}

function cerrarSesion() {
    sessionStorage.removeItem("sesionCCC");
    if(typeof mostrarBotonMenu === "function") mostrarBotonMenu(false);
    if(typeof cerrarSidebar === "function") cerrarSidebar();
    mostrarLogin();
}

function esAdmin() {
    const s = getSesion();
    return s && s.rol === "admin";
}

function usuarioActual() {
    return getSesion()?.usuario || "Desconocido";
}

// ── SESIÓN DE CLIENTE ─────────────────────────
// Los clientes no tienen una "cuenta" creada manualmente: su acceso se
// genera automáticamente a partir de sus órdenes (DNI = usuario,
// primer nombre = contraseña). Por eso su sesión se maneja aparte.

function getSesionCliente() {
    return JSON.parse(sessionStorage.getItem("sesionClienteCCC")) || null;
}

function setSesionCliente(dni, nombre) {
    sessionStorage.setItem("sesionClienteCCC", JSON.stringify({ dni, nombre }));
}

function cerrarSesionCliente() {
    sessionStorage.removeItem("sesionClienteCCC");
    if(typeof mostrarBotonMenu === "function") mostrarBotonMenu(false);
    document.getElementById("contenido").classList.remove("portal-cliente");
    mostrarLogin();
}

// ── REGISTROS DE ACTIVIDAD ────────────────────
// Cada registro: { fecha, usuario, seccion, accion, detalle }

function getRegistros() {
    return JSON.parse(localStorage.getItem("registrosCCC")) || [];
}

function guardarRegistro(seccion, accion, detalle) {
    const sesion = getSesion();
    if (!sesion) return;
    const registros = getRegistros();
    registros.push({
        fecha:   obtenerFechaArgentina(),
        usuario: sesion.usuario,
        seccion,
        accion,
        detalle: detalle || ""
    });
    // Máximo 2000 registros para no explotar el localStorage
    if (registros.length > 2000) registros.splice(0, registros.length - 2000);
    localStorage.setItem("registrosCCC", JSON.stringify(registros));
}

// ── PANTALLA DE LOGIN ─────────────────────────

function mostrarLogin() {
    // Ocultar sidebar y mostrar solo el login
    document.querySelector(".sidebar").style.display = "none";

    document.getElementById("contenido").innerHTML = `
        <div style="
            min-height:100vh;
            display:flex;
            justify-content:center;
            align-items:center;
            background:#1F2A44;
        ">
            <div style="
                background:rgba(255,255,255,.07);
                border:1px solid rgba(255,255,255,.12);
                border-radius:20px;
                padding:48px 40px;
                width:380px;
                max-width:90vw;
                box-shadow:0 24px 64px rgba(0,0,0,.4);
            ">
                <!-- Logo -->
                <div style="
                    width:72px; height:72px;
                    background:#8B0000;
                    border-radius:12px;
                    display:flex; justify-content:center; align-items:center;
                    font-size:26px; font-weight:800; color:white;
                    margin:0 auto 24px;
                ">CCC</div>

                <h2 style="
                    text-align:center;
                    font-size:20px;
                    font-weight:800;
                    color:white;
                    margin-bottom:6px;
                    text-transform:uppercase;
                    letter-spacing:1px;
                ">CCC Reparaciones</h2>

                <p style="
                    text-align:center;
                    font-size:13px;
                    color:#9ED1F7;
                    margin-bottom:6px;
                    text-transform:uppercase;
                    font-weight:600;
                    letter-spacing:0.5px;
                ">Iniciar sesión</p>

                <p style="
                    text-align:center;
                    font-size:12px;
                    color:rgba(255,255,255,.45);
                    margin-bottom:28px;
                    line-height:1.5;
                    text-transform:none;
                ">¿Sos cliente? Ingresá tu DNI como usuario<br>y tu nombre como contraseña.</p>

                <div style="margin-bottom:16px;">
                    <label style="display:block; font-size:12px; font-weight:700; color:#aaa; text-transform:uppercase; margin-bottom:6px; letter-spacing:0.5px;">Usuario</label>
                    <input
                        type="text"
                        id="loginUsuario"
                        placeholder="Ingresá tu usuario"
                        onkeydown="if(event.key==='Enter') hacerLogin()"
                        style="
                            width:100%; padding:13px 14px;
                            background:rgba(255,255,255,.1);
                            border:1px solid rgba(255,255,255,.15);
                            border-radius:10px;
                            color:white;
                            font-family:'Inter',sans-serif;
                            font-size:14px;
                            outline:none;
                        "
                    >
                </div>

                <div style="margin-bottom:28px;">
                    <label style="display:block; font-size:12px; font-weight:700; color:#aaa; text-transform:uppercase; margin-bottom:6px; letter-spacing:0.5px;">Contraseña</label>
                    <input
                        type="password"
                        id="loginPassword"
                        placeholder="••••••••"
                        onkeydown="if(event.key==='Enter') hacerLogin()"
                        style="
                            width:100%; padding:13px 14px;
                            background:rgba(255,255,255,.1);
                            border:1px solid rgba(255,255,255,.15);
                            border-radius:10px;
                            color:white;
                            font-family:'Inter',sans-serif;
                            font-size:14px;
                            outline:none;
                        "
                    >
                </div>

                <div id="loginError" style="
                    display:none;
                    background:#F8D7DA;
                    color:#721C24;
                    border-radius:8px;
                    padding:10px 14px;
                    font-size:13px;
                    font-weight:700;
                    text-align:center;
                    margin-bottom:16px;
                    text-transform:uppercase;
                "></div>

                <button
                    onclick="hacerLogin()"
                    style="
                        width:100%; padding:14px;
                        background:#9ED1F7;
                        border:none; border-radius:10px;
                        font-family:'Inter',sans-serif;
                        font-size:14px; font-weight:800;
                        text-transform:uppercase;
                        cursor:pointer;
                        transition:.2s;
                        color:#1F2A44;
                        letter-spacing:0.5px;
                    "
                    onmouseover="this.style.transform='translateY(-2px)'"
                    onmouseout="this.style.transform=''"
                >
                    INGRESAR
                </button>
            </div>
        </div>
    `;

    // Foco automático en usuario
    setTimeout(() => document.getElementById("loginUsuario")?.focus(), 50);
}

function hacerLogin() {
    const usuario  = document.getElementById("loginUsuario").value.trim();
    const password = document.getElementById("loginPassword").value;
    const errorDiv = document.getElementById("loginError");

    if (!usuario || !password) {
        errorDiv.textContent = "COMPLETÁ USUARIO Y CONTRASEÑA";
        errorDiv.style.display = "block";
        return;
    }

    // ── 1) ¿Es una cuenta de administración/empleado? ──
    const cuentas = getCuentas();
    const cuenta  = cuentas.find(c => c.usuario === usuario && c.password === password);

    if (cuenta) {
        setSesion(cuenta);
        guardarRegistro("SISTEMA", "LOGIN", `Inicio de sesión`);

        document.getElementById("contenido").classList.remove("portal-cliente");
        document.querySelector(".sidebar").style.display = "flex";
        if(typeof mostrarBotonMenu === "function") mostrarBotonMenu(true);

        // Si es admin, mostrar botones de Cuentas y Registros
        actualizarSidebar();

        mostrarInicio();
        return;
    }

    // ── 2) ¿Es un cliente? Su acceso es automático: ──
    //     usuario = DNI (tal como figura en la orden)
    //     contraseña = su primer nombre (como figura en la orden)
    const dni    = usuario.replace(/\./g, "");
    const nombre = password.trim().toLowerCase();

    const ordenesCliente = (typeof ordenes !== "undefined" ? ordenes : []).filter(
        o => String(o.cliente.documento).replace(/\./g, "") === dni
    );

    if (ordenesCliente.length > 0) {
        const primerNombreGuardado = ordenesCliente[0].cliente.nombre.split(" ")[0].toLowerCase();

        if (nombre === primerNombreGuardado) {
            setSesionCliente(dni, ordenesCliente[0].cliente.nombre);

            document.querySelector(".sidebar").style.display = "none";
            if(typeof mostrarBotonMenu === "function") mostrarBotonMenu(false);

            mostrarPortalCliente();
            return;
        }
    }

    // ── Ninguna de las dos coincide ──
    errorDiv.textContent = "USUARIO O CONTRASEÑA INCORRECTOS";
    errorDiv.style.display = "block";
    document.getElementById("loginPassword").value = "";
}

// ── ACTUALIZAR SIDEBAR SEGÚN ROL ──────────────

function actualizarSidebar() {
    const sidebar    = document.querySelector(".sidebar");
    const esAdminNow = esAdmin();

    // Eliminar botones dinámicos previos
    sidebar.querySelectorAll(".btn-dinamico").forEach(b => b.remove());

    // Botón cerrar sesión — siempre visible
    const btnCerrar = document.createElement("button");
    btnCerrar.className  = "btn-dinamico";
    btnCerrar.textContent = "Cerrar Sesión";
    btnCerrar.onclick    = cerrarSesion;
    btnCerrar.style.cssText = "margin-top:auto; color:#F8D7DA; font-weight:700;";

    // Etiqueta de usuario
    const lblUsuario = document.createElement("div");
    lblUsuario.className = "btn-dinamico";
    lblUsuario.style.cssText = "font-size:11px; color:#9ED1F7; font-weight:700; text-transform:uppercase; padding:8px 12px; margin-top:auto; letter-spacing:0.5px;";
    lblUsuario.textContent = "👤 " + usuarioActual();

    if (esAdminNow) {
        const btnCuentas = document.createElement("button");
        btnCuentas.className  = "btn-dinamico";
        btnCuentas.textContent = "Cuentas";
        btnCuentas.onclick    = mostrarCuentas;
        sidebar.appendChild(btnCuentas);

        const btnRegistros = document.createElement("button");
        btnRegistros.className  = "btn-dinamico";
        btnRegistros.textContent = "Registros";
        btnRegistros.onclick    = mostrarRegistros;
        sidebar.appendChild(btnRegistros);
    }

    sidebar.appendChild(lblUsuario);
    sidebar.appendChild(btnCerrar);
}

// ── VERIFICACIÓN DE ACCESO ────────────────────
// Llamar al inicio de cada función mostrar*

function verificarAcceso() {
    if (!getSesion()) {
        mostrarLogin();
        return false;
    }
    return true;
}

// ── SECCIÓN CUENTAS (solo admin) ──────────────

function mostrarCuentas() {
    if (!verificarAcceso()) return;
    if (!esAdmin()) { alert("ACCESO DENEGADO"); return; }

    // Marcar botón activo (índice -1 porque es dinámico, usamos clase manual)
    document.querySelectorAll(".sidebar button").forEach(b => b.classList.remove("activo"));
    document.querySelectorAll(".btn-dinamico").forEach(b => {
        if (b.textContent === "Cuentas") b.classList.add("activo");
    });

    guardarRegistro("CUENTAS", "VER", "Accedió a la sección Cuentas");

    const cuentas = getCuentas().filter(c => c.usuario !== "Admin");

    let filas = "";
    if (cuentas.length === 0) {
        filas = `<tr><td colspan="3" style="text-align:center; color:#888;">NO HAY CUENTAS CREADAS</td></tr>`;
    } else {
        cuentas.forEach(c => {
            filas += `
                <tr>
                    <td style="font-weight:700;">${c.usuario}</td>
                    <td>
                        <span style="
                            background:#CCE5FF; color:#004085;
                            border-radius:20px; padding:3px 12px;
                            font-size:12px; font-weight:800; text-transform:uppercase;
                        ">${c.rol}</span>
                    </td>
                    <td style="text-align:center;">
                        <button
                            onclick="cambiarPasswordCuenta('${c.id}')"
                            style="background:#CCE5FF; color:#004085; border:none; border-radius:6px; padding:5px 12px; font-weight:800; cursor:pointer; margin-right:6px;"
                        >CAMBIAR PASS</button>
                        <button
                            onclick="eliminarCuenta('${c.id}')"
                            style="background:#F8D7DA; color:#721C24; border:none; border-radius:6px; padding:5px 12px; font-weight:800; cursor:pointer;"
                        >ELIMINAR</button>
                    </td>
                </tr>
            `;
        });
    }

    document.getElementById("contenido").innerHTML = `

        <h1>CUENTAS</h1>

        <h2>CREAR NUEVA CUENTA</h2>

        <div class="formulario" style="max-width:600px;">
            <div class="fila">
                <div class="campo">
                    <label>USUARIO *</label>
                    <input type="text" id="nuevoCuentaUsuario" placeholder="Ej: Empleado1">
                </div>
                <div class="campo">
                    <label>CONTRASEÑA *</label>
                    <input type="password" id="nuevoCuentaPass" placeholder="Contraseña">
                </div>
            </div>
            <div class="fila">
                <div class="campo">
                    <label>REPETIR CONTRASEÑA *</label>
                    <input type="password" id="nuevoCuentaPass2" placeholder="Repetir contraseña">
                </div>
                <div class="campo"><!-- espacio --></div>
            </div>
            <button class="guardar-btn" onclick="crearCuenta()">
                CREAR CUENTA
            </button>
        </div>

        <br>

        <h2>CUENTAS EXISTENTES</h2>

        <div style="
            background:rgba(158,209,247,.08);
            border:1px solid rgba(158,209,247,.2);
            border-radius:10px; padding:12px 16px;
            margin-bottom:20px; max-width:700px;
            font-size:13px; color:#9ED1F7; font-weight:600;
        ">
            👑 La cuenta <strong>Admin</strong> es fija y no puede ser eliminada.
            Las cuentas creadas aquí tienen acceso a todas las secciones excepto Cuentas y Registros.
        </div>

        <table style="max-width:700px;">
            <thead>
                <tr>
                    <th>USUARIO</th>
                    <th>ROL</th>
                    <th style="text-align:center;">ACCIONES</th>
                </tr>
            </thead>
            <tbody>
                ${filas}
            </tbody>
        </table>

    `;
}


function crearCuenta() {
    if (!esAdmin()) { alert("ACCESO DENEGADO"); return; }

    const usuario = document.getElementById("nuevoCuentaUsuario").value.trim();
    const pass1   = document.getElementById("nuevoCuentaPass").value;
    const pass2   = document.getElementById("nuevoCuentaPass2").value;

    if (!usuario || !pass1 || !pass2) {
        alert("COMPLETÁ TODOS LOS CAMPOS."); return;
    }
    if (pass1 !== pass2) {
        alert("LAS CONTRASEÑAS NO COINCIDEN."); return;
    }
    if (pass1.length < 4) {
        alert("LA CONTRASEÑA DEBE TENER AL MENOS 4 CARACTERES."); return;
    }

    const cuentas = getCuentas();
    if (cuentas.find(c => c.usuario.toLowerCase() === usuario.toLowerCase())) {
        alert("YA EXISTE UNA CUENTA CON ESE NOMBRE DE USUARIO."); return;
    }

    cuentas.push({
        id:       "usr_" + Date.now(),
        usuario,
        password: pass1,
        rol:      "usuario"
    });

    guardarCuentas(cuentas);
    guardarRegistro("CUENTAS", "CREAR", `Creó la cuenta: ${usuario}`);
    alert(`CUENTA "${usuario}" CREADA EXITOSAMENTE.`);
    mostrarCuentas();
}


function eliminarCuenta(id) {
    if (!esAdmin()) { alert("ACCESO DENEGADO"); return; }

    const cuentas = getCuentas();
    const cuenta  = cuentas.find(c => c.id === id);
    if (!cuenta) return;
    if (cuenta.rol === "admin") { alert("NO SE PUEDE ELIMINAR LA CUENTA ADMIN."); return; }

    if (!confirm(`¿SEGURO QUE QUERÉS ELIMINAR LA CUENTA "${cuenta.usuario}"?`)) return;

    guardarCuentas(cuentas.filter(c => c.id !== id));
    guardarRegistro("CUENTAS", "ELIMINAR", `Eliminó la cuenta: ${cuenta.usuario}`);
    mostrarCuentas();
}


function cambiarPasswordCuenta(id) {
    if (!esAdmin()) { alert("ACCESO DENEGADO"); return; }

    const cuentas = getCuentas();
    const cuenta  = cuentas.find(c => c.id === id);
    if (!cuenta) return;

    const nueva = prompt(`NUEVA CONTRASEÑA PARA "${cuenta.usuario}":`);
    if (!nueva || nueva.trim().length < 4) {
        alert("LA CONTRASEÑA DEBE TENER AL MENOS 4 CARACTERES."); return;
    }

    cuenta.password = nueva.trim();
    guardarCuentas(cuentas);
    guardarRegistro("CUENTAS", "CAMBIAR PASS", `Cambió contraseña de: ${cuenta.usuario}`);
    alert("CONTRASEÑA ACTUALIZADA.");
    mostrarCuentas();
}


// ── SECCIÓN REGISTROS (solo admin) ───────────

function mostrarRegistros() {
    if (!verificarAcceso()) return;
    if (!esAdmin()) { alert("ACCESO DENEGADO"); return; }

    document.querySelectorAll(".sidebar button").forEach(b => b.classList.remove("activo"));
    document.querySelectorAll(".btn-dinamico").forEach(b => {
        if (b.textContent === "Registros") b.classList.add("activo");
    });

    guardarRegistro("REGISTROS", "VER", "Accedió a la sección Registros");

    renderRegistros();
}


function renderRegistros() {
    const todos      = getRegistros().slice().reverse(); // más reciente primero
    const usuarios   = [...new Set(todos.map(r => r.usuario))];
    const secciones  = [...new Set(todos.map(r => r.seccion))];

    const filtroUsuario  = document.getElementById("filtroRegUsuario")?.value  || "";
    const filtroSeccion  = document.getElementById("filtroRegSeccion")?.value  || "";
    const filtroBusqueda = document.getElementById("filtroRegBusqueda")?.value?.toLowerCase() || "";

    let filtrados = todos;
    if (filtroUsuario)  filtrados = filtrados.filter(r => r.usuario === filtroUsuario);
    if (filtroSeccion)  filtrados = filtrados.filter(r => r.seccion === filtroSeccion);
    if (filtroBusqueda) filtrados = filtrados.filter(r =>
        r.accion.toLowerCase().includes(filtroBusqueda) ||
        r.detalle.toLowerCase().includes(filtroBusqueda) ||
        r.usuario.toLowerCase().includes(filtroBusqueda)
    );

    let filas = "";
    if (filtrados.length === 0) {
        filas = `<tr><td colspan="5" style="text-align:center; color:#888;">SIN REGISTROS</td></tr>`;
    } else {
        filtrados.slice(0, 500).forEach(r => {
            filas += `
                <tr>
                    <td style="font-size:12px; color:#aaa;">${r.fecha}</td>
                    <td style="font-weight:700; color:#9ED1F7;">${r.usuario}</td>
                    <td>
                        <span style="
                            background:rgba(158,209,247,.15);
                            color:#9ED1F7;
                            border-radius:20px; padding:2px 10px;
                            font-size:11px; font-weight:800; text-transform:uppercase;
                        ">${r.seccion}</span>
                    </td>
                    <td style="font-weight:700;">${r.accion}</td>
                    <td style="font-size:13px; color:#ccc;">${r.detalle}</td>
                </tr>
            `;
        });
    }

    const optsUsuario = ["", ...usuarios].map(u =>
        `<option value="${u}" ${u === filtroUsuario ? "selected" : ""}>${u || "TODOS LOS USUARIOS"}</option>`
    ).join("");

    const optsSeccion = ["", ...secciones].map(s =>
        `<option value="${s}" ${s === filtroSeccion ? "selected" : ""}>${s || "TODAS LAS SECCIONES"}</option>`
    ).join("");

    document.getElementById("contenido").innerHTML = `

        <h1>REGISTROS DE ACTIVIDAD</h1>

        <div style="
            display:grid;
            grid-template-columns:1fr 1fr 2fr;
            gap:12px;
            max-width:900px;
            margin-bottom:20px;
        ">
            <div class="campo">
                <label>USUARIO</label>
                <select id="filtroRegUsuario" onchange="renderRegistros()" style="color:black; padding:10px; border:none; border-radius:8px; font-size:13px; font-weight:700;">
                    ${optsUsuario}
                </select>
            </div>
            <div class="campo">
                <label>SECCIÓN</label>
                <select id="filtroRegSeccion" onchange="renderRegistros()" style="color:black; padding:10px; border:none; border-radius:8px; font-size:13px; font-weight:700;">
                    ${optsSeccion}
                </select>
            </div>
            <div class="campo">
                <label>BUSCAR</label>
                <input
                    type="text"
                    id="filtroRegBusqueda"
                    placeholder="BUSCAR EN ACCIÓN O DETALLE..."
                    oninput="renderRegistros()"
                    style="text-transform:uppercase;"
                    value="${filtroBusqueda.toUpperCase()}"
                >
            </div>
        </div>

        <div style="
            font-size:12px; color:#9ED1F7; font-weight:700;
            margin-bottom:12px; text-transform:uppercase;
        ">
            ${filtrados.length > 500 ? "Mostrando los últimos 500 registros" : `${filtrados.length} registro${filtrados.length !== 1 ? "s" : ""}`}
        </div>

        <table>
            <thead>
                <tr>
                    <th>FECHA Y HORA</th>
                    <th>USUARIO</th>
                    <th>SECCIÓN</th>
                    <th>ACCIÓN</th>
                    <th>DETALLE</th>
                </tr>
            </thead>
            <tbody>
                ${filas}
            </tbody>
        </table>

    `;
}