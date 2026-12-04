# Movie App – Frontend (CITP Subproject 3)

Single-page React application for the CITP movie application. It runs in the browser and talks to the REST API from Subproject 2 ([portfolio_subproject_backend](https://github.com/sofiehyllen/portfolio_subproject_backend)) and to The Movie Database (TMDB) for pictures of persons.

**Stack:** React 19, TypeScript, Vite, React Bootstrap / Bootstrap 5.

## Architecture

The frontend is split into three layers and each layer uses only the layer below it. The folders are arranged *layer first*, the same choice as in the backend.

```
Presentation     src/pages/, src/components/
      │
Business logic   src/domain/
      │
Data access      src/api/
      │
   Backend REST API  ·  TMDB API
```

### Presentation – `src/pages/`, `src/components/`
 
What the user sees and interacts with. This layer only works with the frontend's own models and knows nothing about the backend.
 
| Path | Purpose |
| --- | --- |
| `main.tsx`, `App.tsx` | Entry point. Mounts the application and decides which page is shown. |
| `pages/` | One component per view the user can navigate to (home, login, not found). A page puts components together into a whole screen. |
| `components/` | Reusable UI parts, grouped by resource (e.g. `components/titles/`), so the same list or card can appear on several pages. |
 
### Business logic – `src/domain/`
 
The frontend's own understanding of the data. It shields the UI from the backend's format, so a change in the API only has to be handled here.
 
| Path | Purpose |
| --- | --- |
| `models.ts` | Defines the data as the UI needs it, e.g. a title with a plain id and a flat rating. |
| `mappers.ts` | Translates backend responses into models. The single point where the backend's format and the frontend's format meet. |
| `uri.ts` | Turns the backend's resource URIs into ids that can be used in the frontend's own routes. |
| `services/` | The operations the UI can ask for, e.g. "list titles". Components call these instead of talking to the backend. |
 
### Data access – `src/api/`
 
The only place that communicates with the outside world. It knows the backend's endpoints and formats, so the rest of the app does not have to.
 
| Path | Purpose |
| --- | --- |
| `http.ts` | Common way of talking to the backend, so login cookies, errors and responses are handled the same way for every request. |
| `contracts.ts` | Describes what the backend sends, mirroring the backend's DTOs. Keeps the two projects in agreement. |
| `titles.ts`, `persons.ts` | Access to movies and people. |
| `ratings.ts`, `bookmarks.ts` | Access to the logged-in user's ratings and bookmarks. |
| `tmdb.ts` | Access to TMDB, used for pictures of persons that the backend does not have. |

### Example: listing titles
 
```
TitlesList (component)
  → listTitles()            domain/services/titles.ts
    → getTitles()           api/titles.ts      fetch from backend
    → toPage(dto, toTitle)  domain/mappers.ts  translate to models
  ← renders the titles
```