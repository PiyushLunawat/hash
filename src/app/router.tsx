import FeatureLayout from "@/components/layouts/feature-layout";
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
    // Feature pages share the slide-out pages panel
    element: <FeatureLayout />,
    children: [
      {
        path: "/drafts",
        lazy: async () => {
          const { default: Component } = await import("./routes/drafts/index");
          return { Component };
        },
      },
      {
        path: "/live",
        lazy: async () => {
          const { default: Component } = await import("./routes/live");
          return { Component };
        },
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
