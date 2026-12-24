---
title: R packages
description: Turn an R package's help pages, vignettes and NEWS into a site.
icon: chart
order: 7
---

Point Docly at your package's source folder. You need Node.js, but not R.

```bash
npx @damurka/docly build --r-package path/to/mypackage
```

The site is now in the `dist` folder.

:::tip Using roxygen2?
Run `devtools::document()` first, because Docly reads the `.Rd` files.
:::

## Your help files become pages

:::result
```latex title="man/predict_price.Rd"
\name{predict_price}
\title{Predict the price of a book}
\description{
  Estimates a selling price from a
  book's length, age and author.
}
\usage{
  predict_price(pages, year)
}
```
@result
![The help page for predict_price: its title, description, usage and arguments](/images/r-help-light.webp#light)
![The help page for predict_price: its title, description, usage and arguments](/images/r-help-dark.webp#dark)
:::

## What goes where

| In your package | On the site |
|---|---|
| `DESCRIPTION` | Title and version |
| `README.md` | Home page |
| `man/*.Rd` | Function reference |
| `vignettes/` (`.Rmd`, `.qmd` or `.md`) | Articles |
| `NEWS.md` | Changelog |
| `_pkgdown.yml` | Groups and order |

## Links

Docly makes these for you:

- `` `my_function()` `` in your text links to its help page.
- Help links to other packages go to rdrr.io.
- Links to your old pkgdown site go to the matching new page.

## Group the reference

Docly uses `reference` and `articles` from your `_pkgdown.yml`:

```yaml title="_pkgdown.yml"
reference:
  - title: Get data
    desc: Download data from the server.
    contents:
      - get_data
      - starts_with("get_")
  - title: internal
    contents: has_keyword("internal")

articles:
  - title: Guides
    contents:
      - getting-started
```

- **To leave something out**, put `-` before it.
- **Public topics in no group** are listed under "Other".
- **The theme and navbar** aren't used. Set them in Docly's config file.

:::details Which helpers can I use?
- `starts_with()`, `ends_with()` and `contains()`
- `matches()` and `everything()`
- `has_keyword()` and `has_concept()`

The build prints a note about any other helper.
:::

## Use a config file

```json title="docly/docly.config.json"
{
  "rPackage": "..",
  "themePreset": "forest",
  "siteUrl": "https://mypackage.example.com",
  "headerLinks": [{ "text": "GitHub", "url": "https://github.com/me/mypackage", "icon": "github" }]
}
```

```bash
npx @damurka/docly build --config docly/docly.config.json
```

See [every option](../configure/options.md).

If the file is inside your package, add these lines to `.Rbuildignore`:

```text title=".Rbuildignore"
^docly$
^dist$
```

## Show results and plots in vignettes

Docly doesn't run R, so a vignette shows only its code. To include the results, knit it to `.md` first:

```r
withr::with_dir("vignettes", knitr::knit("getting-started.Rmd"))
```

Docly then uses `getting-started.md` and copies its plots.

## Add your own pages

Pass a folder of [Markdown guides](../writing/index.md) with `--guides`.

To replace a generated page, use the same path. For example, `reference/index.md` replaces the first page of the reference.

## Publish on GitHub Pages

Follow the [GitHub Pages steps](github-pages.md) with this build command:

```yaml
- run: npx --yes @damurka/docly build --r-package . --base /mypackage --out _site
```

## Not included

- Results from vignettes you haven't knitted
- Help text that is computed with `\Sexpr`
