# www.iamreal.fyi

My personal website: a static site built with [Eleventy](https://www.11ty.dev/). There is no database; all the content lives in `content/`.

## Change the content

| To change | Edit |
| --- | --- |
| Books read | `content/books.csv`: one line per book (title, author, language, year) |
| Authors | `content/authors.csv`: one line per author, with the name used for sorting |
| Author portraits | `content/portraits/`: for example `leo-tolstoy.svg` |
| Races | `content/races.csv`: one line per race, with its type (`road` or `trail`). For trail races, `elevation_m` is the total elevation gain in metres recorded on Strava. `time` is the total finish time, stops included, as `h:mm:ss` |
| Home page text | `content/home.yaml`: the counts, years and distances in braces are computed from the books and races |
| CV | `content/cv.yaml` |
| Contact links | `content/contact.yaml` |
| Menu and site name | `content/site.yaml` |

A book by a new author needs a line in both `books.csv` and `authors.csv`. The build fails with a clear message if an author is unknown, a language is misspelled, a year or date is invalid, a race is neither road nor trail, or a book is listed twice.

## Pages

`/`, `/books/` (by year), `/books/by-author/`, `/books/by-language/`, `/races/`, `/cv/`, `/contact-me/`

The HTML templates are in `site/`, with the styles in `site/assets/style.css`. Each reading language has a colour there. The books pages work without JavaScript; `site/assets/books.js` adds the language filter and the list view.

The font is [Familjen Grotesk](https://github.com/Familjen-Sthlm/Familjen-Grotesk), served from the site itself under the SIL Open Font License.

## Run it

Node 22 or later.

```sh
npm install
npm start      # local preview
npm test
npm run build  # writes _site/
```

## Publishing

Every merge to `main` publishes the site to GitHub Pages at <https://remi-allegre.github.io/me/>, with `.github/workflows/publish.yml`. To publish again without a change, run the Publish workflow from the Actions tab.

After setting or removing a custom domain in the Pages settings, run it once more, because the links depend on the address.
