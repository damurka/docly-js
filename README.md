# @damurka/docly

Stripe-style API docs for any OpenAPI document (JSON or YAML):
- **Pages:** a server-rendered page at a real URL for every section, plus Markdown guides.
- **AI and crawlers:** `.md` for every page, `llms.txt` and `sitemap.xml`.
- **Changelog:** your own notes plus an automatic diff between versions.
- **Code samples:** eight languages, plus your own SDK samples.
- **Workbench:** an API Explorer and request Inspector.
- **Accounts:** OAuth2 with PKCE, and personalised keys for signed-in readers.
- **Languages:** translated guides and interface, with a language picker.
- **Also:** search across everything, Ask AI, and theme presets.

The ASP.NET Core host is [`Docly.AspNetCore`](https://github.com/damurka/docly-dotnet) on NuGet. Both run the same renderer, so they produce identical pages from the same options.

```bash
npm install @damurka/docly
```

No dependencies. Node 18+, or any runtime with `Request`/`Response`.

## Quick start

### Next.js (App Router)

```js
// app/docs/[[...slug]]/route.js
import { docly } from "@damurka/docly/next";

export const GET = docly({
  spec: "/api/openapi",
  title: "Acme API",
});
```

### Express

```js
import express from "express";
import { docly } from "@damurka/docly/express";

const app = express();
app.use("/docs", docly({ spec: "/openapi.json" }));
```

### Hono / Bun / Deno / Cloudflare Workers

```js
import { createHandler } from "@damurka/docly";

const docs = createHandler({ basePath: "/docs", spec: openapiObject });
```

### Static site

```bash
npx docly build --spec openapi.yaml --site-url https://docs.acme.dev
```

## Documentation

See the full options and guide syntax in the [main repository](https://github.com/damurka/docly-dotnet).
