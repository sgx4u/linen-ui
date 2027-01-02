import type { SearchIndexType } from "@/app/_components/search/search.type";

import { ELEMENTS, ELEMENT_CATEGORIES } from "@/app/docs/_data/elements.data";
import { FIRST_GUIDE, GUIDES } from "@/app/docs/_data/guides.data";
import { ELEMENTS_TITLE, sidebarData } from "@/app/docs/_data/sidebar.data";
import { URLS } from "@/constants/url.constant";
import { loadDocsElement } from "@/app/docs/elements/_data/load-docs-element.util";
import {
    GENERAL_KEY,
    getApiId,
    getApiTables,
} from "@/app/docs/_utils/element-source.util";
import {
    type PageBlockType,
    readPageBlocks,
} from "@/app/docs/_utils/page-blocks.util";

/** Gives each heading of a page with the text under it. */
function toSections(
    blocks: Array<PageBlockType>,
): SearchIndexType["pages"][number]["sections"] {
    return blocks.flatMap((block, index) => {
        if (block.type !== "heading" || block.id === "") return [];

        const rest = blocks.slice(index + 1);
        const end = rest.findIndex(({ type }) => type === "heading");
        const text = rest
            .slice(0, end === -1 ? undefined : end)
            .map((one) => one.text)
            .filter((one) => !one.startsWith("```"))
            .join(" ")
            .replaceAll(/\]\([^)]*\)|[*[|]/g, "");

        return [{ id: block.id, title: block.text, text }];
    });
}

/** Lists the pages of the sidebar with their sections. */
async function getPages(): Promise<SearchIndexType["pages"]> {
    const items = sidebarData
        .filter(({ title }) => title !== ELEMENTS_TITLE)
        .flatMap((group) =>
            group.items.map((item) => ({ ...item, group: group.title })),
        );

    return Promise.all(
        items.map(async ({ title, href, group }) => {
            const name = href.slice(URLS.DOCS.length + 1) || FIRST_GUIDE;
            const guide = await GUIDES[name]?.();

            return {
                title,
                group,
                href,
                sections:
                    guide === undefined
                        ? []
                        : toSections(await readPageBlocks(guide.default)),
            };
        }),
    );
}

/** Lists the elements in the order of the categories. */
async function getElements(): Promise<SearchIndexType["elements"]> {
    const elements = ELEMENT_CATEGORIES.flatMap((category) =>
        ELEMENTS.filter((element) => element.category === category),
    );

    return Promise.all(
        elements.map(async (element) => {
            const docs = await loadDocsElement(element.slug);

            return {
                ...element,
                examples: [
                    ...(docs?.examples ?? []),
                    ...(docs?.modules ?? []),
                ].map(({ title }) => title),
                api: getApiTables(element.slug, docs?.api ?? []).map(
                    ({ name, rows }) => ({
                        name,
                        id: getApiId(name),
                        keys: rows
                            .map(({ key }) => key)
                            .filter((key) => key !== GENERAL_KEY),
                    }),
                ),
            };
        }),
    );
}

/** Gives what the search looks through. It is built once, with the website. */
export async function GET(): Promise<Response> {
    const [pages, elements] = await Promise.all([getPages(), getElements()]);

    return Response.json({ pages, elements } satisfies SearchIndexType);
}
