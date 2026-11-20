import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";
import {
  AlignmentType, BorderStyle, Document, Footer, HeadingLevel, ImageRun, LevelFormat, Packer, PageNumber,
  Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType,
} from "docx";
import { checkLinks, run } from "./pruchod.mjs";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SRC, "../..", "Realizace (20b) - do 11.12");
const TEXTS = path.join(SRC, "texty");
const COMPLETE = "Realizace kompletní";

const CHAPTERS = [
  { title: "1. Front end", dir: "front end", text: "Front end" },
  { title: "2. Ošetření chybových hlášení", dir: "ošetření chybových hlášení", text: "Ošetření chybových hlášení" },
  { title: "3. Zpracování A/B testování", dir: "zpracování AB testování", text: "Zpracování AB testování" },
];

const FONT = "Arial";
const MARGIN = 1134, CONTENT_W = 11906 - 2 * MARGIN, CONTENT_PX = 640, MAX_IMAGE_PX = 760;
const cellBorder = { style: BorderStyle.SINGLE, size: 4, color: "BBBBBB" };
const HEADINGS = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];

const readMarkdown = (chapter) => fs.readFileSync(path.join(TEXTS, `${chapter.text}.md`), "utf8");
const decode = (s) => s.replace(/&#(\d+);/g, (_, d) => String.fromCharCode(d)).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const textRun = (text, style = {}) => new TextRun({ font: FONT, ...style, text });

function inlineRuns(tokens, style = {}) {
  return (tokens ?? []).flatMap((t) => {
    switch (t.type) {
      case "strong": return inlineRuns(t.tokens, { ...style, bold: true });
      case "em": return inlineRuns(t.tokens, { ...style, italics: true });
      case "codespan": return [textRun(decode(t.text), { ...style, font: "Courier New" })];
      case "br": return [new TextRun({ break: 1 })];
      case "html": return /<br\s*\/?>/i.test(t.text) ? [new TextRun({ break: 1 })] : [];
      case "link": return inlineRuns(t.tokens, style);
      case "text": return t.tokens ? inlineRuns(t.tokens, style) : [textRun(decode(t.text), style)];
      default: return [textRun(decode(t.text ?? t.raw ?? ""), style)];
    }
  });
}

function image({ file, width, height }, caption) {
  const scale = Math.min(1, CONTENT_PX / width, MAX_IMAGE_PX / height);
  const picture = new Paragraph({
    alignment: AlignmentType.CENTER,
    keepNext: Boolean(caption),
    spacing: { before: 160, after: caption ? 60 : 160 },
    children: [new ImageRun({ type: "png", data: fs.readFileSync(file), transformation: { width: Math.round(width * scale), height: Math.round(height * scale) } })],
  });
  if (!caption) return [picture];
  return [picture, new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [textRun(caption, { size: 17, color: "555555" })] })];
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

function markdownBlocks(chapter, shots, state, offset) {
  const tokens = marked.lexer(readMarkdown(chapter).replace(/^# .*\n/, ""));
  return tokens.flatMap((t) => {
    switch (t.type) {
      case "heading": return [new Paragraph({ heading: HEADINGS[Math.min(2, Math.max(0, t.depth - 2 + offset))], children: inlineRuns(t.tokens) })];
      case "paragraph": {
        const img = t.tokens.length === 1 && t.tokens[0].type === "image" ? t.tokens[0] : null;
        if (!img) return [new Paragraph({ spacing: { after: 120 }, children: inlineRuns(t.tokens) })];
        const shot = shots.get(path.basename(img.href, ".png"));
        if (!shot) throw new Error(`${chapter.text}.md: chybí snímek ${img.href}`);
        return image(shot, img.text);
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
      case "space": return [];
      default: throw new Error(`${chapter.text}.md: nepodporovaný blok ${t.type}`);
    }
  });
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
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, await Packer.toBuffer(documentOf(children)));
}

const titleOf = (chapter) => readMarkdown(chapter).match(/^# (.*)$/m)[1];

const tmp = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), "realizace-"));
const { problems, shots } = await run({ engine: "chromium", outDir: tmp });
problems.push(...checkLinks());
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

const state = { lists: 1 };
for (const chapter of CHAPTERS) {
  const children = [new Paragraph({ heading: HeadingLevel.TITLE, children: [textRun(titleOf(chapter))] }), ...markdownBlocks(chapter, shots, state, 0)];
  await save(children, path.join(ROOT, chapter.dir, `${chapter.text}.docx`));
}

const complete = [
  new Paragraph({ spacing: { before: 3600 }, heading: HeadingLevel.TITLE, children: [textRun("Realizace")] }),
  new Paragraph({ children: [textRun("Studentský bazar učebnic ČZU", { size: 28, color: "555555" })] }),
  new Paragraph({ spacing: { after: 600 }, children: [textRun("Skupinový projekt, odevzdání 11. 12. 2026", { size: 24, color: "555555" })] }),
  ...CHAPTERS.map((c) => new Paragraph({ spacing: { after: 80 }, children: [textRun(c.title, { size: 24 })] })),
  ...CHAPTERS.flatMap((c) => [
    new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [textRun(c.title)] }),
    ...markdownBlocks(c, shots, state, 1),
  ]),
];
await save(complete, path.join(ROOT, `${COMPLETE}.docx`));
console.log(`Hotovo: ${ROOT}`);
