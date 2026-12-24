---
title: R packages
description: Turn an R package's help pages, vignettes and NEWS into a site.
order: 7
---

Point Docly at the package's source folder. You need Node.js, but not R.

```bash
npx @damurka/docly build --r-package path/to/mypackage
```

The site is written to `dist`.

| In the package | On the site |
|---|---|
| `DESCRIPTION` | The site's title and version |
| `README.md` | The home page |
| `man/*.Rd` | The function reference |
| `vignettes/` (`.Rmd`, `.qmd` or `.md`) | Articles |
| `NEWS.md` | The changelog |
| `_pkgdown.yml` | The groups and order of the reference and the articles |

Docly reads the `.Rd` files, so run `devtools::document()` first if you use roxygen2.

## Links

Function names written as code, such as `` `my_function()` ``, link to their help page. Help links to other packages go to rdrr.io. Links to your existing pkgdown site become links to the matching page on the new one.

## Group the reference

If you have a `_pkgdown.yml`, Docly uses its `reference` and `articles` sections:

```yaml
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

It understands `starts_with()`, `ends_with()`, `contains()`, `matches()`, `everything()`, `has_keyword()` and `has_concept()`. Put `-` before an entry to leave it out. Public topics that no section picks are listed under "Other", and the build prints a note about any helper it doesn't support.

The other settings in `_pkgdown.yml`, such as the theme and navbar, aren't used. Set those in Docly's config file.

## Use a config file

```json
{
  "rPackage": "..",
  "themePreset": "forest",
  "siteUrl": "https://mypackage.example.com",
  "headerLinks": [{ "text": "GitHub", "url": "https://github.com/me/mypackage" }]
}
```

```bash
npx @damurka/docly build --config docly/docly.config.json
```

All the [options](../configure/options.md) work. If you keep this in the package, add the folders to `.Rbuildignore`:

```
^docly$
^dist$
```

## Show results and plots in vignettes

Docly doesn't run R, so a vignette shows its code without the output. To include the output, knit it to a `.md` file next to the source:

```r
withr::with_dir("vignettes", knitr::knit("getting-started.Rmd"))
```

Docly then uses `getting-started.md` and copies the plots it refers to.

## Add your own pages

Pass `--guides` with a folder of [Markdown guides](../writing/index.md). A guide at the same path as a generated page replaces it, so `reference/index.md` replaces the reference's first page.

## Publish on GitHub Pages

Follow the [GitHub Pages steps](github-pages.md), and use this as the build command:

```yaml
- run: npx --yes @damurka/docly build --r-package . --base /mypackage --out _site
```

## What isn't included

- Output from vignettes that haven't been knitted
- Text that help pages compute with `\Sexpr`
