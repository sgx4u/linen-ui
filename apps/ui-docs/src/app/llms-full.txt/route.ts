import { ELEMENTS } from "@/app/docs/_data/elements.data";
import { GUIDES } from "@/app/docs/_data/guides.data";
import { getElementMarkdown } from "@/app/docs/_utils/element-markdown.util";
import { getGuideMarkdown } from "@/app/docs/_utils/guide-markdown.util";

/** Gives every guide and every element as one Markdown text for AI tools. */
export async function GET(): Promise<Response> {
    const texts = await Promise.all([
        ...Object.keys(GUIDES).map(getGuideMarkdown),
        ...ELEMENTS.map(({ slug }) => getElementMarkdown(slug)),
    ]);

    return new Response(texts.join("\n---\n\n"), {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
}
