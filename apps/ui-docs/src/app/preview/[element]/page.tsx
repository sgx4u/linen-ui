import { type JSX, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ELEMENTS } from "@/app/docs/_data/elements.data";
import { Demo } from "@/app/docs/elements/_data/Demo";
import { loadDocsElement } from "@/app/docs/elements/_data/load-docs-element.util";
import { PreviewDemo } from "../_components/PreviewDemo";

export const metadata: Metadata = {
    title: "Preview",
    robots: { index: false },
};

/** The whole page depends on the element, so a frame shows it once it is loaded. */
export const instant = false;

/** Lists the elements with a page. */
export function generateStaticParams(): Array<{ element: string }> {
    return ELEMENTS.map(({ slug }) => ({ element: slug }));
}

/**
 * Renders one demo of an element alone, for the frame that shows it on another
 * screen. The browser reads which one from the address, such as
 * `/preview/button?demo=ButtonSizesDemo`, so an element needs one page only.
 */
export default async function PreviewPage({
    params,
}: {
    params: Promise<{ element: string }>;
}): Promise<JSX.Element> {
    const { element } = await params;
    const docs = await loadDocsElement(element);
    if (docs === undefined) return notFound();

    const demos = [docs.demo, ...docs.examples, ...docs.modules].map(
        ({ file, wrap }) => {
            const demo = <Demo element={element} file={file} />;
            return [file.replace(/\.tsx$/, ""), wrap?.(demo) ?? demo] as const;
        },
    );

    return (
        <main className="flex min-h-dvh items-center justify-center p-4 text-sm">
            <Suspense>
                <PreviewDemo demos={Object.fromEntries(demos)} />
            </Suspense>
        </main>
    );
}
