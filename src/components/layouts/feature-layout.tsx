import { Outlet } from "react-router-dom";
import { FeaturePanel } from "./feature-panel";

/** Wraps every feature page (drafts, live, …) and adds the slide-out pages panel. */
export default function FeatureLayout() {
  return (
    <>
      <Outlet />
      <FeaturePanel />
    </>
  );
}
