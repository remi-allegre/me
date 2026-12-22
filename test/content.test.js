import { test } from "node:test";
import assert from "node:assert/strict";
import { checkContent, groupBooks, slugify } from "../lib/content.js";

const authors = [
  { name: "Leo Tolstoy", sort_name: "Tolstoy" },
  { name: "Honoré de Balzac", sort_name: "Balzac" },
];
const book = (changes) => ({
  title: "Hadji Murat", author: "Leo Tolstoy", language: "English", year: "2024", ...changes,
});
const race = (changes) => ({
  name: "Ecotrail", date: "2023-05-20", type: "trail", elevation_m: "2061", ...changes,
});
const books = [
  book({ title: "War and Peace", year: "2022" }),
  book(),
  book({ title: "Le Père Goriot", author: "Honoré de Balzac", language: "French", year: "2022" }),
];
const names = (field) => groupBooks(books, authors, field).map((group) => group.name);

test("groups books by year, author and language", () => {
  assert.deepEqual(names("year"), ["2024", "2022"]);
  assert.deepEqual(names("author"), ["Honoré de Balzac", "Leo Tolstoy"]);
  assert.deepEqual(names("language"), ["English", "French"]);
  assert.deepEqual(groupBooks(books, authors, "author")[1].books.map((b) => b.year), ["2024", "2022"]);
});

test("accepts valid content", () => {
  checkContent({ books, authors, races: [race()] });
});

test("reports every content mistake", () => {
  const check = (data) => () => checkContent({ books: [], authors, races: [], ...data });
  assert.throws(check({ books: [book({ author: "L. Tolstoy" })] }), /not in authors\.csv/);
  assert.throws(check({ books: [book({ language: "Englsh" })] }), /unknown language/);
  assert.throws(check({ books: [book({ year: "" })] }), /invalid year/);
  assert.throws(check({ books: [book(), book()] }), /listed twice/);
  assert.throws(check({ races: [race({ date: "2023-02-30" })] }), /invalid date/);
  assert.throws(check({ races: [race({ strava: "x" })] }), /invalid Strava/);
  assert.throws(check({ races: [race({ type: "track" })] }), /road or trail/);
  assert.throws(check({ races: [race({ elevation_m: "2061 m" })] }), /invalid elevation/);
  assert.throws(check({ races: [race({ time: "4h46" })] }), /invalid time/);
});

test("makes slugs for portraits", () => {
  assert.equal(slugify("Honoré de Balzac"), "honore-de-balzac");
  assert.equal(slugify("Åsne Seierstad"), "asne-seierstad");
});
