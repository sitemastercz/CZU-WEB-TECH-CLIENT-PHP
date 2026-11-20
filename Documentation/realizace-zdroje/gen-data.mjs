import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(SRC, "../..", "Realizace (20b) - do 11.12", "front end", "web", "js", "data.js");
const CONDITIONS = ["Jako nová", "Zachovalá", "Používaná", "Poškozená"];
const SELLERS = ["Tereza N.", "Jakub K.", "Anna S.", "Martin D.", "Eliška V."];

const seed = JSON.parse(fs.readFileSync(path.join(SRC, "data", "catalog.json"), "utf8"));
const departments = new Map(seed.departments.map((d) => [d.slug, d]));
const facultyByCode = new Map(seed.faculties.map((f) => [f.code, f]));
const courses = new Map(seed.courses.map((c) => [c.code, c]));

const need = (value, book, what) => {
  if (value === undefined || value === null) throw new Error(`Kniha ${book.slug}: chybí ${what}.`);
  return value;
};

const slugs = new Set();
const books = seed.books
  .map((b) => {
    for (const field of ["slug", "title", "authors"]) need(b[field], b, field);
    if (slugs.has(b.slug)) throw new Error(`Kniha ${b.slug} je v katalogu dvakrát.`);
    slugs.add(b.slug);
    const department = need(departments.get(b.department), b, `katedra ${b.department}`);
    const faculty = need(facultyByCode.get(department.faculty), b, `fakulta ${department.faculty}`);
    const course = need(courses.get((b.courses || [])[0]), b, "předmět");
    need(Number.isFinite(b.list_price_czk) ? b.list_price_czk : null, b, "cena");
    return {
      id: b.slug,
      title: b.title,
      authors: b.authors,
      code: course.code,
      courseName: course.name,
      facCode: faculty.code,
      fac: faculty.abbr ?? faculty.code,
      department: department.name,
      price: b.list_price_czk,
      edition: b.edition ?? null,
      isbn: b.isbn ?? null,
      year: b.published_year ?? null,
      pages: b.pages ?? null,
      description: b.description ?? null,
      cover: b.cover_path ? `img/obalky/${b.cover_path}` : null,
    };
  })
  .sort((a, b) => a.title.localeCompare(b.title, "en"))
  .map((book, i) => ({ ...book, condition: CONDITIONS[i % CONDITIONS.length], seller: SELLERS[i % SELLERS.length] }));

const faculties = [...seed.faculties].sort((a, b) => a.sort - b.sort).map((f) => ({ code: f.code, abbr: f.abbr ?? f.code, name: f.name }));

fs.writeFileSync(OUT, `window.CATALOG = ${JSON.stringify({ faculties, books }, null, 1)};\n`);
console.log(`${books.length} knih, ${faculties.length} fakult → ${OUT}`);
