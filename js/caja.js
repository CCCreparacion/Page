function mostrarCaja(){
    if (!verificarAcceso()) return;
    guardarRegistro("CAJA", "VER", "Accedió a Caja");
    activarBoton(6);
    renderCaja();
}


// ─────────────────────────────────────────────
// HELPER: desglosa un array de movimientos en
// efectivo, MP, egresos efectivo, egresos MP
// ─────────────────────────────────────────────
function desglosarMovimientos(movs){

    const esEfectivo = m => (m.metodoPago || "").toUpperCase() === "EFECTIVO";
    const esMP       = m => !esEfectivo(m); // todo lo que no es efectivo va a MP

    const ingEfectivo = movs.filter(m => m.monto > 0 && esEfectivo(m)).reduce((a, m) => a + m.monto, 0);
    const ingMP       = movs.filter(m => m.monto > 0 && esMP(m)).reduce((a, m) => a + m.monto, 0);

    const egEfectivo  = movs.filter(m => m.monto < 0 && esEfectivo(m)).reduce((a, m) => a + m.monto, 0);
    const egMP        = movs.filter(m => m.monto < 0 && esMP(m)).reduce((a, m) => a + m.monto, 0);

    const totalEfectivo = ingEfectivo + egEfectivo;
    const totalMP       = ingMP + egMP;
    const totalGeneral  = totalEfectivo + totalMP;

    return { ingEfectivo, ingMP, egEfectivo, egMP, totalEfectivo, totalMP, totalGeneral };
}


function renderCaja(){

    const hoy = obtenerFechaArgentina().split(",")[0].trim();

    const movHoy = caja.filter(m => m.fecha.split(",")[0].trim() === hoy);

    const d = desglosarMovimientos(movHoy);

    // ── Últimos 10 movimientos de hoy ──────────────────
    const ultimos10 = [...movHoy].reverse().slice(0, 10);

    let filasRecientes = "";
    if(ultimos10.length === 0){
        filasRecientes = `
            <tr>
                <td colspan="4" style="text-align:center; color:#888;">
                    SIN MOVIMIENTOS HOY
                </td>
            </tr>
        `;
    } else {
        ultimos10.forEach(m => {
            const color = m.monto > 0 ? "#155724" : m.monto < 0 ? "#721C24" : "#555";
            const bg    = m.monto > 0 ? "#D4EDDA"  : m.monto < 0 ? "#F8D7DA"  : "#E2E3E5";
            filasRecientes += `
                <tr>
                    <td>${m.fecha}</td>
                    <td>${m.descripcion}</td>
                    <td>${m.metodoPago || "-"}</td>
                    <td style="font-weight:800; color:${color}; background:${bg}; text-align:right;">
                        ${m.monto >= 0 ? "+" : ""}$${fm(m.monto)}
                    </td>
                </tr>
            `;
        });
    }

    // ── Facturación agrupada por día ───────────────────
    const porDia = {};
    caja.forEach(m => {
        const dia = m.fecha.split(",")[0].trim();
        if(!porDia[dia]) porDia[dia] = [];
        porDia[dia].push(m);
    });

    const diasOrdenados = Object.keys(porDia).sort((a, b) => {
        const parseFecha = f => { const [dd, mo, y] = f.split("/"); return new Date(`${y}-${mo}-${dd}`); };
        return parseFecha(b) - parseFecha(a);
    });

    // Colores del total general
    const colorTotalEf = d.totalEfectivo >= 0 ? "#155724" : "#721C24";
    const bgTotalEf    = d.totalEfectivo >= 0 ? "#D4EDDA"  : "#F8D7DA";
    const colorTotalMP = d.totalMP >= 0 ? "#004085" : "#721C24";
    const bgTotalMP    = d.totalMP >= 0 ? "#CCE5FF"  : "#F8D7DA";
    const colorTotal   = d.totalGeneral > 0 ? "#155724" : d.totalGeneral < 0 ? "#721C24" : "#555";
    const bgTotal      = d.totalGeneral > 0 ? "#D4EDDA"  : d.totalGeneral < 0 ? "#F8D7DA"  : "#E2E3E5";

    document.getElementById("contenido").innerHTML = `

        <h1>CAJA</h1>

        <!-- RESUMEN DEL DÍA — 2 columnas: EFECTIVO | MP -->
        <h2>HOY</h2>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:20px; max-width:900px;">

            <!-- EFECTIVO -->
            <div style="background:rgba(255,255,255,.06); border-radius:14px; padding:20px; border-top:4px solid #4CAF50;">
                <div style="font-size:13px; font-weight:800; color:#9ED1F7; text-transform:uppercase; margin-bottom:14px; letter-spacing:1px;">💵 EFECTIVO</div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                    <span style="font-size:12px; font-weight:700; color:#aaa;">INGRESOS</span>
                    <span style="font-weight:800; color:#4CAF50;">+$${fm(d.ingEfectivo)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:14px;">
                    <span style="font-size:12px; font-weight:700; color:#aaa;">EGRESOS</span>
                    <span style="font-weight:800; color:#F1948A;">$${fm(d.egEfectivo)}</span>
                </div>
                <div style="border-top:1px solid rgba(255,255,255,.15); padding-top:12px; display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:13px; font-weight:800; color:#aaa;">TOTAL</span>
                    <span style="font-size:24px; font-weight:800; color:${colorTotalEf}; background:${bgTotalEf}; padding:4px 14px; border-radius:8px;">
                        ${d.totalEfectivo >= 0 ? "+" : ""}$${fm(d.totalEfectivo)}
                    </span>
                </div>
            </div>

            <!-- MP -->
            <div style="background:rgba(255,255,255,.06); border-radius:14px; padding:20px; border-top:4px solid #2196F3;">
                <div style="font-size:13px; font-weight:800; color:#9ED1F7; text-transform:uppercase; margin-bottom:14px; letter-spacing:1px;">📱 MERCADO PAGO / OTROS</div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                    <span style="font-size:12px; font-weight:700; color:#aaa;">INGRESOS</span>
                    <span style="font-weight:800; color:#4CAF50;">+$${fm(d.ingMP)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:14px;">
                    <span style="font-size:12px; font-weight:700; color:#aaa;">EGRESOS</span>
                    <span style="font-weight:800; color:#F1948A;">$${fm(d.egMP)}</span>
                </div>
                <div style="border-top:1px solid rgba(255,255,255,.15); padding-top:12px; display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:13px; font-weight:800; color:#aaa;">TOTAL</span>
                    <span style="font-size:24px; font-weight:800; color:${colorTotalMP}; background:${bgTotalMP}; padding:4px 14px; border-radius:8px;">
                        ${d.totalMP >= 0 ? "+" : ""}$${fm(d.totalMP)}
                    </span>
                </div>
            </div>

        </div>

        <!-- TOTAL GENERAL DEL DÍA -->
        <div style="max-width:900px; background:${bgTotal}; color:${colorTotal}; border-radius:12px; padding:16px 24px; margin-bottom:32px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:14px; font-weight:800; text-transform:uppercase;">TOTAL GENERAL HOY</span>
            <span style="font-size:32px; font-weight:800;">${d.totalGeneral >= 0 ? "+" : ""}$${fm(d.totalGeneral)}</span>
        </div>

        <!-- ÚLTIMOS 10 MOVIMIENTOS DE HOY -->
        <h2>ÚLTIMOS MOVIMIENTOS DE HOY</h2>

        <table style="margin-bottom:30px;">
            <thead>
                <tr>
                    <th>HORA</th>
                    <th>DESCRIPCIÓN</th>
                    <th>MÉTODO</th>
                    <th style="text-align:right;">MONTO</th>
                </tr>
            </thead>
            <tbody>
                ${filasRecientes}
            </tbody>
        </table>

        <!-- HISTORIAL POR DÍA -->
        <h2>HISTORIAL POR DÍA</h2>

        <div class="campo" style="max-width:300px; margin-bottom:20px;">
            <input
                type="text"
                id="buscadorCajaDia"
                placeholder="FILTRAR POR DÍA (DD/MM/AAAA)..."
                oninput="filtrarCajaDia()"
                style="text-transform:uppercase;"
            >
        </div>

        <div id="tablaDias">
            ${renderTablaDias(diasOrdenados, porDia)}
        </div>

    `;
}


function renderTablaDias(diasOrdenados, porDia){

    if(diasOrdenados.length === 0){
        return `<p style="color:#888;">SIN MOVIMIENTOS REGISTRADOS</p>`;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>FECHA</th>
                    <th style="text-align:right;">ING. EFECTIVO</th>
                    <th style="text-align:right;">ING. MP/OTROS</th>
                    <th style="text-align:right;">EGRESOS EF.</th>
                    <th style="text-align:right;">EGRESOS MP</th>
                    <th style="text-align:right;">TOTAL DÍA</th>
                </tr>
            </thead>
            <tbody id="tbodyDias">
    `;

    diasOrdenados.forEach(dia => {
        const movs = porDia[dia];
        const d    = desglosarMovimientos(movs);

        const colorTotal = d.totalGeneral > 0 ? "#155724" : d.totalGeneral < 0 ? "#721C24" : "#555";
        const bgTotal    = d.totalGeneral > 0 ? "#D4EDDA"  : d.totalGeneral < 0 ? "#F8D7DA"  : "#E2E3E5";

        html += `
            <tr onclick="verDetalleDia('${dia}')" style="cursor:pointer;">
                <td style="font-weight:700;">${dia}</td>
                <td style="text-align:right; color:#155724; font-weight:700;">+$${fm(d.ingEfectivo)}</td>
                <td style="text-align:right; color:#004085; font-weight:700;">+$${fm(d.ingMP)}</td>
                <td style="text-align:right; color:#721C24; font-weight:700;">${d.egEfectivo === 0 ? "-" : "$" + d.egEfectivo}</td>
                <td style="text-align:right; color:#721C24; font-weight:700;">${d.egMP === 0 ? "-" : "$" + d.egMP}</td>
                <td style="text-align:right; font-weight:800; color:${colorTotal}; background:${bgTotal};">
                    ${d.totalGeneral >= 0 ? "+" : ""}$${fm(d.totalGeneral)}
                </td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    return html;
}


function filtrarCajaDia(){

    const txt = document.getElementById("buscadorCajaDia").value.trim().toLowerCase();

    const porDia = {};
    caja.forEach(m => {
        const dia = m.fecha.split(",")[0].trim();
        if(!porDia[dia]) porDia[dia] = [];
        porDia[dia].push(m);
    });

    let diasFiltrados = Object.keys(porDia).sort((a, b) => {
        const parseFecha = f => { const [d, mo, y] = f.split("/"); return new Date(`${y}-${mo}-${d}`); };
        return parseFecha(b) - parseFecha(a);
    });

    if(txt !== ""){
        diasFiltrados = diasFiltrados.filter(d => d.includes(txt));
    }

    document.getElementById("tablaDias").innerHTML = renderTablaDias(diasFiltrados, porDia);
}


function verDetalleDia(dia){

    const movsDia = caja.filter(m => m.fecha.split(",")[0].trim() === dia);
    const d = desglosarMovimientos(movsDia);

    const colorTotalEf = d.totalEfectivo >= 0 ? "#155724" : "#721C24";
    const bgTotalEf    = d.totalEfectivo >= 0 ? "#D4EDDA"  : "#F8D7DA";
    const colorTotalMP = d.totalMP >= 0 ? "#004085" : "#721C24";
    const bgTotalMP    = d.totalMP >= 0 ? "#CCE5FF"  : "#F8D7DA";
    const colorTotal   = d.totalGeneral > 0 ? "#155724" : d.totalGeneral < 0 ? "#721C24" : "#555";
    const bgTotal      = d.totalGeneral > 0 ? "#D4EDDA"  : d.totalGeneral < 0 ? "#F8D7DA"  : "#E2E3E5";

    let items = "";
    [...movsDia].reverse().forEach(m => {
        const color = m.monto > 0 ? "#155724" : m.monto < 0 ? "#721C24" : "#555";
        const bg    = m.monto > 0 ? "#D4EDDA"  : m.monto < 0 ? "#F8D7DA"  : "#E2E3E5";
        items += `
            <div style="
                background:white; color:black; border-radius:10px; padding:14px 18px;
                display:grid; grid-template-columns:1fr auto auto;
                gap:16px; align-items:center;
                border-left:5px solid ${color}; margin-bottom:10px;
            ">
                <div>
                    <div style="font-weight:700; font-size:14px;">${m.descripcion}</div>
                    <div style="font-size:12px; color:#888; margin-top:2px;">${m.fecha}</div>
                </div>
                <div style="background:#E2E3E5; color:#333; border-radius:20px; padding:4px 12px; font-size:12px; font-weight:700;">
                    ${m.metodoPago || "-"}
                </div>
                <div style="font-size:18px; font-weight:800; color:${color}; background:${bg}; padding:6px 14px; border-radius:8px; white-space:nowrap;">
                    ${m.monto >= 0 ? "+" : ""}$${fm(m.monto)}
                </div>
            </div>
        `;
    });

    document.getElementById("contenido").innerHTML = `

        <h1>MOVIMIENTOS DEL ${dia}</h1>

        <!-- RESUMEN: EFECTIVO | MP -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:20px; max-width:900px;">

            <div style="background:rgba(255,255,255,.06); border-radius:14px; padding:20px; border-top:4px solid #4CAF50;">
                <div style="font-size:13px; font-weight:800; color:#9ED1F7; text-transform:uppercase; margin-bottom:14px; letter-spacing:1px;">💵 EFECTIVO</div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                    <span style="font-size:12px; font-weight:700; color:#aaa;">INGRESOS</span>
                    <span style="font-weight:800; color:#4CAF50;">+$${fm(d.ingEfectivo)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:14px;">
                    <span style="font-size:12px; font-weight:700; color:#aaa;">EGRESOS</span>
                    <span style="font-weight:800; color:#F1948A;">$${fm(d.egEfectivo)}</span>
                </div>
                <div style="border-top:1px solid rgba(255,255,255,.15); padding-top:12px; display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:13px; font-weight:800; color:#aaa;">TOTAL</span>
                    <span style="font-size:24px; font-weight:800; color:${colorTotalEf}; background:${bgTotalEf}; padding:4px 14px; border-radius:8px;">
                        ${d.totalEfectivo >= 0 ? "+" : ""}$${fm(d.totalEfectivo)}
                    </span>
                </div>
            </div>

            <div style="background:rgba(255,255,255,.06); border-radius:14px; padding:20px; border-top:4px solid #2196F3;">
                <div style="font-size:13px; font-weight:800; color:#9ED1F7; text-transform:uppercase; margin-bottom:14px; letter-spacing:1px;">📱 MERCADO PAGO / OTROS</div>
                <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                    <span style="font-size:12px; font-weight:700; color:#aaa;">INGRESOS</span>
                    <span style="font-weight:800; color:#4CAF50;">+$${fm(d.ingMP)}</span>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:14px;">
                    <span style="font-size:12px; font-weight:700; color:#aaa;">EGRESOS</span>
                    <span style="font-weight:800; color:#F1948A;">$${fm(d.egMP)}</span>
                </div>
                <div style="border-top:1px solid rgba(255,255,255,.15); padding-top:12px; display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:13px; font-weight:800; color:#aaa;">TOTAL</span>
                    <span style="font-size:24px; font-weight:800; color:${colorTotalMP}; background:${bgTotalMP}; padding:4px 14px; border-radius:8px;">
                        ${d.totalMP >= 0 ? "+" : ""}$${fm(d.totalMP)}
                    </span>
                </div>
            </div>

        </div>

        <!-- TOTAL GENERAL -->
        <div style="max-width:900px; background:${bgTotal}; color:${colorTotal}; border-radius:12px; padding:16px 24px; margin-bottom:32px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:14px; font-weight:800; text-transform:uppercase;">TOTAL GENERAL</span>
            <span style="font-size:32px; font-weight:800;">${d.totalGeneral >= 0 ? "+" : ""}$${fm(d.totalGeneral)}</span>
        </div>

        <h2>DETALLE DE MOVIMIENTOS</h2>

        <div style="max-width:800px;">
            ${items || `<p style="color:#888;">SIN MOVIMIENTOS PARA ESTE DÍA</p>`}
        </div>

        <br>

        <button
            class="guardar-btn"
            style="background:#E2E3E5; color:#333;"
            onclick="mostrarCaja()"
        >
            VOLVER
        </button>

    `;
}