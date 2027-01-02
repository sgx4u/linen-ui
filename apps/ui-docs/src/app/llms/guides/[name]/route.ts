import { GUIDES } from "@/app/docs/_data/guides.data";
import { getGuideMarkdown } from "@/app/docs/_utils/guide-markdown.util";

/** Lists the text of every guide, so each is built once. */
export function generateStaticParams(): Array<{ name: string }> {
    return Object.keys(GUIDES).map((name) => ({ name }));
}

/**
 * Gives a guide as Markdown. It is read at the address of the page with `.md` at
 * its end, which `next.config.ts` brings here.
 */
export async function GET(
    _request: Request,
    { params }: { params: Promise<{ name: string }> },
): Promise<Response> {
    const text = await getGuideMarkdown((await params).name);
    if (text === undefined) return new Response("Not found", { status: 404 });

    return new Response(text, {
        headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
}
