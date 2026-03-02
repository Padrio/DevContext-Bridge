# CLAUDE.md — DevContext Bridge

## Project Overview

Firefox DevTools extension (Manifest V3) that captures HTTP request/response pairs, compresses them, and copies AI-friendly output to clipboard. Built with Preact and esbuild. Currently at **Phase 1 (MVP)**.

## Build & Run

```bash
npm run build    # Production build → dist/
npm run start    # Watch + web-ext auto-reload (development)
npm run watch    # esbuild watch only (no browser launch)
```

Output goes to `dist/`. Load via `about:debugging` → "Load Temporary Add-on" → `dist/manifest.json`.

## Architecture Rules

### `src/lib/` and `src/shared/` must stay DOM-free

These directories contain pure logic with **zero DOM, browser API, or Preact dependencies**. This is intentional — they will be reused in the Phase 3 MCP server (Node.js). The only browser API allowed in `src/lib/` is `browser.devtools.network` in `request-capture.js` (capture layer).

### Internationalization — no hardcoded strings

All user-facing strings go through `browser.i18n.getMessage()`. Never put hardcoded text in JSX. When adding new strings:

1. Add to `src/_locales/en/messages.json`
2. Add to `src/_locales/de/messages.json`
3. Use `browser.i18n.getMessage('keyName')` in code

### esbuild — IIFE format, no ES modules

The build produces IIFE bundles (`format: 'iife'`). Do not use `import`/`export` at runtime or expect ES module behavior in extension contexts. esbuild bundles everything at build time.

### Firefox MV3 specifics

- Background script uses `background.scripts` (event pages), **NOT** `service_worker` (that's Chrome-only)
- `browser_specific_settings.gecko.strict_min_version` is `115.0`
- `devtools.network.onRequestFinished` only fires **after the Network panel has been opened at least once** in the session — this is a Firefox limitation, not a bug

## Code Conventions

### Preact

- JSX uses automatic runtime: `jsxImportSource: 'preact'` (configured in esbuild)
- Functional components + hooks only, no class components
- Import `h` from `preact` explicitly when needed (automatic runtime handles most cases)

### CSS

- Theming via CSS custom properties defined in `panel.css`
- Dark mode via `@media (prefers-color-scheme: dark)` — no JS-based theme toggle
- Extension UI uses DevTools-style appearance

### General

- No TypeScript — plain JS with JSDoc comments where helpful
- Target: `firefox115` (esbuild target setting)

## File Organization

| New code for...         | Goes in...                        |
|------------------------|-----------------------------------|
| UI component           | `src/panel/components/`           |
| Pure logic / algorithm | `src/lib/`                        |
| Output format          | `src/lib/formatters/`             |
| Shared constants       | `src/shared/constants.js`         |
| Background messaging   | `src/background/background.js`    |
| Locale strings         | `src/_locales/{en,de}/messages.json` |

## Key Files

- `src/shared/constants.js` — header allowlist, sensitive headers, MIME types, default options
- `src/lib/compression-engine.js` — main pipeline: filter headers → process bodies → format
- `src/lib/sensitive-data.js` — PII patterns (Bearer tokens, JWTs, API keys, passwords, secrets)
- `src/panel/panel.jsx` — root Preact app, state management, copy logic
- `esbuild.config.mjs` — build config with static asset copying plugin

## Testing

No automated test framework yet. Test manually:

1. `npm run start` — opens Firefox with extension loaded
2. Open DevTools → DevContext Bridge panel
3. Open the Network panel once (required for capture to work)
4. Navigate/interact → verify requests appear
5. Select requests → Copy → verify output
