---
title: MCP server
description: Let coding assistants and other AI tools search your docs while they work.
icon: sparkle
order: 7.5
---

MCP, the Model Context Protocol, is how AI tools use other programs. With it, a coding assistant can search your docs and read the right page before it writes code.

:::facts
- :icon[search] **It searches** The assistant asks a question and gets the parts that match.
- :icon[file] **It reads** It can open any page it finds.
- :icon[shield] **It changes nothing** It can't call your API, and sees only what readers see.
:::

## Do you need it?

Every Docly site already has [`llms.txt`](ai-tools.md), a list of your pages for AI tools. For a small site, that's enough.

| | `llms.txt` | MCP server |
|---|---|---|
| The assistant | Reads the list, then opens pages | Asks a question, and gets the answer's parts |
| Your reader | Does nothing | Adds your docs to their tool, once |
| Best for | Small sites | Large sites, and people who build with your product every day |

## Turn it on

Which way depends on how you serve your docs:

| Your docs | Use |
|---|---|
| In an app: ASP.NET Core, Express or Next.js | [An address in your docs](#docs-in-an-app) |
| Files on GitHub Pages or another web host | [A command, with nothing to change on your site](#docs-on-a-web-host) |

### Docs in an app

Turn on `mcp`:

:::tabs
@tab appsettings.json
```json title="appsettings.json"
{ "Docly": { "Mcp": true } }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithMcp());
```
@tab Node.js
```js
app.use("/docs", docly({ spec: "/openapi.json", mcp: true }));
```
:::

The address is your docs' own, with `/mcp` after it, such as `https://acme.dev/docs/mcp`. Your `llms.txt` lists it too.

Your readers add it to their tool:

:::tabs
@tab Claude Code
```bash
claude mcp add --transport http acme-docs https://acme.dev/docs/mcp
```
@tab VS Code
```json title=".vscode/mcp.json"
{
  "servers": {
    "acme-docs": { "type": "http", "url": "https://acme.dev/docs/mcp" }
  }
}
```
@tab Cursor
```json title=".cursor/mcp.json"
{
  "mcpServers": {
    "acme-docs": { "url": "https://acme.dev/docs/mcp" }
  }
}
```
:::

:::note Using Next.js?
The route file must also export `POST`: `export { handler as GET, handler as POST }`.
:::

### Docs on a web host

A built site is only files, so it can't answer questions. Your reader's tool runs a small command instead, which reads your site and searches it on their computer. They need [Node.js](https://nodejs.org).

:::tabs
@tab Claude Code
```bash
claude mcp add acme-docs -- npx -y @damurka/docly mcp https://docs.acme.dev
```
@tab VS Code
```json title=".vscode/mcp.json"
{
  "servers": {
    "acme-docs": { "command": "npx", "args": ["-y", "@damurka/docly", "mcp", "https://docs.acme.dev"] }
  }
}
```
@tab Cursor
```json title=".cursor/mcp.json"
{
  "mcpServers": {
    "acme-docs": { "command": "npx", "args": ["-y", "@damurka/docly", "mcp", "https://docs.acme.dev"] }
  }
}
```
:::

It works with any public site that has an `llms.txt` with links to Markdown pages, also one that Docly didn't make.

:::tip A large site?
Turn on [`corpus`](ai-tools.md#give-your-own-assistant-one-file). The command then gets one file instead of every page, so it starts sooner. Your site's languages work too.
:::

## Try it

Ask your assistant something that only your docs know:

```text
Use the acme-docs tools. How do I refund an order?
```

It should name the page it used.

## What the assistant can do

| Tool | What it gives |
|---|---|
| `search_docs` | The sections that best match a few words, with their addresses |
| `read_page` | One page, or one section of a long page |

## Who can use it

Anyone who can open your docs. What guards your docs guards this address too:

```csharp
app.MapDocly("/docs", o => o.WithMcp()).RequireAuthorization();
```

- **Docs behind a sign-in:** the tool must send the sign-in itself, for example a token in a header. Docly has no sign-in page for AI tools.
- **Hidden pages** aren't found.
- **It costs you no AI money.** The reader's own assistant does the thinking. Docly only searches.
- **Pages of other sites** can't use the address from a browser.
