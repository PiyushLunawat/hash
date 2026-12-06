import { createBrowserRouter } from "react-router-dom";
import NotFoundPage from "./routes/not-found";

export const router = createBrowserRouter([
  {
    path: "/",
    lazy: async () => {
      const { default: Component } = await import("./routes/home");
      return { Component };
    },
  },
  {
    path: "/drafts",
    lazy: async () => {
      const { default: Component } = await import("./routes/drafts/index");
      return { Component };
    },
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
