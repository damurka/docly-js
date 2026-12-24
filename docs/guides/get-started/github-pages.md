---
title: GitHub Pages
description: Publish your documentation from a GitHub repository.
icon: github
order: 2
---

Publish your docs every time you push. This site is published the same way.

:::steps
### Turn on Pages

1. In your repository, open **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.

### Add a workflow

Save this as `.github/workflows/docs.yml`:

```yaml
name: Documentation
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npx --yes @damurka/docly build --config docs/docly.config.json --base /my-repo --out _site
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with:
          path: _site
      - id: deployment
        uses: actions/deploy-pages@v5
```

### Change three things

- `main`: your default branch
- `docs/docly.config.json`: your config file
- `/my-repo`: your repository's name

### Push

Your site appears at `https://<owner>.github.io/my-repo/`.
:::

:::note When to leave out `--base`
Remove it if the site has its own domain, or if the repository is named `<owner>.github.io`.
:::
