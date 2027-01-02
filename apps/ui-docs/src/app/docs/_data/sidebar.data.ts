import type { NavLinksType } from "@/app/_components/navigation/nav-links.type";

import { URLS } from "@/constants/url.constant";
import {
    ELEMENT_CATEGORIES,
    type ElementInfoType,
    ELEMENTS,
} from "./elements.data";

/** The title of the group with the elements. */
export const ELEMENTS_TITLE = "ELEMENTS";

/** The link to the page of an element. */
function toLink({
    slug,
    title,
}: ElementInfoType): NavLinksType["items"][number] {
    return {
        href: `${URLS.DOCS}/elements/${slug}`,
        match: `/${slug}`,
        title,
    };
}

/** The groups of the sidebar and the links in each. */
export const sidebarData: Array<NavLinksType> = [
    {
        title: "INTRODUCTION",
        items: [
            { title: "Get Started", href: `${URLS.DOCS}`, match: "/docs" },
            {
                title: "Components",
                href: `${URLS.DOCS}/components`,
                match: "/components",
            },
            {
                title: "Roadmap",
                href: `${URLS.DOCS}/roadmap`,
                match: "/roadmap",
            },
            {
                title: "Releases",
                href: `${URLS.DOCS}/releases`,
                match: "/releases",
            },
            {
                title: "Contributing",
                href: `${URLS.DOCS}/contributing`,
                match: "/contributing",
            },
        ],
    },
    {
        title: "SETUP",
        items: [
            {
                title: "Installation",
                href: `${URLS.DOCS}/installation`,
                match: "/installation",
            },
            {
                title: "Next.js",
                href: `${URLS.DOCS}/nextjs`,
                match: "/nextjs",
            },
            {
                title: "Vite",
                href: `${URLS.DOCS}/vite`,
                match: "/vite",
            },
            {
                title: "Monorepo",
                href: `${URLS.DOCS}/monorepo`,
                match: "/monorepo",
            },
            {
                title: "Commands",
                href: `${URLS.DOCS}/commands`,
                match: "/commands",
            },
            {
                title: "Configuration",
                href: `${URLS.DOCS}/configuration`,
                match: "/configuration",
            },
            {
                title: "Styling",
                href: `${URLS.DOCS}/styling`,
                match: "/styling",
            },
            {
                title: "Colors",
                href: `${URLS.DOCS}/colors`,
                match: "/colors",
            },
            {
                title: "Theme Builder",
                href: `${URLS.DOCS}/theme`,
                match: "/theme",
            },
        ],
    },
    {
        title: "GUIDES",
        items: [
            {
                title: "Which Component",
                href: `${URLS.DOCS}/which-component`,
                match: "/which-component",
            },
            {
                title: "Design Guide",
                href: `${URLS.DOCS}/design-guide`,
                match: "/design-guide",
            },
            {
                title: "Motion and Effects",
                href: `${URLS.DOCS}/motion`,
                match: "/motion",
            },
            {
                title: "AI Tools",
                href: `${URLS.DOCS}/ai-tools`,
                match: "/ai-tools",
            },
            {
                title: "AI Agent Pages",
                href: `${URLS.DOCS}/agent-pages`,
                match: "/agent-pages",
            },
            {
                title: "Dark Mode",
                href: `${URLS.DOCS}/dark-mode`,
                match: "/dark-mode",
            },
            {
                title: "Right to Left",
                href: `${URLS.DOCS}/right-to-left`,
                match: "/right-to-left",
            },
            {
                title: "Forms",
                href: `${URLS.DOCS}/forms`,
                match: "/forms",
            },
            {
                title: "Accessibility",
                href: `${URLS.DOCS}/accessibility`,
                match: "/accessibility",
            },
            {
                title: "From shadcn/ui",
                href: `${URLS.DOCS}/from-shadcn`,
                match: "/from-shadcn",
            },
            {
                title: "FAQ",
                href: `${URLS.DOCS}/faq`,
                match: "/faq",
            },
        ],
    },
    {
        title: ELEMENTS_TITLE,
        items: ELEMENTS.map(toLink),
    },
    {
        title: "MIXED",
        items: [
            { title: "Cards", href: `${URLS.DOCS}/cards`, match: "/cards" },
        ],
    },
];

/** The links to the elements by category, as on the Components page. */
export const elementGroups: Array<NavLinksType> = ELEMENT_CATEGORIES.map(
    (category) => ({
        title: category,
        items: ELEMENTS.filter((element) => element.category === category).map(
            toLink,
        ),
    }),
);
