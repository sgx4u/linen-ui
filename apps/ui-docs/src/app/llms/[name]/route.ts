import { ELEMENTS } from "@/app/docs/_data/elements.data";
import { getElementMarkdown } from "@/app/docs/_utils/element-markdown.util";

/** Lists the text of every element, so each is built once. */
export function generateStaticParams(): Array<{ name: string }> {
    return ELEMENTS.map(({ slug }) => ({ name: slug }));
}

/**
 * Gives the page of an element as Markdown. It is read at the address of the
 * page with `.md` at its end, which `next.config.ts` brings here.
 */
export async function GET(
    _request: Request,
    { params }: { params: Promise<{ name: string }> },
): Promise<Response> {
    const text = await getElementMarkdown((await params).name);
    if (text === undefined) return new Response("Not found", { status: 404 });

    return new Response(text, {
        headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
}
