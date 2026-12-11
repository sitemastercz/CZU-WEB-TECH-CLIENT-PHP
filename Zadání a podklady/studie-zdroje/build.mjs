import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { marked } from "marked";
import { chromium } from "playwright";
import {
  AlignmentType, BorderStyle, Document, Footer, HeadingLevel, ImageRun, LevelFormat, Packer, PageNumber,
  Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType,
} from "docx";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SRC, "../..", "Úvodní studie (analýza) (10b) - do 20.11");
const TEXTS = path.join(SRC, "texty");
const WIREFRAMES = path.join(SRC, "wireframes.html");
const COMPLETE = "Úvodní studie kompletní";
const SHOT_WIDTH = 1240;

const CHAPTERS = [
  { title: "1. Idea", dir: "Idea", text: "Úvodní studie" },
  { title: "2. Informační architektura", dir: "informační architektura", text: "Informační architektura" },
  { title: "3. Wireframe", dir: "wireframe", shots: "main" },
  { title: "4. Klíčová slova", dir: "klíčová slova", text: "Klíčová slova" },
  { title: "5. Tvorba obsahu / copywriting", dir: "tvorba obsahu - copywriting", text: "Tvorba obsahu" },
  { title: "6. Návrh 2 stránek k A/B testování", dir: "návrh 2 stránek k AB testování", text: "Návrh AB testování", shots: "ab" },
];

const WIREFRAME_INTRO =
  "Lo-fi wireframy klíčových stránek. Ukazují rozložení a velikosti prvků, obsah je nahrazený zástupnými popisky. Desktop 1200 px, mobil 360 px.";

const FONT = "Arial";
const MARGIN = 1134, CONTENT_W = 11906 - 2 * MARGIN, CONTENT_PX = 640;
const cellBorder = { style: BorderStyle.SINGLE, size: 4, color: "BBBBBB" };
const HEADINGS = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];

const readMarkdown = (chapter) => fs.readFileSync(path.join(TEXTS, `${chapter.text}.md`), "utf8");
const imagePath = (src) => path.join(SRC, "obrazky", decodeURI(src));
const decode = (s) => s.replace(/&#(\d+);/g, (_, d) => String.fromCharCode(d)).replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'");
const run = (text, style = {}) => new TextRun({ font: FONT, ...style, text });

async function captureWireframes(browser, tmp) {
  const page = await browser.newPage({ viewport: { width: 1800, height: 1000 } });
  await page.goto(pathToFileURL(WIREFRAMES).href);
  await page.evaluate(() => { document.body.style.background = "#fff"; });
  const groups = { main: [], ab: [] };
  let n = 0;
  for (const section of await page.$$("section.page")) {
    const group = { title: await section.$eval("h2", (e) => e.textContent), desc: await section.$eval("p", (e) => e.textContent), shots: [] };
    for (const el of await section.$$("[data-shot]")) {
      const { width, height } = await el.boundingBox();
      const file = path.join(tmp, `shot-${n++}.png`);
      await el.screenshot({ path: file });
      group.shots.push({ file, width, height });
    }
    groups[(await section.getAttribute("data-chapter")) ?? "main"].push(group);
  }
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.screenshot({ path: path.join(ROOT, "wireframe", "wireframes.png"), fullPage: true });
  await page.pdf({ path: path.join(ROOT, "wireframe", "wireframes.pdf"), printBackground: true, width: "1800px", height: `${height + 20}px`, pageRanges: "1" });
  await page.close();
  return groups;
}

async function rasterizeSvgs(browser, tmp) {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  const out = new Map();
  for (const chapter of CHAPTERS.filter((c) => c.text)) {
    for (const [, src] of readMarkdown(chapter).matchAll(/!\[[^\]]*\]\(([^)]+\.svg)\)/g)) {
      const svg = imagePath(src);
      const [, , w, h] = fs.readFileSync(svg, "utf8").match(/viewBox="([\d.\s-]+)"/)[1].trim().split(/\s+/).map(Number);
      await page.setViewportSize({ width: w, height: h });
      await page.goto(pathToFileURL(svg).href);
      const file = path.join(tmp, `${path.basename(svg, ".svg")}.png`);
      await page.screenshot({ path: file });
      out.set(svg, { file, width: w, height: h });
    }
  }
  await page.close();
  return out;
}

function inlineRuns(tokens, style = {}) {
  return (tokens ?? []).flatMap((t) => {
    switch (t.type) {
      case "strong": return inlineRuns(t.tokens, { ...style, bold: true });
      case "em": return inlineRuns(t.tokens, { ...style, italics: true });
      case "codespan": return [run(decode(t.text), { ...style, font: "Courier New" })];
      case "br": return [new TextRun({ break: 1 })];
      case "html": return /<br\s*\/?>/i.test(t.text) ? [new TextRun({ break: 1 })] : [];
      case "link": return inlineRuns(t.tokens, style);
      case "text": return t.tokens ? inlineRuns(t.tokens, style) : [run(decode(t.text), style)];
      default: return [run(decode(t.text ?? t.raw ?? ""), style)];
    }
  });
}

function image({ file, width, height }, maxPx = CONTENT_PX) {
  const scale = Math.min(1, maxPx / width);
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(file), transformation: { width: Math.round(width * scale), height: Math.round(height * scale) } })] });
}

function table(t) {
  const rows = [t.header, ...t.rows];
  const weight = t.header.map((_, i) => Math.max(...rows.map((r) => Math.max(Math.min(60, r[i].text.length), ...r[i].text.split(/\s+/).map((w) => w.length + 4)))) + 6);
  const total = weight.reduce((a, b) => a + b, 0);
  const widths = weight.map((w) => Math.floor((w / total) * CONTENT_W));
  widths[widths.length - 1] += CONTENT_W - widths.reduce((a, b) => a + b, 0);
  const cell = (c, i, head) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA },
    borders: { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder },
    shading: head ? { type: ShadingType.CLEAR, fill: "EEEEEE", color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: [new Paragraph({ children: inlineRuns(c.tokens, { bold: head, size: 18 }) })],
  });
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({ tableHeader: ri === 0, cantSplit: true, children: r.map((c, i) => cell(c, i, ri === 0)) })),
  });
}

function markdownBlocks(chapter, images, state, offset) {
  const tokens = marked.lexer(readMarkdown(chapter).replace(/^# .*\n/, ""));
  const duplicate = (t) => offset > 0 && t.type === "heading" && t.text.trim() === chapter.title;
  return tokens.filter((t) => !duplicate(t)).flatMap((t) => {
    switch (t.type) {
      case "heading": return [new Paragraph({ heading: HEADINGS[Math.min(2, Math.max(0, t.depth - 2 + offset))], children: inlineRuns(t.tokens) })];
      case "paragraph": {
        const img = t.tokens.length === 1 && t.tokens[0].type === "image" ? images.get(imagePath(t.tokens[0].href)) : null;
        return [img ? image(img) : new Paragraph({ spacing: { after: 120 }, children: inlineRuns(t.tokens) })];
      }
      case "table": return [table(t), new Paragraph({ spacing: { after: 120 }, children: [] })];
      case "list": {
        const instance = state.lists++;
        return t.items.map((item) => new Paragraph({
          numbering: { reference: t.ordered ? "num" : "bullet", level: 0, instance },
          spacing: { after: 60 },
          children: item.tokens.flatMap((it) => inlineRuns(it.tokens ?? [it])),
        }));
      }
      case "hr": return [new Paragraph({ border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "CCCCCC", space: 1 } }, spacing: { after: 120 }, children: [] })];
      default: return [];
    }
  });
}

function shotBlocks(groups, headingLevel) {
  return groups.flatMap((g) => [
    new Paragraph({ heading: headingLevel, children: [run(g.title)] }),
    new Paragraph({ spacing: { after: 80 }, children: [run(g.desc, { color: "555555" })] }),
    ...g.shots.map((s) => image(s, Math.round((CONTENT_PX * Math.min(SHOT_WIDTH, s.width)) / SHOT_WIDTH))),
  ]);
}

function chapterBlocks(chapter, ctx, offset) {
  const blocks = [];
  if (chapter.shots === "main") blocks.push(new Paragraph({ spacing: { after: 120 }, children: [run(WIREFRAME_INTRO)] }));
  if (chapter.text) blocks.push(...markdownBlocks(chapter, ctx.images, ctx.state, offset));
  if (chapter.shots) blocks.push(...shotBlocks(ctx.shots[chapter.shots], HEADINGS[Math.min(2, 1 + offset)]));
  return blocks;
}

function documentOf(children) {
  const heading = (size) => ({ run: { font: FONT, size, bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true } });
  const indent = (left, hanging) => ({ paragraph: { indent: { left, hanging } } });
  return new Document({
    styles: {
      default: {
        document: { run: { font: FONT, size: 20 } },
        title: { run: { font: FONT, size: 40, bold: true }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
        heading1: heading(32), heading2: heading(26), heading3: heading(22),
      },
    },
    numbering: {
      config: [
        { reference: "bullet", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: indent(540, 270) }] },
        { reference: "num", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: indent(540, 360) }] },
      ],
    },
    sections: [{
      properties: { page: { margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ font: FONT, children: [PageNumber.CURRENT], size: 16, color: "888888" })] })] }) },
      children,
    }],
  });
}

async function save(children, file) {
  fs.writeFileSync(file, await Packer.toBuffer(documentOf(children)));
}

const titleOf = (chapter) => readMarkdown(chapter).match(/^# (.*)$/m)[1];

const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR ?? "/tmp"), "studie-"));
const browser = await chromium.launch();
const ctx = { shots: await captureWireframes(browser, tmp), images: await rasterizeSvgs(browser, tmp), state: { lists: 1 } };
await browser.close();

for (const chapter of CHAPTERS.filter((c) => c.text)) {
  const children = [new Paragraph({ heading: HeadingLevel.TITLE, children: [run(titleOf(chapter))] }), ...chapterBlocks(chapter, ctx, 0)];
  await save(children, path.join(ROOT, chapter.dir, `${chapter.text}.docx`));
}

const complete = [
  new Paragraph({ spacing: { before: 3600 }, heading: HeadingLevel.TITLE, children: [run("Úvodní studie")] }),
  new Paragraph({ children: [run("Studentský bazar učebnic ČZU", { size: 28, color: "555555" })] }),
  new Paragraph({ spacing: { after: 600 }, children: [run("Skupinový projekt, odevzdání 20. 11. 2026", { size: 24, color: "555555" })] }),
  ...CHAPTERS.map((c) => new Paragraph({ spacing: { after: 80 }, children: [run(c.title, { size: 24 })] })),
  ...CHAPTERS.flatMap((c) => [
    new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [run(c.title)] }),
    ...chapterBlocks(c, ctx, 1),
  ]),
];
await save(complete, path.join(ROOT, `${COMPLETE}.docx`));
console.log(`Hotovo: ${ROOT}`);
