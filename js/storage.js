let ordenes =
    JSON.parse(
        localStorage.getItem("ordenesCCC")
    ) || [];

let ultimoNumeroOrden =
    Number(
        localStorage.getItem("ultimoNumeroOrdenCCC")
    ) || 1;

// =============================================
// CAJA: acumula movimientos de facturación
// Cada movimiento: { fecha, tipo, descripcion, monto, metodoPago }
// tipo: "INGRESO" | "EGRESO"
// =============================================
let caja = JSON.parse(localStorage.getItem("cajaCCC")) || [];

function guardarCaja(){
    localStorage.setItem("cajaCCC", JSON.stringify(caja));
}

function registrarMovimientoCaja(movimiento){
    // movimiento = { fecha, tipo, descripcion, monto, metodoPago }
    caja.push(movimiento);
    guardarCaja();
}

function generarNumeroOrden(){

    return String(
        ultimoNumeroOrden
    ).padStart(5,"0");
}

function guardarDatos(){

    localStorage.setItem(
        "ordenesCCC",
        JSON.stringify(ordenes)
    );

    localStorage.setItem(
        "ultimoNumeroOrdenCCC",
        ultimoNumeroOrden
    );
}