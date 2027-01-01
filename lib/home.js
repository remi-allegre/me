import { groupBooks } from "./content.js";

const listing = new Intl.ListFormat("en-GB", { type: "conjunction" });

// The numbers and names that home.yaml can use in braces.
export function homeFacts(books, authors, races) {
  const years = books.map((book) => Number(book.year));
  const lastBookYear = Math.max(...years);
  const yearBookCount = years.filter((year) => year === lastBookYear).length;
  const distances = races.map((race) => race.km).filter(Boolean);
  return {
    raceCount: races.length,
    firstRaceYear: races.at(-1).date.slice(0, 4),
    shortestRace: Math.min(...distances),
    longestRace: Math.max(...distances),
    lastRace: races[0].name,
    lastRaceDate: races[0].dateLabel,
    yearBooks: `${yearBookCount} ${yearBookCount === 1 ? "book" : "books"}`,
    lastBookYear,
    bookCount: books.length,
    firstBookYear: Math.min(...years),
    bookLanguages: listing.format(groupBooks(books, authors, "language").map((group) => group.name)),
  };
}

// Replaces {name} in a text. An unknown name stops the build.
export const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (_, name) => {
    if (!(name in values)) throw new Error(`home.yaml: unknown name {${name}}`);
    return values[name];
  });

const months = (date) => date.getUTCFullYear() * 12 + date.getUTCMonth();

// Gives each job a width in months. The current job grows until the day of the build.
export const timeline = (jobs, today = new Date()) =>
  jobs.map(({ from, to, ...job }) => ({
    ...job,
    year: String(from).slice(0, 4),
    current: !to,
    months: Math.max(1, months(to ? new Date(to) : today) - months(new Date(from))),
  }));
