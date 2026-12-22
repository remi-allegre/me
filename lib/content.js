// Reads the CSV files, checks them, and groups books for the three views.
// A mistake in the content stops the build with a readable message.
import { parse } from "csv-parse/sync";

export const LANGUAGES = ["English", "French", "Italian", "Norwegian", "Russian"];

export const RACE_TYPES = ["road", "trail"];

export const parseCsv = (text) =>
  parse(text, { columns: true, skip_empty_lines: true, trim: true, bom: true });

export const slugify = (text) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll("ø", "o")
    .replaceAll("æ", "ae")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const isDate = (text) => {
  const date = new Date(`${text}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !isNaN(date) && date.toISOString().startsWith(text);
};

export function checkContent({ books, authors, races }) {
  const errors = [];
  const known = new Set();
  const slugs = new Set();
  const seen = new Set();

  for (const { name, sort_name } of authors) {
    if (!name || !sort_name) errors.push(`authors.csv: "${name || sort_name}" needs a name and a sort_name`);
    if (slugs.has(slugify(name))) errors.push(`authors.csv: "${name}" is listed twice`);
    known.add(name);
    slugs.add(slugify(name));
  }

  for (const { title, author, language, year } of books) {
    const where = `books.csv: "${title}"`;
    if (!title) errors.push(`books.csv: a book by "${author}" has no title`);
    if (!known.has(author)) errors.push(`${where}: author "${author}" is not in authors.csv`);
    if (!LANGUAGES.includes(language)) errors.push(`${where}: unknown language "${language}"`);
    if (!/^(19|20)\d{2}$/.test(year)) errors.push(`${where}: invalid year "${year}"`);
    const key = [title, author, language, year].join("|").toLowerCase();
    if (seen.has(key)) errors.push(`${where}: listed twice in ${year}`);
    seen.add(key);
  }

  for (const { name, date, type, distance, elevation_m, time, strava } of races) {
    if (!name) errors.push(`races.csv: the race on "${date}" has no name`);
    if (!isDate(date)) errors.push(`races.csv: "${name}": invalid date "${date}"`);
    if (!RACE_TYPES.includes(type)) errors.push(`races.csv: "${name}": type must be road or trail, not "${type}"`);
    if (distance && !/^(Marathon|Half|\d+(\.\d+)?K)$/.test(distance))
      errors.push(`races.csv: "${name}": distance must be Marathon, Half or like 50K, not "${distance}"`);
    if (elevation_m && !/^\d+$/.test(elevation_m))
      errors.push(`races.csv: "${name}": invalid elevation "${elevation_m}"`);
    if (time && !/^\d+:[0-5]\d:[0-5]\d$/.test(time))
      errors.push(`races.csv: "${name}": invalid time "${time}"`);
    if (strava && !strava.startsWith("https://www.strava.com/"))
      errors.push(`races.csv: "${name}": invalid Strava link "${strava}"`);
  }

  if (errors.length) throw new Error(`Content errors:\n- ${errors.join("\n- ")}`);
}

// Returns [{ name, slug, books }], in the order that suits each view.
// Authors read the most come first, then those with a portrait.
export function groupBooks(books, authors, field, hasPortrait = () => false) {
  const sortNames = new Map(authors.map((a) => [a.name, a.sort_name]));
  const groups = [...Map.groupBy(books, (book) => book[field])].map(([name, items]) => ({
    name,
    slug: slugify(name),
    books: field === "year" ? items : items.toSorted((a, b) => b.year - a.year),
  }));
  const size = (a, b) => b.books.length - a.books.length;
  const order = {
    year: (a, b) => b.name - a.name,
    language: (a, b) => size(a, b) || a.name.localeCompare(b.name),
    author: (a, b) =>
      size(a, b) ||
      hasPortrait(b.slug) - hasPortrait(a.slug) ||
      sortNames.get(a.name).localeCompare(sortNames.get(b.name), "en"),
  };
  return groups.sort(order[field]);
}
