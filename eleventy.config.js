import { existsSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";
import * as yaml from "js-yaml";
import { checkContent, groupBooks, parseCsv } from "./lib/content.js";

const markdown = markdownIt({ typographer: false });

export default function (eleventyConfig) {
  // Everything in content/ is data: books.csv becomes `books`, home.md becomes `home`…
  eleventyConfig.addDataExtension("csv", parseCsv);
  eleventyConfig.addDataExtension("yaml", (text) => yaml.load(text));
  eleventyConfig.addDataExtension("md", (text) => markdown.render(text));

  eleventyConfig.addFilter("markdown", (text) => markdown.render(text ?? ""));
  eleventyConfig.addFilter("longDate", (date) =>
    new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" }),
  );

  eleventyConfig.addCollection("bookViews", (api) => {
    const { books, authors, races } = api.getAll()[0].data;
    checkContent({ books, authors, races });
    return Object.fromEntries(
      ["year", "author", "language"].map((field) => [field, groupBooks(books, authors, field)]),
    );
  });
  eleventyConfig.addFilter("hasPortrait", (slug) => existsSync(`content/portraits/${slug}.svg`));
  eleventyConfig.addPassthroughCopy({ "content/portraits/*.svg": "portraits" });
  eleventyConfig.addWatchTarget("./content/");

  // Links work both at the root of the domain and under remi-allegre.github.io/me/.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  return {
    pathPrefix: process.env.BASE_PATH || "/",
    dir: { input: "site", data: "../content", output: "_site" },
  };
}
