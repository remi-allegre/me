import { existsSync, readdirSync, readFileSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";
import * as yaml from "js-yaml";
import { checkContent, groupBooks, parseCsv, slugify } from "./lib/content.js";
import { fill, homeFacts, timeline } from "./lib/home.js";
import { describeRaces, firstLongest } from "./lib/races.js";
import { initials, spine } from "./lib/shelf.js";

const markdown = markdownIt();
const hasPortrait = (slug) => existsSync(`content/portraits/${slug}.svg`);
const icons = Object.fromEntries(
  readdirSync("site/icons").map((file) => [
    file.replace(".svg", ""),
    readFileSync(`site/icons/${file}`, "utf8").trim(),
  ]),
);

// Everything the pages compute from the books and races.
function derive({ books, authors, races }) {
  checkContent({ books, authors, races });
  const shelf = books.map((book) => {
    const slug = slugify(book.author);
    const portrait = hasPortrait(slug);
    return { ...book, authorSlug: slug, portrait, initials: initials(book.author), spine: spine(book.title, portrait) };
  });
  const raceList = describeRaces(races);
  const views = Object.fromEntries(
    ["year", "author", "language"].map((field) => [field, groupBooks(shelf, authors, field, hasPortrait)]),
  );
  const facts = homeFacts(books, authors, raceList);
  return {
    books: shelf,
    views,
    languages: views.language.map((group) => group.name),
    latest: shelf.filter((book) => Number(book.year) === facts.lastBookYear),
    races: raceList,
    facts: { ...facts, ...icons },
  };
}

export default function (eleventyConfig) {
  // Everything in content/ is data: books.csv becomes `books`, home.yaml becomes `home`…
  eleventyConfig.addDataExtension("csv", parseCsv);
  eleventyConfig.addDataExtension("yaml", (text) => yaml.load(text));

  eleventyConfig.addCollection("derived", (api) => derive(api.getAll()[0].data));

  eleventyConfig.addFilter("markdown", (text) => markdown.render(text ?? ""));
  eleventyConfig.addFilter("fill", fill);
  eleventyConfig.addFilter("slugify", slugify);
  eleventyConfig.addFilter("hasPortrait", hasPortrait);
  eleventyConfig.addFilter("findLongest", firstLongest);
  eleventyConfig.addFilter("timeline", (jobs) => timeline(jobs));

  eleventyConfig.addPassthroughCopy({
    "content/portraits/*.svg": "portraits",
    "site/assets": "assets",
    "node_modules/@fontsource-variable/schibsted-grotesk/files/*-wght-normal.woff2": "assets/fonts",
    "node_modules/@fontsource-variable/schibsted-grotesk/LICENSE": "assets/fonts/LICENSE",
  });
  eleventyConfig.addWatchTarget("./content/");

  // Links work both at the root of the domain and under remi-allegre.github.io/me/.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  return {
    pathPrefix: process.env.BASE_PATH || "/",
    dir: { input: "site", data: "../content", output: "_site" },
  };
}
