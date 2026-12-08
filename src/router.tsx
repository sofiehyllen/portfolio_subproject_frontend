import { createBrowserRouter } from "react-router";
import Layout from "./components/layout/Layout";
import RequireAuth from "./components/RequireAuth";
import { TITLE_CATEGORIES } from "./domain/titleCategories";
import HomePage from "./pages/HomePage";
import BrowsePage from "./pages/BrowsePage";
import GenrePage from "./pages/GenrePage";
import TitlePage from "./pages/TitlePage";
import PersonPage from "./pages/PersonPage";
import SearchPage from "./pages/SearchPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProfilePage from "./pages/ProfilePage";
import RatingsPage from "./pages/RatingsPage";
import BookmarksPage from "./pages/BookmarksPage";
import NotFoundPage from "./pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },

      // Browse and genre pages: /movies, /movies/genres/:genreId, and the same
      // for /tvseries and /videogames. One component each, told which category.
      ...TITLE_CATEGORIES.flatMap((category) => [
        { path: category.path, element: <BrowsePage category={category} /> },
        { path: `${category.path}/:genreId`, element: <GenrePage category={category} /> },
      ]),

      // Single views: One title route for movies, TV series and video games alike.
      { path: "titles/:id", element: <TitlePage /> },
      { path: "persons/:id", element: <PersonPage /> },

      { path: "search", element: <SearchPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "signup", element: <SignupPage /> },

      // Requires login
      {
        element: <RequireAuth />,
        children: [
          { path: "profile", element: <ProfilePage /> },
          { path: "profile/ratings", element: <RatingsPage /> },
          { path: "profile/bookmarks", element: <BookmarksPage /> },
        ],
      },

      // Anything else, shown inside the layout so the navbar stays
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
