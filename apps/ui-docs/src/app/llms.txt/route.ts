import { URLS } from "@/constants/url.constant";
import { ELEMENT_CATEGORIES, ELEMENTS } from "@/app/docs/_data/elements.data";
import { FIRST_GUIDE, GUIDES } from "@/app/docs/_data/guides.data";
import { ELEMENTS_TITLE, sidebarData } from "@/app/docs/_data/sidebar.data";

/** Lists every page for AI tools, in the format of llmstxt.org. */
export function GET(): Response {
    const pages = sidebarData
        .filter(({ title }) => title !== ELEMENTS_TITLE)
        .flatMap(({ items }) => items)
        .map(({ title, href }) => {
            const name = href.replace(URLS.DOCS, "").slice(1) || FIRST_GUIDE;
            return `- [${title}](${href}${name in GUIDES ? ".md" : ""})`;
        });
    const elements = ELEMENT_CATEGORIES.flatMap((category) => [
        `## ${category}`,
        ELEMENTS.filter((element) => element.category === category)
            .map(
                ({ slug, title, description }) =>
                    `- [${title}](${URLS.DOCS}/elements/${slug}.md): ${description}`,
            )
            .join("\n"),
    ]);

    const text = [
        "# linen-ui",
        "> A UI library for people and AI agents. A command copies the source of each component into your project, so you own it and can change it.",
        [
            "- Set a project up: `npx linen-ui@latest init`",
            "- Add components: `npx linen-ui@latest add button card`",
            "- Find a component: `npx linen-ui@latest search date`",
            "- Read the props of a component: `npx linen-ui@latest docs button`",
            "- Serve all of this to an AI coding tool: `npx linen-ui@latest mcp`",
        ].join("\n"),
        `- [Every guide and component in one file](${URLS.BASE}/llms-full.txt)`,
        "## Guides",
        pages.join("\n"),
        ...elements,
    ].join("\n\n");

    return new Response(`${text}\n`, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
}
