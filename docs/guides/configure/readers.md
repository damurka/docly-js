---
title: What readers can do
description: Search, keyboard shortcuts, copying and dark mode, and how to turn each one on or off.
icon: users
order: 4.5
---

Your readers get these without any setup. Use this page to tell them, or to choose what they see.

## On every site

| Readers can | How |
|---|---|
| Search everything | Press `/`, or `Ctrl` `K` (`⌘` `K` on a Mac) |
| Switch between light and dark | The switch beside the site's name. It's remembered |
| Copy a sample | The button on the code |
| Link to a heading | Point at the heading, and click the `#` beside it |
| Save a page as a PDF | **Download PDF**, under a guide's title |
| Give a page to an AI tool | **Copy for LLM** or **View as Markdown**, under a guide's title |

## In an API reference

| Readers can | How |
|---|---|
| Change the language of samples | The menu on the sample. It's remembered |
| Send a request | **Try it**, then `Ctrl` `Enter` to send |
| Sign in or add a key | **Authorize** |

## Keyboard shortcuts

| Keys | What they do |
|---|---|
| `/` or `Ctrl` `K` | Open search |
| `↑` `↓`, then `Enter` | Choose a result, and open it |
| `Ctrl` `Enter` | Send the request, in the try-it console |
| `Esc` | Close what's open |
| `←` `→` | Move between tabs |

On a Mac, use `⌘` for `Ctrl`.

## Turn things on or off

| To | Set |
|---|---|
| Remove the try-it console | `enableTryIt: false` |
| Start in dark mode | `theme: "dark"` |
| Remove the links to the next and previous guide | `pageLinks: false` |
| Add "Edit this page" | [`editUrl`](edit-links.md) |
| Add "Open in ChatGPT" and "Open in Claude" | [`openInAi: true`](ai-tools.md#open-pages-in-chatgpt-or-claude) |
| Add "Was this page helpful?" | [`feedbackEndpoint`](feedback.md) |
| Let readers ask questions | [Ask AI](ask-ai.md) |

These are the names in JavaScript and config files. In .NET they start with a capital letter, such as `EnableTryIt`.
