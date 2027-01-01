import { test } from "node:test";
import assert from "node:assert/strict";
import { checkContent, groupBooks, slugify } from "../lib/content.js";
import { fill, homeFacts, timeline } from "../lib/home.js";
import { describeRaces, firstLongest } from "../lib/races.js";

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
  assert.deepEqual(names("author"), ["Leo Tolstoy", "Honoré de Balzac"]);
  assert.deepEqual(names("language"), ["English", "French"]);
  assert.deepEqual(groupBooks(books, authors, "author")[0].books.map((b) => b.year), ["2024", "2022"]);
});

test("lists authors with a portrait first when they are tied", () => {
  const one = [books[1], books[2]];
  const order = (drawn) => groupBooks(one, authors, "author", (slug) => slug === drawn).map((g) => g.name);
  assert.equal(order()[0], "Honoré de Balzac");
  assert.equal(order("leo-tolstoy")[0], "Leo Tolstoy");
});

test("describes races and computes the home page numbers", () => {
  const races = describeRaces([
    race({ name: "City run", date: "2014-09-06", type: "road", distance: "Half", elevation_m: "" }),
    race({ distance: "80K" }),
  ]);
  assert.deepEqual(races.map((r) => r.name), ["Ecotrail", "City run"]);
  assert.deepEqual(races.map((r) => r.climb), ["2,061 m climb", ""]);
  assert.deepEqual(races.map((r) => r.longest), [true, false]);
  const facts = homeFacts(books, authors, races);
  assert.equal(
    fill("{raceCount}, {firstRaceYear}, {shortestRace}-{longestRace}, {yearBooks} in {lastBookYear}, {bookLanguages}", facts),
    "2, 2014, 21.1-80, 1 book in 2024, English and French",
  );
  assert.throws(() => fill("{nope}", facts), /unknown name/);
});

test("marks the longest distance once", () => {
  const run = (date, distance) => race({ date, distance });
  const longest = (...runs) => firstLongest(describeRaces(runs))?.date;
  assert.equal(longest(run("2020-01-01", "20K"), run("2021-01-01", "80K"), run("2022-01-01", "80K"), run("2023-01-01", "50K")), "2021-01-01");
  assert.equal(longest(run("2020-01-01", "20K"), run("2021-01-01", "80K")), undefined);
});

test("makes the current job grow", () => {
  const jobs = timeline([{ from: "2020-01", to: "2021-01" }, { from: "2021-01" }], new Date("2021-07-15"));
  assert.deepEqual(jobs.map((job) => [job.months, job.current]), [[12, false], [6, true]]);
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
  assert.throws(check({ races: [race({ distance: "50 km" })] }), /distance must be/);
  assert.throws(check({ races: [race({ time: "4h46" })] }), /invalid time/);
});

test("makes slugs for portraits", () => {
  assert.equal(slugify("Honoré de Balzac"), "honore-de-balzac");
  assert.equal(slugify("Åsne Seierstad"), "asne-seierstad");
});
