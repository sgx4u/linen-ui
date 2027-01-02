import type { JSX } from "react";

import type { LinkedTextType } from "@/app/docs/_utils/find-links.util";

import { SiteLink } from "@/app/_components/site/SiteLink";

/** Renders a text in which the words that have a page are links to it. */
export function LinkedText({ text }: { text: LinkedTextType }): JSX.Element {
    return (
        <>
            {text.map((piece, index) =>
                piece.href === undefined ? (
                    piece.text
                ) : (
                    <SiteLink
                        key={index}
                        href={piece.href}
                        className="inline rounded-md bg-secondary-light px-1 text-sm whitespace-normal text-secondary-dark"
                    >
                        {piece.text}
                    </SiteLink>
                ),
            )}
        </>
    );
}
