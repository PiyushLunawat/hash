import { ErrorBoundary, MainErrorFallback } from "@/components/errors/error-boundary";
import { Suspense } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "./router";

export function AppProvider() {
  return (
    <ErrorBoundary FallbackComponent={MainErrorFallback}>
      <Suspense>
        <RouterProvider router={router} />
      </Suspense>
    </ErrorBoundary>
  );
}
