# Movie App – Frontend (CITP Subproject 3)

Single-page React application for the CITP movie application. It runs in the browser and talks to the REST API from Subproject 2 ([portfolio_subproject_backend](https://github.com/sofiehyllen/portfolio_subproject_backend/tree/group-32-changes-for-subproject-3)) and to The Movie Database (TMDB) for pictures of persons.

**Stack:** React 19, TypeScript, Vite, React Bootstrap / Bootstrap 5.

## Getting started
 
Requires Node.js, a running backend and a TMDB API key.
 
```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:5173
```
 
| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend, e.g. `http://localhost:3000` |
| `VITE_TMDB_API_KEY` | Personal TMDB API key |
 
The backend only accepts requests from the origin in its `CORS_ORIGIN` (default `http://localhost:5173`), since the login cookie is sent cross-origin.
 
## Scripts
 
| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | Run ESLint |

## Architecture

The code is split into three layers, arranged *layer first* as in the backend. The UI always works with domain models, never with the backend's DTOs. Operations with rules, several requests or errors the user must see go through a service in `domain/services/`. Plain reads skip the service: the component calls `api/` directly and maps the result with `domain/mappers.ts`.

```
src/
├── pages/, components/   Presentation: views and reusable UI parts
├── domain/               Models, mappers from backend DTOs, services with business rules
└── api/                  Data access: all requests to the backend and TMDB
```

### Presentation – `src/pages/`, `src/components/`, `src/auth/`, `src/hooks/`
 
What the user sees and interacts with. It renders domain models; the only backend types it uses are request parameters from `api/contracts.ts`.
 
| Path | Purpose |
| --- | --- |
| `main.tsx`, `App.tsx` | Entry point. Mounts the app inside `AuthProvider` and defines the routes. |
| `pages/` | One component per route (home, browse, genre, title, person, search, login, signup, profile, ratings, bookmarks, not found). A page puts components together into a whole screen. |
| `components/` | Reusable UI parts, grouped by resource (e.g. `titles/`, `persons/`, `search/`), plus shared `common/`, `forms/` and `layout/` parts. |
| `components/RequireAuth.tsx` | Guards the profile routes and redirects to `/login` when nobody is logged in. |
| `auth/` | `AuthProvider` and `useAuth()`: who is logged in, shared with the whole app. UI state only; the backend checks the token on every request. |
| `hooks/` | Keep the page number and sorting in the URL, so refresh, back and shared links show the same list. |
 
### Business logic – `src/domain/`
 
The frontend's own understanding of the data. It shields the UI from the backend's format, so a change in the API only has to be handled here.
 
| Path | Purpose |
| --- | --- |
| `models.ts` | Defines the data as the UI needs it, e.g. a title with a plain id and a flat rating. |
| `mappers.ts` | Translates backend responses into models, and models into request bodies. The single point where the backend's format and the frontend's format meet. |
| `uri.ts` | Turns the backend's resource URIs into ids for the frontend's routes. Used only by the mappers. |
| `services/auth.ts`, `services/users.ts` | Who is logged in, login, logout, signup, profile and password changes, and deleting the account. They turn status codes into what the UI needs: a 401 means nobody is logged in, and a refused login or signup becomes an error the form can show (e.g. `LoginError`). |
| `services/bookmarks.ts`, `services/ratings.ts` | Whether the user has bookmarked a title or person or rated a title, and changing it. A 404 from the backend means "no", not an error. |
| `services/titles.ts`, `services/persons.ts` | Operations that take several requests or combine the backend and TMDB: posters the backend lacks, backdrops, person photos, and the home page's top picks and lead actors. |
| `errorMessages.ts` | Turns any failed request into a message the user can read, so no status code or backend message reaches the screen. Used by `components/common/ErrorMessage.tsx`. |
| `paging.ts` | Converts between the UI's page numbers and the backend's offset/limit. |
| `validation.ts` | Form validation rules, copied from the backend, for feedback before submitting. |
| `titleCategories.ts` | Movies, TV series and video games: URL segment, `titleType` filter and genres, and looking up a genre from the URL. |
| `formatting.ts` | Turns backend values into display text, e.g. `tvMiniSeries` into "TV Mini Series". |
 
### Data access – `src/api/`
 
The only place that communicates with the outside world. It knows the endpoints and formats, so the rest of the app does not have to.
 
| Path | Purpose |
| --- | --- |
| `http.ts` | Common way of talking to the backend, so the login cookie, errors and 401s are handled the same way for every request. |
| `contracts.ts` | Describes what the backend sends and accepts: a copy of the backend's DTOs. The two projects do not share the file, so a change to the API must be copied here by hand; the compiler then points out every place in the frontend that has to follow. |
| `titles.ts`, `persons.ts`, `words.ts` | Titles, persons and related words, including search. |
| `auth.ts`, `users.ts` | Login, logout, the current user, and the user's account. |
| `ratings.ts`, `bookmarks.ts`, `searchHistory.ts` | The logged-in user's ratings, bookmarks and search history. |
| `tmdb.ts` | Access to TMDB, used for pictures of persons and for posters the backend lacks. |
 
### Examples
 
A plain read goes straight to `api/`:
 
```
TitlesGrid (component)
  → getTitles()             api/titles.ts      fetch from backend
  → toPage(dto, toTitle)    domain/mappers.ts  translate to models
  ← renders the titles
```
 
An operation with rules goes through a service:
 
```
LoginPage (page)
  → useAuth().login()       auth/AuthProvider.tsx
    → login()               domain/services/auth.ts  turns 401 into LoginError
      → login(), getMe()    api/auth.ts              fetch from backend
      → toUser(dto)         domain/mappers.ts        translate to model
  ← shows the error, or sends the user back where they came from
```
 