import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const A = "#c8691c", B = "#1f6b45";

const PREFERENCE = [
  ["Předtest 29. 11., mobil", 4, 0],
  ["Předtest 29. 11., počítač", 2, 2],
  ["Test 8. 12., mobil", 3, 0],
  ["Test 8. 12., počítač", 2, 0],
  ["Celkem", 11, 2],
];

const HODNOCENI = [
  ["Srozumitelnost", 3.5, 4.0],
  ["Důvěra", 3.0, 4.1],
  ["Cena a doprava", 3.8, 4.0],
  ["Bez zbytečných kroků", 3.8, 3.9],
  ["Vzhled", 4.0, 4.0],
];

const css = `
body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #1a1a1a; background: #fff; }
.chart { width: 1100px; padding: 28px 36px 24px; box-sizing: border-box; }
.legend { display: flex; gap: 28px; font-size: 20px; margin-bottom: 22px; }
.legend span::before { content: ""; display: inline-block; width: 18px; height: 18px; margin-right: 8px; vertical-align: -3px; border-radius: 3px; background: var(--c); }
.row { display: grid; grid-template-columns: 290px 1fr; align-items: center; margin: 10px 0; font-size: 20px; }
.row.total { margin-top: 22px; font-weight: bold; }
.bar { display: flex; height: 46px; }
.seg { display: flex; align-items: center; justify-content: center; color: #fff; font-weight: bold; font-size: 20px; }
.axis { display: grid; grid-template-columns: 290px 1fr; font-size: 16px; color: #555; margin-top: 6px; }
.ticks { display: flex; justify-content: space-between; border-top: 1px solid #999; padding-top: 4px; }
.groups { display: flex; align-items: flex-end; gap: 34px; height: 360px; border-bottom: 1px solid #999; padding: 0 10px; }
.group { flex: 1; display: flex; align-items: flex-end; justify-content: center; gap: 8px; height: 100%; }
.col { width: 64px; display: flex; flex-direction: column; justify-content: flex-start; align-items: center; color: #fff; font-weight: bold; font-size: 19px; padding-top: 8px; box-sizing: border-box; }
.names { display: flex; gap: 34px; padding: 8px 10px 0; font-size: 19px; text-align: center; }
.names div { flex: 1; }
`;

const legend = `<div class="legend"><span style="--c:${B}">Vzhled B</span><span style="--c:${A}">Vzhled A</span></div>`;

function preference() {
  const max = 13;
  const rows = PREFERENCE.map(([name, b, a], i) => `
    <div class="row${i === PREFERENCE.length - 1 ? " total" : ""}"><div>${name}</div><div class="bar">
      ${b ? `<div class="seg" style="width:${(b / max) * 100}%;background:${B}">B ${b}</div>` : ""}
      ${a ? `<div class="seg" style="width:${(a / max) * 100}%;background:${A}">A ${a}</div>` : ""}
    </div></div>`).join("");
  const ticks = Array.from({ length: 14 }, (_, i) => `<span>${i}</span>`).join("");
  return `<div class="chart">${legend}${rows}<div class="axis"><div>Počet voleb</div><div class="ticks">${ticks}</div></div></div>`;
}

function hodnoceni() {
  const h = (v) => `${(v / 5) * 100}%`;
  const fmt = (v) => v.toFixed(1).replace(".", ",");
  const groups = HODNOCENI.map(([, a, b]) => `
    <div class="group">
      <div class="col" style="height:${h(a)};background:${A}">${fmt(a)}</div>
      <div class="col" style="height:${h(b)};background:${B}">${fmt(b)}</div>
    </div>`).join("");
  const names = HODNOCENI.map(([name]) => `<div>${name}</div>`).join("");
  return `<div class="chart"><div class="legend"><span style="--c:${A}">Vzhled A</span><span style="--c:${B}">Vzhled B</span><span style="color:#555">Průměrná známka 1 až 5, předtest 29. 11.</span></div><div class="groups">${groups}</div><div class="names">${names}</div></div>`;
}

export async function renderCharts(outDir, shots) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1100, height: 600 }, deviceScaleFactor: 1 });
    for (const [name, body] of [["ab-preference", preference()], ["ab-hodnoceni", hodnoceni()]]) {
      await page.setContent(`<!doctype html><html lang="cs"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
      const file = path.join(outDir, `${name}.png`);
      await page.locator(".chart").screenshot({ path: file });
      const head = fs.readFileSync(file).subarray(16, 24);
      shots.set(name, { file, width: head.readUInt32BE(0), height: head.readUInt32BE(4) });
    }
  } finally {
    await browser.close();
  }
}
