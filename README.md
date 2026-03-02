# DevContext Bridge

A Firefox DevTools extension that captures, compresses, and formats HTTP request/response pairs — ready to paste into AI coding assistants.

## The Problem

Debugging with AI assistants typically requires manually copying URLs, headers, request bodies, and response bodies — **4 separate copy operations per request**. Alternatively, exporting HAR files produces ~3000 lines of JSON for just 2 requests, most of it irrelevant noise.

DevContext Bridge solves this by capturing requests directly from DevTools, stripping noise, and producing a compact, AI-friendly summary you can copy with one click.

## Features

- **Automatic Capture** — intercepts requests via DevTools Network API
- **Smart Filtering** — filter by HTTP method, status code range, or URL pattern
- **Compression** — strips irrelevant headers (keeps only a curated allowlist), truncates large bodies
- **PII Masking** — automatically masks Bearer tokens, JWTs, API keys, passwords, and secrets
- **One-Click Copy** — compressed output goes to clipboard in one click
- **Text & JSON Format** — choose human-readable text or structured JSON output
- **Internationalization** — full German and English UI via `browser.i18n`
- **Dark Mode** — respects system preference via `prefers-color-scheme`

## Output Example

For 2 API requests, instead of ~3000 lines of raw HAR, you get:

```
--- Request 1 ---
POST /api/users?role=admin -> 201
Request Headers:
  content-type: application/json
  authorization: Bearer [MASKED]
Request Body (application/json):
{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
Response Headers:
  content-type: application/json
Response Body (application/json):
{
  "id": 42,
  "name": "Jane Doe",
  "created_at": "2025-01-15T10:30:00Z"
}

--- Request 2 ---
GET /api/users/42 -> 200
Request Headers:
  accept: application/json
  authorization: Bearer [MASKED]
Response Headers:
  content-type: application/json
  cache-control: max-age=60
Response Body (application/json):
{
  "id": 42,
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```

## Installation

### Prerequisites

- Firefox 115+
- Node.js (for building)

### Build

```bash
npm install
npm run build
```

### Load in Firefox

1. Open `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select `dist/manifest.json`

## Development

```bash
npm run start    # watch + auto-reload via web-ext
npm run build    # single production build
npm run watch    # esbuild watch without web-ext
```

### Project Structure

```
src/
├── _locales/
│   ├── de/messages.json
│   └── en/messages.json
├── background/
│   └── background.js          # Event page (Phase 2+ stub)
├── devtools/
│   ├── devtools.html
│   └── devtools.js            # Creates the DevTools panel
├── lib/
│   ├── har-parser.js          # HAR entry → normalized request
│   ├── request-capture.js     # DevTools network listener
│   ├── sensitive-data.js      # PII detection & masking
│   ├── compression-engine.js  # Header filtering, body processing
│   └── formatters/
│       ├── text-formatter.js  # Human-readable text output
│       └── json-formatter.js  # Structured JSON output
├── panel/
│   ├── panel.html
│   ├── panel.css              # Theming via CSS custom properties
│   ├── panel.jsx              # Main Preact app
│   └── components/
│       ├── Toolbar.jsx        # Copy, clear, format & options
│       ├── FilterBar.jsx      # Method, status, URL filters
│       ├── RequestList.jsx    # Request table with selection
│       └── OutputPreview.jsx  # Compressed output display
├── shared/
│   └── constants.js           # Header allowlist, MIME types, defaults
└── manifest.json
```

## Usage

1. Open DevTools (F12) on any page
2. **Important:** Open the Network panel at least once (activates `onRequestFinished`)
3. Switch to the **DevContext Bridge** tab
4. Browse/interact with the page — requests appear in real-time
5. Filter and select the requests relevant to your bug
6. Choose Text or JSON format, adjust options as needed
7. Click **Copy** — paste directly into your AI assistant

## Architecture

```
Capture → Normalize → Compress → Format → Clipboard
```

- **Capture** (`request-capture.js`) — listens to `devtools.network.onRequestFinished`, fetches response body for text MIME types
- **Normalize** (`har-parser.js`) — converts HAR entries to a clean internal format
- **Compress** (`compression-engine.js`) — filters headers, truncates bodies, masks PII
- **Format** (`text-formatter.js` / `json-formatter.js`) — produces the final output string

`src/lib/` and `src/shared/` have **zero DOM or Preact dependencies** — they are pure logic modules designed for reuse in the Phase 3 MCP server.

## Roadmap

| Phase | Description |
|-------|-------------|
| **Phase 1 (MVP)** | Capture, compress, copy — *current* |
| **Phase 2** | Request archive & session persistence |
| **Phase 3** | MCP Server — AI tools query requests directly |
| **Phase 4** | TBD |

## License

MIT
