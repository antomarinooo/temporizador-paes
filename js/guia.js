// ================================================================
//  guia.js — Indicaciones para llenar la hoja de respuestas
// ================================================================
function ovalSVG(kind) {
    // kind: ok (relleno completo) | x (cruz) | check (visto)
    const base = `<rect x="3" y="3" width="64" height="30" rx="15" fill="${kind === "ok" ? "#0E5A63" : "#fff"}" stroke="${kind === "ok" ? "#0E5A63" : "#9C8998"}" stroke-width="2.5"/>`;
    if (kind === "x")
        return `<svg viewBox="0 0 70 36" aria-hidden="true">${base}<path d="M25 10L45 26M45 10L25 26" stroke="#6E5069" stroke-width="3.5" stroke-linecap="round"/></svg>`;
    if (kind === "check")
        return `<svg viewBox="0 0 70 36" aria-hidden="true">${base}<path d="M23 19L31 26L48 9" fill="none" stroke="#6E5069" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return `<svg viewBox="0 0 70 36" aria-hidden="true">${base}</svg>`;
}

function rutSVG() {
    // Ejemplo 12.345.678-K en la casilla de identificación (10 columnas)
    const chars = ["1", "2", "3", "4", "5", "6", "7", "8", "-", "K"];
    const filled = [1, 2, 3, 4, 5, 6, 7, 8, null, 0]; // fila pintada por columna
    const px = 27.2, x0 = 24, yBox = 4, bh = 26, yb = 38, py = 15.6;
    const colX = (i) => x0 + i * px;
    const f = "Instrument Sans,system-ui,sans-serif";
    let out = `<svg class="sg-svg" viewBox="0 0 300 196" role="img" aria-label="Ejemplo de cómo se rellena el RUT 12.345.678-K en la hoja de respuestas">`;
    out += `<rect x="${colX(8) - 1}" y="0" width="${px - 1}" height="194" rx="9" fill="#FFEBCB"/>`;
    out += `<rect x="${colX(9) - 1}" y="0" width="${px - 1}" height="194" rx="9" fill="#FFDDE2"/>`;
    for (let d = 0; d < 10; d++)
        out += `<text x="11" y="${yb + d * py + 9.5}" text-anchor="middle" font-size="9" fill="#9C8998" font-family="${f}">${d}</text>`;
    for (let i = 0; i < 10; i++) {
        const cx = colX(i) + (px - 3) / 2;
        out += `<rect x="${colX(i)}" y="${yBox}" width="${px - 3}" height="${bh}" rx="3" fill="#fff" stroke="#3B0F35" stroke-width="1.5"/>`;
        out += `<text x="${cx}" y="${yBox + 19}" text-anchor="middle" font-size="18" font-weight="700" fill="#3B0F35" font-family="${f}">${chars[i]}</text>`;
        if (i === 8) continue; // el guión no tiene círculos que pintar
        for (let d = 0; d < 10; d++) {
            const on = filled[i] === d;
            out += `<rect x="${colX(i) + 2}" y="${yb + d * py}" width="${px - 7}" height="12" rx="6" fill="${on ? "#3B0F35" : "#fff"}" stroke="${on ? "#3B0F35" : "#CFC4CC"}" stroke-width="1"/>`;
        }
    }
    return out + `</svg>`;
}

function stripHTML() {
    const c = ["1", "2", "3", "4", "5", "6", "7", "8", "-", "K"];
    return `<div class="sg-strip" role="img" aria-label="RUT 12.345.678-K escrito en las casillas">${c
        .map((ch, i) => `<span class="sg-c${i === 8 ? " g" : i === 9 ? " k" : ""}">${ch}</span>`)
        .join("")}</div>`;
}

function guideHTML(compact) {
    return `
<div class="sg-head"><div class="sg-title">Hoja de respuestas</div><div class="sg-sub">Así se escribe el RUT: 12.345.678-K</div></div>
${compact ? stripHTML() : rutSVG()}
<div class="sg-tiles">
<div class="sg-tile n"><span class="sg-box">8</span><span class="sg-pill on">8</span><span>Pinta su círculo</span></div>
<div class="sg-tile g"><span class="sg-box">-</span><span class="sg-pill off"></span><span>No se pinta</span></div>
<div class="sg-tile k"><span class="sg-box">K</span><span class="sg-pill on">0</span><span>Pinta el 0</span></div>
</div>
<div class="sg-label">Pinta con lápiz mina</div>
<div class="sg-tiles">
<div class="sg-tile ok"><span class="sg-pill">${ovalSVG("ok")}</span><span><b>Sí:</b> relleno</span></div>
<div class="sg-tile no"><span class="sg-pill">${ovalSVG("x")}</span><span><b>No:</b> cruz</span></div>
<div class="sg-tile no"><span class="sg-pill">${ovalSVG("check")}</span><span><b>No:</b> check</span></div>
</div>
<ul class="sg-notes">
<li>¿Falta <b>lápiz mina, sacapuntas o goma</b>? Pídanlos a las encargadas.</li>
<li><b>Rellenen bien la ficha</b> para que les lleguen correctamente los resultados.</li>
<li class="mail">Los resultados llegan <b>antes de la PAES oficial</b>. Estén atentos y <b>revisen sus correos</b>.</li>
</ul>`;
}
document
    .querySelectorAll(".sheet-guide")
    .forEach(
        (el) => (el.innerHTML = guideHTML(el.hasAttribute("data-compact"))),
    );
