import { Fragment } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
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


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />

          {/* Browse and genre pages: /movies, /movies/:genreId, and the same
          for /series and /games. One component each, told which category. */}
          {TITLE_CATEGORIES.map((category) => (
            <Fragment key={category.path}>
              <Route path={category.path} element={<BrowsePage category={category} />} />
              <Route path={`${category.path}/:genreId`} element={<GenrePage category={category} />} />
            </Fragment>
          ))}

          {/* Title and person pages: /titles/:id and /persons/:id. One component each. */}
          <Route path="titles/:id" element={<TitlePage />} />
          <Route path="persons/:id" element={<PersonPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />

          {/* Profile pages: /profile, /profile/ratings and /profile/bookmarks. All require login. */}
          <Route element={<RequireAuth />}>
            <Route path="profile" element={<ProfilePage />} />
            <Route path="profile/ratings" element={<RatingsPage />} />
            <Route path="profile/bookmarks" element={<BookmarksPage />} />
          </Route>
      
          {/* Anything else, shown inside the layout so the navbar stays */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;