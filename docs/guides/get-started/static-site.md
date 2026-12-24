---
title: Static site
description: Build plain files you can host anywhere.
order: 1
---

`docly build` writes one HTML file per page, with a Markdown copy of each, the search index, `llms.txt` and a `404.html`.

```bash
npx docly build --spec openapi.yaml --guides docs --site-url https://docs.acme.dev
```

| Option | Does |
|---|---|
| `--spec <file\|url>` | The OpenAPI document, as JSON or YAML |
| `--config <file>` | An options file: `docly.config.json`, `.js` or `.mjs` |
| `--out <dir>` | Output folder. The default is `dist` |
| `--base <path>` | The path the site is served from, such as `/my-project` |
| `--site-url <url>` | The public address. Needed for `sitemap.xml` and canonical links |
| `--guides <dir>` | A folder of [Markdown guides](../writing/index.md) |
| `--r-package <dir>` | An [R package](r-packages.md) to document |
| `--public <dir>` | Images and other files, copied to the same paths |
| `--changelog <file>` | A Markdown changelog |
| `--title <text>` | The site's title |

## Use a config file

Other [options](../configure/options.md) go in a config file. Paths in it are relative to the file.

```json
{
  "title": "Acme API",
  "spec": "openapi.yaml",
  "guides": "guides",
  "themePreset": "ocean"
}
```

```bash
npx docly build --config docs/docly.config.json
```

## Build a site without an API

Set `spec` to `false`. Set `guidesRoute` to an empty string to put the guides at the root of the site:

```json
{ "title": "Handbook", "spec": false, "guides": "guides", "guidesRoute": "" }
```
