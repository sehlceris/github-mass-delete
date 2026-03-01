# GitHub Mass Delete

Bulk repository management tool. Browse all your GitHub repos with metadata, inspect READMEs and folder structures, and bulk-delete selected repos — faster than the GitHub UI.

## Usage

### Hosted

Visit https://sehlceris.github.io/github-mass-delete

### Local Serving

Requires a local HTTP server since the app uses ES modules. Install and run with [serve](https://www.npmjs.com/package/serve):

```
npx serve .
```

Then open the URL shown (typically `http://localhost:3000`).

You'll need a GitHub Personal Access Token with `repo` and `delete_repo` scopes. The app provides a direct link to create one. Token can optionally be persisted in localStorage.

## Restoring Accidentally Deleted Repositories

You may be able to restore accidentally deleted repositories within a short time period.
See:

- https://docs.github.com/en/repositories/creating-and-managing-repositories/restoring-a-deleted-repository
- https://github.com/settings/deleted_repositories

## Features

- Paginated fetch of all owned repositories
- Sortable table with metadata: language, stars, forks, created/pushed dates, size
- Filter by visibility (public/private)
- Expandable accordion per repo with tabs: rendered README, file tree, detailed info
- Bulk select and delete with typed confirmation ("DELETE") and per-repo progress

## Architecture

Single-page app — plain HTML, vanilla JS (ES modules), no framework, no build step.

```
index.html                 App shell
css/
  styles.css               Imports all CSS modules
  base.css                 Variables, reset, layout, buttons, shared
  auth.css                 Token form
  toolbar.css              Bulk actions bar, sort/filter
  repo-list.css            Table rows, badges
  repo-detail.css          Accordion, README rendering, file tree
  modal.css                Delete confirmation, progress bar
  responsive.css           Mobile breakpoints
js/
  app.js                   Entry point — wires modules together, state subscriber
  api.js                   GitHub REST API client (fetch repos, README, tree, delete)
  state.js                 Reactive state store with subscribe(listener) pattern
  utils.js                 Date/size formatting helpers
  ui/
    tokenForm.js           Token input, localStorage persistence, logout
    toolbar.js             Select all/deselect, delete button, sort/filter controls
    repoList.js            Repo table rendering, checkbox selection, accordion toggle
    repoDetail.js          Lazy-loads README + file tree on expand, caches results
    modal.js               Delete confirmation modal, sequential delete with progress
```

### Key design decisions

- **ES modules (`<script type="module">`)** — native browser support, requires HTTP server
- **Reactive state** — `state.js` holds all app state; UI modules subscribe and re-render on changes
- **Lazy loading** — README and file tree only fetched when a repo's accordion opens, then cached
- **Sequential deletes** — repos deleted one at a time to avoid GitHub API rate limits, with per-repo progress feedback
- **No dependencies** — zero npm packages, no build tooling
