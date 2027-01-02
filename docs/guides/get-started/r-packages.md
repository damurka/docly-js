---
title: R packages
description: Turn an R package's help pages, vignettes and NEWS into a site, from R.
icon: chart
order: 7
---

Build your package's website from R, with the [docly package](https://docly-r.damurka.com). You don't need Node.js.

:::steps
### Install it

```r
install.packages("docly", repos = c(
  "https://damurka.r-universe.dev",
  "https://cloud.r-project.org"
))

# The program that makes the sites. You do this once.
docly::install_docly()
```

### Build your site

In your package's folder:

```r
docly::build_site()
```

The site opens in your browser, and its files are in the `dist` folder.
:::

:::tip Using roxygen2?
Run `devtools::document()` first, because Docly reads the `.Rd` files.
:::

## The functions

If you know pkgdown, you know most of them.

| To do this | Use |
|---|---|
| Build the whole site | [`build_site()`](https://docly-r.damurka.com/reference/build-a-site/build-site/) |
| See it change while you write | [`preview_site()`](https://docly-r.damurka.com/reference/while-you-write/preview-site/) |
| Find broken links and other problems | [`check_site()`](https://docly-r.damurka.com/reference/while-you-write/check-site/) |
| Start a settings file, `_docly.yml` | [`init_site()`](https://docly-r.damurka.com/reference/while-you-write/init-site/) |

The [package's own site](https://docly-r.damurka.com) has a guide for each of these. It's also an example of what you get.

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
| `man/figures/logo.svg` or `.png` | Logo and browser tab icon |
| `README.md` | Home page |
| `man/*.Rd` | Function reference |
| `vignettes/` (`.Rmd`, `.qmd` or `.md`) | Articles |
| `NEWS.md` | Changelog |
| `DESCRIPTION`, `inst/CITATION`, `LICENSE` | [About: authors, citation and license](#authors-citation-and-license) |
| `URL` and `BugReports` in `DESCRIPTION` | Links to GitHub and to report a problem |
| `_docly.yml` | The look, links, groups and order |

## Results and plots

`build_site()` runs the code in your vignettes and the examples of your help pages, so readers see the results, plots and tables. Your package's folder stays as it is.

For a faster build that shows only the code:

```r
docly::build_site(knit = FALSE, examples = FALSE)
```

Code in `\dontrun{}` never runs. It has the title "Not run":

```r title="Not run"
publish_report("sales.csv")
```

## Tabs in vignettes

Add `{.tabset}` to a heading. The headings below it become tabs:

:::result
```markdown title="vignettes/start.Rmd"
## Install {.tabset}

### From CRAN

`install.packages("mypackage")`

### From GitHub

`pak::pak("me/mypackage")`
```
@result
**Install**

::::tabs
@tab From CRAN
`install.packages("mypackage")`
@tab From GitHub
`pak::pak("me/mypackage")`
::::
:::

Quarto's `::: {.panel-tabset}` works too.

## Citations in vignettes

Name your BibTeX file, then cite with `@` and the key of a work:

```markdown title="vignettes/start.Rmd"
---
title: Start
bibliography: refs.bib
---

Trees grow slowly [@lee2020, p. 3].
```

Readers see "Trees grow slowly (Lee and Berg 2020, p. 3)", with a link to the list of works at the end of the page. All citations have this one style, so a `csl` file isn't used.

## Authors, citation and license

Docly makes an **About** section from files you already have:

| Page | Made from |
|---|---|
| Overview | `DESCRIPTION`: version, license, maintainer and links |
| Authors | `Authors@R` in `DESCRIPTION`, and `inst/AUTHORS` |
| Citation | `inst/CITATION`, or else `DESCRIPTION` |
| License | `LICENSE.md` or `LICENSE` |
| Contributing | `CONTRIBUTING.md` |
| Code of conduct | `CODE_OF_CONDUCT.md` |
| Getting help | `SUPPORT.md` |
| Security | `SECURITY.md` |

The last four can also be in the `.github` folder. A page you have no file for is left out, and email addresses aren't shown.

The footer of each page also names the authors and the license, and links to the citation and the code of conduct. To change that line, set `footerText` in `_docly.yml`. To remove it, use `footerText: false`.

## Links

Docly makes these for you:

- `` `my_function()` `` in your text links to its help page, on pages of your own too. In R code, `my_function(x)` does as well.
- `` `dplyr::filter()` `` and help links to other packages go to their help on CRAN.
- **Source**, under the title of a help page or vignette, opens its file on GitHub, GitLab or Codeberg.
- In the changelog, `#12` opens that issue, and `@name` that person's page on GitHub.
- The addresses of your old pkgdown site lead to the matching new pages.
- GitHub at the top, and "Report a problem" in the Help menu, from `DESCRIPTION`.
- CRAN at the top, when your package is there. [Docly for R](https://docly-r.damurka.com) looks it up.

`headerLinks` and `helpLinks` in `_docly.yml` replace the ones at the top and in the Help menu.

### Turn off the source links

Do this when your code is private, for example:

```yaml title="_docly.yml"
sourceLinks: false
```

Is your code somewhere else? Give the address, with `{path}` for the file's path:

```yaml title="_docly.yml"
sourceLinks: https://git.example.com/mypackage/{path}
```

### The day of each release

[Docly for R](https://docly-r.damurka.com) also asks CRAN when each version came out, and puts the day under its heading in the changelog.

## Author and date

When a vignette names its author or date, they are under its title:

```yaml title="vignettes/start.Rmd"
title: Start
author: Ann Lee
date: 2026-12-18
```

## When each page changed

Show "Last updated" at the end of each page, and tell search engines the same in `sitemap.xml`:

```yaml title="_docly.yml"
lastUpdated: true
```

The date is that of the last commit to the page's file: the `.Rd` file, the vignette or `README.md`. Lists, such as the first page of the reference, have none.

:::note In GitHub Actions
Set `fetch-depth: 0` for `actions/checkout`, so that the whole history is there.
:::

## Change how it looks

The [showcase](https://docly-r.damurka.com/showcase/) has four R packages with a look of their own, and the CSS for each.

Run `docly::init_site()`. It makes `_docly.yml` in your package, for all of your site's settings:

```yaml title="_docly.yml"
themePreset: forest
siteUrl: https://mypackage.example.com

headerLinks:
  - text: GitHub
    url: https://github.com/me/mypackage
    icon: github
```

See [every option](../configure/options.md) and the [themes](../configure/themes.md). They have the same names here.

## Group the reference

In the same file, list your functions and articles under titles:

```yaml title="_docly.yml"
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
- **A name that doesn't exist** gives a note when you build.

:::details Which helpers can I use?
- `starts_with()`, `ends_with()` and `contains()`
- `matches()` and `everything()`
- `has_keyword()` and `has_concept()`

The build prints a note about any other helper.
:::

:::note Do you have a `_pkgdown.yml`?
Keep it. Docly uses its `reference` and `articles` when `_docly.yml` has none. Its theme and navbar aren't used.
:::

## Add your own pages

Put [Markdown guides](../writing/index.md) in a folder, and name it in `_docly.yml`, for example `guides: docly/guides`.

To replace a generated page, use the same path. For example, `index.md` replaces the home page, and `reference/index.md` the first page of the reference.

## Without R

The command line from npm reads a package too. Use it where R isn't installed:

```bash
npx @damurka/docly build --r-package path/to/mypackage
```

It uses the package's `_docly.yml`.

It doesn't run R, so vignettes and examples show only their code, and most R code in help text (`\Sexpr`) is left out. A knitted `.md` file beside a vignette or an `.Rd` file is used when there is one.

## Keep a site for the version in development

Visitors want the version they can install. To keep your work in progress apart, add:

```yaml title="_docly.yml"
development: auto
```

| Version in `DESCRIPTION` | Where the site goes |
|---|---|
| `1.2.0` | `/` |
| `1.2.0.9000` | `/dev/` |

The site in `/dev/` says that it's for the version in development, links to the released one, and asks search engines to stay away. [Publish both](https://docly-r.damurka.com/articles/publish/#a-site-for-the-version-in-development) shows the workflow that keeps one when you publish the other.

## Publish

Follow [Publish your site](https://docly-r.damurka.com/articles/publish/) for a GitHub Pages workflow that runs R. For one without R, use the [GitHub Pages steps](github-pages.md) with this build command:

```yaml
- run: npx --yes @damurka/docly build --r-package . --base /mypackage --out _site
```

## Not included

- Interactive tables and maps. They become still pictures
