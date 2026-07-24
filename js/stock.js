// =============================================
// STOCK
// Cada producto tiene: id, descripcion, costo,
// precioEfectivo, precioDebito (efectivo +10%),
// cantidad (stock disponible)
// =============================================

let stock = JSON.parse(localStorage.getItem("stockCCC")) || [];

function guardarStock(){
    localStorage.setItem("stockCCC", JSON.stringify(stock));
}

function mostrarStock(){
    if (!verificarAcceso()) return;
    guardarRegistro("STOCK", "VER", "Accedió a Stock");
    activarBoton(4);
    renderStock();
}

function renderStock(){

    // Buscador actual (si existe)
    const busquedaActual = document.getElementById("buscadorStock")?.value || "";

    let productosMostrados = stock;
    if(busquedaActual.trim() !== ""){
        const txt = busquedaActual.trim().toLowerCase();
        productosMostrados = stock.filter(p =>
            p.descripcion.toLowerCase().includes(txt) ||
            p.id.toLowerCase().includes(txt)
        );
    }

    let filas = "";

    if(productosMostrados.length === 0){
        filas = `
            <tr>
                <td colspan="7" style="text-align:center;color:#888;">
                    NO HAY PRODUCTOS
                </td>
            </tr>
        `;
    } else {
        productosMostrados.forEach(producto => {
            const cantidad = producto.cantidad ?? 0;
            const alertaStyle = cantidad <= 2 ? "color:#C0392B; font-weight:800;" : "";
            filas += `
                <tr>
                    <td>${producto.id}</td>
                    <td>${producto.descripcion}</td>
                    <td>$${fm(producto.costo)}</td>
                    <td>$${fm(producto.precioEfectivo)}</td>
                    <td>$${fm(producto.precioDebito)}</td>
                    <td style="text-align:center; ${alertaStyle}">
                        <div style="display:flex; align-items:center; justify-content:center; gap:6px;">
                            <button onclick="ajustarCantidad('${producto.id}', -1)" style="background:#F8D7DA; color:#721C24; border:none; border-radius:4px; width:24px; height:24px; font-weight:800; cursor:pointer; font-size:14px;">-</button>
                            <span style="min-width:24px; text-align:center;">${cantidad}</span>
                            <button onclick="ajustarCantidad('${producto.id}', 1)" style="background:#D4EDDA; color:#155724; border:none; border-radius:4px; width:24px; height:24px; font-weight:800; cursor:pointer; font-size:14px;">+</button>
                        </div>
                    </td>
                    <td style="text-align:center;">
                        <button
                            onclick="eliminarProducto('${producto.id}')"
                            style="background:#F8D7DA; color:#721C24; border:none; border-radius:6px; padding:5px 12px; font-weight:800; cursor:pointer;"
                        >X</button>
                    </td>
                </tr>
            `;
        });
    }

    document.getElementById("contenido").innerHTML = `

        <h1>STOCK</h1>

        <h2>AGREGAR PRODUCTO</h2>

        <div class="formulario">

            <div class="fila">
                <div class="campo">
                    <label>ID DEL PRODUCTO *</label>
                    <input type="text" id="stockId" placeholder="Ej: SAM-A15, REP-001..." style="text-transform:uppercase;">
                </div>
                <div class="campo">
                    <label>DESCRIPCIÓN *</label>
                    <input type="text" id="stockDesc" placeholder="Ej: Pantalla Samsung A15...">
                </div>
            </div>

            <div class="fila">
                <div class="campo">
                    <label>COSTO *</label>
                    <input type="text" id="stockCosto" placeholder="0" oninput="fmInput(this);calcularPrecios()">
                </div>
                <div class="campo">
                    <label>PRECIO FINAL EFECTIVO *</label>
                    <input type="text" id="stockEfectivo" placeholder="0" oninput="fmInput(this);calcularDebito()">
                </div>
            </div>

            <div class="fila">
                <div class="campo">
                    <label>PRECIO FINAL DÉBITO (efectivo +10%)</label>
                    <input type="number" id="stockDebito" min="0" placeholder="Se calcula automáticamente" readonly style="background:#e9ecef; cursor:not-allowed;">
                </div>
                <div class="campo">
                    <label>CANTIDAD INICIAL EN STOCK</label>
                    <input type="number" id="stockCantidad" min="0" placeholder="0" value="0">
                </div>
            </div>

            <button class="guardar-btn" onclick="agregarProducto()" style="margin-top:5px;">
                AGREGAR PRODUCTO
            </button>

        </div>

        <br>

        <h2>PRODUCTOS EN STOCK</h2>

        <!-- BUSCADOR -->
        <div class="campo" style="max-width:400px; margin-bottom:20px;">
            <input
                type="text"
                id="buscadorStock"
                placeholder="BUSCAR POR ID O DESCRIPCIÓN..."
                oninput="filtrarStock()"
                style="text-transform:uppercase;"
                value="${busquedaActual}"
            >
        </div>

        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>DESCRIPCIÓN</th>
                    <th>COSTO</th>
                    <th>PRECIO EFECTIVO</th>
                    <th>PRECIO DÉBITO</th>
                    <th>CANTIDAD</th>
                    <th>ELIMINAR</th>
                </tr>
            </thead>
            <tbody>
                ${filas}
            </tbody>
        </table>

    `;

    // Restaurar el foco en el buscador si había texto
    if(busquedaActual !== ""){
        const inp = document.getElementById("buscadorStock");
        if(inp){ inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
}


function filtrarStock(){
    // Re-render con el valor actual del buscador
    const txt = document.getElementById("buscadorStock").value.trim().toLowerCase();
    const tbody = document.querySelector("#contenido table tbody");
    if(!tbody) return;

    let filas = "";
    const filtrados = stock.filter(p =>
        p.descripcion.toLowerCase().includes(txt) ||
        p.id.toLowerCase().includes(txt)
    );

    if(filtrados.length === 0){
        filas = `<tr><td colspan="7" style="text-align:center;color:#888;">NO HAY PRODUCTOS</td></tr>`;
    } else {
        filtrados.forEach(producto => {
            const cantidad = producto.cantidad ?? 0;
            const alertaStyle = cantidad <= 2 ? "color:#C0392B; font-weight:800;" : "";
            filas += `
                <tr>
                    <td>${producto.id}</td>
                    <td>${producto.descripcion}</td>
                    <td>$${fm(producto.costo)}</td>
                    <td>$${fm(producto.precioEfectivo)}</td>
                    <td>$${fm(producto.precioDebito)}</td>
                    <td style="text-align:center; ${alertaStyle}">
                        <div style="display:flex; align-items:center; justify-content:center; gap:6px;">
                            <button onclick="ajustarCantidad('${producto.id}', -1)" style="background:#F8D7DA; color:#721C24; border:none; border-radius:4px; width:24px; height:24px; font-weight:800; cursor:pointer; font-size:14px;">-</button>
                            <span style="min-width:24px; text-align:center;">${cantidad}</span>
                            <button onclick="ajustarCantidad('${producto.id}', 1)" style="background:#D4EDDA; color:#155724; border:none; border-radius:4px; width:24px; height:24px; font-weight:800; cursor:pointer; font-size:14px;">+</button>
                        </div>
                    </td>
                    <td style="text-align:center;">
                        <button onclick="eliminarProducto('${producto.id}')" style="background:#F8D7DA; color:#721C24; border:none; border-radius:6px; padding:5px 12px; font-weight:800; cursor:pointer;">X</button>
                    </td>
                </tr>
            `;
        });
    }
    tbody.innerHTML = filas;
}


function ajustarCantidad(idProducto, delta){
    const producto = stock.find(p => p.id === idProducto);
    if(!producto) return;
    const nueva = (producto.cantidad ?? 0) + delta;
    if(nueva < 0) return;
    producto.cantidad = nueva;
    guardarStock();
    filtrarStock(); // re-render solo el tbody sin perder el buscador
}


function calcularDebito(){
    const efectivo = leerNumero("stockEfectivo");
    if(efectivo > 0){
        const debitoVal = Math.round(efectivo * 1.10);
    document.getElementById("stockDebito").value = fm(debitoVal);
    document.getElementById("stockDebito").dataset.valor = debitoVal;
    } else {
        document.getElementById("stockDebito").value = "";
    document.getElementById("stockDebito").dataset.valor = "";
    }
}

function calcularPrecios(){
    // Por ahora no hace nada automático desde el costo
}


function agregarProducto(){

    const idProducto     = document.getElementById("stockId").value.trim().toUpperCase();
    const descripcion    = capitalizar(document.getElementById("stockDesc").value.trim());
    const costo          = leerNumero("stockCosto");
    const precioEfectivo = leerNumero("stockEfectivo");
    const precioDebito   = leerNumero("stockDebito");
    const cantidad       = Number(document.getElementById("stockCantidad").value) || 0;

    if(idProducto === "" || descripcion === "" || !costo || !precioEfectivo){
        alert("COMPLETÁ TODOS LOS CAMPOS OBLIGATORIOS.");
        return;
    }

    const existe = stock.find(p => p.id === idProducto);
    if(existe){
        alert("YA EXISTE UN PRODUCTO CON ESE ID.");
        return;
    }

    stock.push({ id: idProducto, descripcion, costo, precioEfectivo, precioDebito, cantidad });

    guardarStock();
    renderStock();
}


function eliminarProducto(idProducto){

    const confirmar = confirm("¿SEGURO QUE QUERÉS ELIMINAR ESTE PRODUCTO?");
    if(!confirmar) return;

    stock = stock.filter(p => p.id !== idProducto);

    guardarStock();
    renderStock();
}