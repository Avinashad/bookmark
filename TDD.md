# Technical Design Document — PHQ Bookmark Manager

## 1. Overview

A single-page Angular application that allows users to save, edit, delete, and
browse URL bookmarks. Bookmarks are persisted in the browser's `localStorage`
so no back-end is required.

---

## 2. Architecture

### 2.1 Technology Stack

| Layer      | Choice                      | Rationale                                      |
|------------|-----------------------------|------------------------------------------------|
| Framework  | Angular 17+ (standalone)    | Removes `NgModule` boilerplate; ships signals  |
| State      | Angular Signals             | Fine-grained reactivity without RxJS stores    |
| Forms      | Angular Reactive Forms      | Synchronous + async validation in one pipeline |
| Routing    | Angular Router              | Hash-free HTML5 routing; two routes            |
| Styling    | SCSS + CSS custom properties| Component-scoped styles; single token source   |
| Persistence| `localStorage`              | Zero-infrastructure; acceptable for a take-home|

### 2.2 Module Map

```
src/app/
├── app.ts / app.html          Root shell — hosts <router-outlet>
├── app.routes.ts              Route declarations
├── models/
│   └── bookmark.model.ts      Bookmark interface (id, url, label, createdAt)
├── services/
│   └── bookmark.service.ts    CRUD + duplicate check; signal-backed state
├── components/
│   ├── bookmark-form/         Add / edit form with async URL validation
│   ├── bookmark-list/         Paginated list; delegates to bookmark-item
│   └── bookmark-item/         Single row — edit / delete actions
├── pages/
│   ├── overview/              Main page: form + list composed together
│   └── results/               Confirmation page shown after adding
├── shared/
│   ├── card/                  Visual card wrapper (host-element styling)
│   └── pagination/            Page-number controls; emits pageChange
└── utils/validators/
    └── url.validator.ts       Format validator + async reachability check
```

---

## 3. Key Design Decisions

### 3.1 Signal-based State

`BookmarkService` holds a single `signal<Bookmark[]>` and exposes a read-only
view. Components subscribe reactively with no manual `subscribe()` calls.
`linkedSignal` in `BookmarkList` resets the current page to 1 whenever the
list length changes (add or delete), while still accepting manual page
navigation via `.set()`.

### 3.2 Form Validation Pipeline

The URL field has a two-stage validator:

1. **Synchronous** — `urlFormatValidator` rejects values that do not match the
   expected URL pattern.
2. **Async** — `checkUrlExists` issues a `HEAD` request (5-second timeout) and
   warns when the server is unreachable, but does not block saving so that
   intranet or offline URLs remain usable.

RxJS operators `debounceTime(500)` and `distinctUntilChanged()` prevent a
network call on every keystroke.

### 3.3 Edit Flow

`OverviewComponent` owns the `editTarget` signal. It passes the target down to
`BookmarkForm` (input) and the target's `id` down to `BookmarkList` (for row
highlighting). This keeps state in one place and avoids sibling communication
through a shared service.

### 3.4 CSS Token System

All colours, radii, and font stacks are defined as CSS custom properties in
`src/styles.scss`. Component stylesheets reference only these tokens — no
hard-coded values — making a theme swap a single-file change.

### 3.5 Routing

| Path       | Component          | Purpose                              |
|------------|--------------------|--------------------------------------|
| `/`        | `OverviewComponent`| List + form                          |
| `/results` | `ResultsComponent` | Post-add confirmation; reads nav state|
| `**`       | redirect → `/`     | Unknown paths fall back to overview  |

---

## 4. Data Flow

```
User types URL
  → FormControl.valueChanges
    → debounce / distinctUntilChanged
      → urlFormatValidator (sync)
        → checkUrlExists (async HEAD request)
          → urlControl.setErrors / urlUnreachable signal

User submits
  → BookmarkService.add(url, label)
    → signal updated → localStorage written
      → Router.navigate('/results', { state: { url } })

User edits / deletes
  → BookmarkService.update / delete
    → signal updated → localStorage written
      → all computed signals (paged, totalPages) re-evaluate automatically
```

---

## 5. Limitations

### 5.1 Persistence
`localStorage` is browser-scoped and tab-scoped. Bookmarks are not synced
across devices or browsers.

### 5.2 URL Reachability Check
The `HEAD` request is subject to CORS restrictions. Many servers block
cross-origin HEAD requests, so a successful reachability check does not
guarantee the URL is valid, and a failed check does not mean it is broken.
The UI communicates this with a warning rather than a hard block.

### 5.3 No Authentication
There is no user model. Any person with access to the browser can read or
modify the stored bookmarks.

### 5.4 Storage Quota
`localStorage` is capped at ~5 MB per origin. A very large number of bookmarks
with long URLs could approach this limit; no quota-exceeded error handling is
implemented.

### 5.5 Results Page State
`ResultsComponent` reads the submitted URL from Angular Router's navigation
state, which is lost on a hard refresh. The page degrades gracefully (shows a
generic message), but the URL is no longer displayed.

### 5.6 No Server-side Rendering
The app is a pure client-side SPA. Deep-linking to `/results` requires the
web server to serve `index.html` for all paths; the default Angular dev server
handles this, but production deployments need explicit fallback configuration.

---

## 6. Style Guide Compliance

The codebase targets the Google HTML/CSS Style Guide and Google JavaScript
Style Guide. Key conventions enforced:

- 2-space indentation in all TypeScript and HTML files
- `const`/`let` only — no `var`
- Single quotes for string literals
- 80-column line limit (regex split with `new RegExp(...)` where required)
- Alphabetically ordered CSS declarations in all SCSS files
- No hard-coded hex colours in component stylesheets; values live in
  `src/styles.scss` as CSS custom properties
- Semantic HTML elements (`<main>`, `<section>`, `<nav>`, `<ul>`)
- `rel="noopener noreferrer"` on all external anchor tags
