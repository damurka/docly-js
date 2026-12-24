---
title: GitHub Pages
description: Publish your documentation from a GitHub repository.
order: 2
---

This site is published this way: a workflow runs `docly build` on each push and deploys the result.

:::steps
### Turn on Pages

In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.

### Add a workflow

Save this as `.github/workflows/docs.yml`. Change the branch, the config path and `my-repo` to match your repository.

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

### Push

The site appears at `https://<owner>.github.io/my-repo/`.
:::

:::note
Leave out `--base` when the site has its own domain, or when the repository is named `<owner>.github.io`.
:::
