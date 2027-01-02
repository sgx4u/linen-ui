import "server-only";

import { URLS } from "@/constants/url.constant";
import { FIRST_GUIDE, GUIDES } from "../_data/guides.data";
import { readPageBlocks, toMarkdown } from "./page-blocks.util";

/** The address of a guide, by its name. */
function getGuideAddress(name: string): string {
    return name === FIRST_GUIDE ? URLS.DOCS : `${URLS.DOCS}/${name}`;
}

/** A guide as one Markdown text, or nothing for another name. */
export async function getGuideMarkdown(
    name: string,
): Promise<string | undefined> {
    const guide = Object.hasOwn(GUIDES, name)
        ? await GUIDES[name]?.()
        : undefined;
    if (guide === undefined) return undefined;

    return `${toMarkdown(await readPageBlocks(guide.default))}\n\nPage: ${getGuideAddress(name)}\n`;
}
