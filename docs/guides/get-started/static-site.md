---
title: Static site
description: Build plain files you can host anywhere.
icon: terminal
order: 1
---

One command turns your files into a website. Host it on Netlify, S3 or any web server.

```bash
npx docly build --spec openapi.yaml --guides docs --site-url https://docs.acme.dev
```

## What you get

:::facts
- :icon[globe] **A page for everything** Complete HTML, so it opens fast and search engines can read it.
- :icon[search] **Search** An index that works without a server.
- :icon[sparkle] **Ready for AI tools** A Markdown copy of each page, and `llms.txt`.
:::

## See your changes as you write

```bash
npx docly dev --config docs/docly.config.json
```

Open `http://localhost:3000`. Pages reload when you save a guide, the OpenAPI document or the config file.

- It takes the same options as `docly build`, and `--port`.
- If a file has a mistake, the page says what to fix.

## Find links that lead nowhere

`docly build` checks every link and picture on your site:

```text title="docly build"
docly: 2 links lead nowhere:
    get-started/index.md: instal.md
    api/errors.md: /get-started/install#keys  (the page has no such heading)
```

Add `--strict` to stop the build when it finds one, such as in a workflow. Links to other sites aren't checked.

## Command options

| Option | What it's for |
|---|---|
| `--spec <file\|url>` | Your OpenAPI document, as JSON or YAML |
| `--guides <dir>` | A folder of [Markdown guides](../writing/index.md) |
| `--r-package <dir>` | An [R package](r-packages.md) to document |
| `--changelog <file>` | A Markdown changelog |
| `--public <dir>` | Images and other files to copy |
| `--title <text>` | The site's title |
| `--out <dir>` | The output folder. The default is `dist` |
| `--base <path>` | The path the site is served from, such as `/my-project` |
| `--site-url <url>` | The public address. Needed for `sitemap.xml` |
| `--config <file>` | A file with these and other options |
| `--strict` | Stop if a [link leads nowhere](#find-links-that-lead-nowhere) |
| `--port <number>` | The port for `docly dev`. The default is 3000 |

## Use a config file

:::steps
### Create the file

Name it `docly.config.json`, `.js` or `.mjs`. Paths in it are relative to the file.

```json title="docs/docly.config.json"
{
  "title": "Acme API",
  "spec": "openapi.yaml",
  "guides": "guides",
  "themePreset": "ocean"
}
```

### Build with it

```bash
npx docly build --config docs/docly.config.json
```
:::

See [every option](../configure/options.md) you can put in it.

## Build a site without an API

Turn the API off with `spec`, and put the guides at the root with `guidesRoute`:

```json title="docly.config.json"
{
  "title": "Handbook",
  "spec": false,
  "guides": "guides",
  "guidesRoute": ""
}
```
