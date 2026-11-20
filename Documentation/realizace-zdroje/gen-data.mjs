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

const books = seed.books
  .map((b) => {
    const department = departments.get(b.department);
    const faculty = facultyByCode.get(department.faculty);
    const course = courses.get(b.courses[0]);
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
      edition: b.edition,
      isbn: b.isbn,
      year: b.published_year,
      pages: b.pages,
      description: b.description,
      cover: b.cover_path ? `img/obalky/${b.cover_path}` : null,
    };
  })
  .sort((a, b) => a.title.localeCompare(b.title, "en"))
  .map((book, i) => ({ ...book, condition: CONDITIONS[i % CONDITIONS.length], seller: SELLERS[i % SELLERS.length] }));

const faculties = [...seed.faculties].sort((a, b) => a.sort - b.sort).map((f) => ({ code: f.code, abbr: f.abbr ?? f.code, name: f.name }));

fs.writeFileSync(OUT, `window.CATALOG = ${JSON.stringify({ faculties, books }, null, 1)};\n`);
console.log(`${books.length} knih, ${faculties.length} fakult → ${OUT}`);
