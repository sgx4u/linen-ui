import type { NavLinksType } from "./nav-links.type";

import { URLS } from "@/constants/url.constant";

export const navLinks: NavLinksType = {
    title: "MAIN",
    items: [
        { href: URLS.HOME, match: "/", title: "Home" },
        { href: URLS.DOCS, match: "/docs", title: "Docs" },
        {
            href: `${URLS.DOCS}/components`,
            match: "/docs/components",
            title: "Components",
        },
        {
            href: `${URLS.DOCS}/theme`,
            match: "/docs/theme",
            title: "Theme Builder",
        },
    ],
};
