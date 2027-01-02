import "server-only";

import type { ReactNode } from "react";
import type { Metadata } from "next";

type GuideModuleType = {
    default: () => ReactNode | Promise<ReactNode>;
    metadata: Metadata;
};

/** The first page of the documentation has no name in its address. */
export const FIRST_GUIDE = "get-started";

/** The pages that are mostly text, by the end of their address. */
export const GUIDES: Record<string, () => Promise<GuideModuleType>> = {
    [FIRST_GUIDE]: () => import("../page"),
    installation: () => import("../installation/page"),
    nextjs: () => import("../nextjs/page"),
    vite: () => import("../vite/page"),
    monorepo: () => import("../monorepo/page"),
    "from-shadcn": () => import("../from-shadcn/page"),
    commands: () => import("../commands/page"),
    configuration: () => import("../configuration/page"),
    styling: () => import("../styling/page"),
    colors: () => import("../colors/page"),
    theme: () => import("../theme/page"),
    "which-component": () => import("../which-component/page"),
    "design-guide": () => import("../design-guide/page"),
    motion: () => import("../motion/page"),
    "ai-tools": () => import("../ai-tools/page"),
    "agent-pages": () => import("../agent-pages/page"),
    "dark-mode": () => import("../dark-mode/page"),
    "right-to-left": () => import("../right-to-left/page"),
    forms: () => import("../forms/page"),
    accessibility: () => import("../accessibility/page"),
    faq: () => import("../faq/page"),
    contributing: () => import("../contributing/page"),
};
