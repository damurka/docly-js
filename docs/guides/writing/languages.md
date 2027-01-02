---
title: Languages
description: Show your docs in more than one language.
icon: language
order: 4
---

Each page can have a version in every language, and so do the menus:

:::result
![The Install page in English](/images/sidebar-light.webp#light)
![The Install page in English](/images/sidebar-dark.webp#dark)
@result
![The Install page in French, with French menus](/images/french-light.webp#light)
![The Install page in French, with French menus](/images/french-dark.webp#dark)
:::

There are two parts to translate:

| Part | Who translates it |
|---|---|
| **Your guides** | You, one file for each page |
| **Buttons and menus** | Docly, in seven languages. You, for [any other](#add-a-language-docly-doesnt-have) |

Docly doesn't translate your guides by itself. Looking for Python, C# and so on? See [Code samples](../api/code-samples.md).

## Add a language

:::steps
### List your languages

The first is the default, for pages with no translation.

:::tabs
@tab Config file
```json title="docly.config.json"
{ "locales": ["en", "fr"] }
```
@tab JavaScript
```js
docly({ spec: false, guides: "guides", locales: ["en", "fr"] });
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.WithGuides("guides").AddLocale("en").AddLocale("fr"));
```
:::

### Make a folder for it

Name it after the language. Keep the same folders and file names inside, because that's how Docly knows which pages belong together:

```text title="Your files"
guides/
  index.md
  get-started/
    index.md
    install.md
  fr/
    index.md
    get-started/
      index.md
      install.md
```

### Translate a page

Copy the English file, then translate the settings at the top and the text:

:::tabs
@tab English
```markdown title="guides/get-started/install.md"
---
title: Install
description: Add Acme to your app.
---

## Install the package

Then see [your first payment](first-payment.md).
```
@tab French
```markdown title="guides/fr/get-started/install.md"
---
title: Installer
description: Ajoutez Acme à votre application.
---

## Installer le package

Voyez ensuite [votre premier paiement](first-payment.md).
```
:::

- **Translate:** titles, descriptions, headings and text.
- **Keep:** file names, link addresses, code and names such as `:::tip`.
- **The name of a tab or folder** is the `title` of its `index.md`, so translate that file too.

### Look at it

Start or build your docs, and pick the language in the header. The French page is at `/fr/get-started/install`.
:::

You don't have to translate everything at once. A page with no translation is shown in the default language, with a short note.

## Language codes

A code is two letters: `en`, `fr`, `sw`. Add a country when it matters: `pt-BR` is Portuguese as in Brazil.

To choose the name readers see, give both:

:::tabs
@tab Config file
```json title="docly.config.json"
{ "locales": ["en", { "code": "sw", "name": "Kiswahili" }] }
```
@tab C#
```csharp
app.MapDocly("/docs", o => o.AddLocale("en").AddLocale("sw", "Kiswahili"));
```
:::

The folder's name must match the code: `guides/sw/`.

## Buttons and menus

These are ready in seven languages:

| Language | Code |
|---|---|
| English | `en` |
| French | `fr` |
| German | `de` |
| Spanish | `es` |
| Portuguese | `pt` |
| Japanese | `ja` |
| Arabic | `ar` |

A code with a country uses the same words: `pt-BR` gets Portuguese.

### Add a language Docly doesn't have

Give the words yourself, under the language's code. This is a start for Swahili:

:::tabs
@tab Config file
```json title="docly.config.json"
{
  "locales": ["en", { "code": "sw", "name": "Kiswahili" }],
  "strings": {
    "sw": {
      "search": "Tafuta",
      "onThisPage": "Kwenye ukurasa huu",
      "previous": "Iliyotangulia",
      "next": "Inayofuata"
    }
  }
}
```
@tab C#
```csharp
app.MapDocly("/docs", o =>
{
    o.AddLocale("en").AddLocale("sw", "Kiswahili");
    o.Strings["sw"] = new Dictionary<string, string>
    {
        ["search"] = "Tafuta",
        ["onThisPage"] = "Kwenye ukurasa huu",
        ["previous"] = "Iliyotangulia",
        ["next"] = "Inayofuata",
    };
});
```
:::

Words you leave out stay in English. Start with the ones readers see most:

| Name | English |
|---|---|
| `search`, `searchDocs` | Search, Search the docs… |
| `menu`, `back`, `close` | Menu, Back, Close |
| `onThisPage` | On this page |
| `previous`, `next` | Previous, Next |
| `copy`, `copied` | Copy, Copied |
| `editPage`, `lastUpdated` | Edit this page, Last updated {date} |
| `wasHelpful`, `yes`, `no` | Was this page helpful?, Yes, No |
| `untranslated` | This page hasn't been translated into {language} yet, so it's shown in {fallback}. |

- **All of them:** [open the full list](/interface-text.json), translate the text on the right, and put it in `strings` under your language's code.
- **Words in `{ }`** are filled in by Docly. Keep them as they are.

### Change a word

The same setting changes any word, in English too:

```json title="docly.config.json"
{ "strings": { "en": { "askAi": "Ask our assistant" } } }
```

## What readers see

- A language picker in the header
- The same page in the language they pick, at its own address, such as `/fr/get-started/install`
- Search, `llms.txt` and Markdown pages in that language

Search engines are told which pages are translations of each other. Set [`siteUrl`](../configure/hosting.md#set-the-public-address) so they get full addresses.

Docly doesn't guess the language from the browser. Readers start with the default and choose.

### Give every language a prefix

The default language has no prefix: `/get-started/install`. To use `/en/get-started/install`, set `prefixDefaultLocale` to `true`. An address without a prefix then leads to the same page in:

1. the language the reader last picked in the menu
2. or else, the default language

Docly keeps the reader's choice in a cookie, `docly-locale`, for a year. It holds only the language's code, such as `fr`. A static site uses it on the first page only.

## Good to know

- **The API reference:** its text comes from your OpenAPI document, so it stays in that document's language. The buttons around it are translated.
- **Links in the header:** [their text](../configure/header.md) can be different in each language.
- **Arabic, Hebrew and other right-to-left languages:** the whole page turns around, and code stays left to right. The buttons are translated into Arabic. For the others, [give your own words](#what-readers-see) in `strings`.

## If it doesn't work

| You see | Check |
|---|---|
| No language picker | `locales` has at least two languages |
| The page is still in English | The file has the same path and name as the English one, inside the language's folder |
| Some buttons are in English | `strings` has those words. Names must match exactly |
| A tab named after its folder | The folder has a translated `index.md` with a `title` |
