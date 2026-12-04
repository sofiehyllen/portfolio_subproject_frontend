import { RouterProvider } from "react-router";
import { router } from "./router";

/**
 * The root of the app. App-wide providers (for example the logged-in user)
 * go here, around the router, so every page can use them.
 */
function App() {
  return <RouterProvider router={router} />;
}

export default App;
