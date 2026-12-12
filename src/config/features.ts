import { RiFileTextLine, RiLiveLine, type RemixiconComponentType } from "@remixicon/react";
import { paths } from "./paths";

export interface Feature {
  name: string;
  href: string;
  icon: RemixiconComponentType;
}

/** Every feature page, in the order the home page and the side panel list them. */
export const features: Feature[] = [
  { name: "drafts", href: paths.drafts.root.getHref(), icon: RiFileTextLine },
  { name: "live", href: paths.live.getHref(), icon: RiLiveLine },
];
