import type { JSX } from "react";

import { Image } from "@/components/ui/image";
import { InlineCitation } from "@/components/ui/inline-citation";
import { URLS } from "@/constants/url.constant";

export function InlineCitationDefaultDemo(): JSX.Element {
    return (
        <article className="flex w-full max-w-xl flex-col gap-3">
            <Image
                src={`${URLS.IMAGE_URLS.NATURE}/87.webp`}
                alt="Marble in cream and gold"
                className="h-40 w-full rounded-xl mobile:h-48"
                loading="eager"
            />
            <h3 className="text-lg leading-6 font-semibold">
                A dialog that everyone can use
            </h3>
            <p>
                When a dialog opens, keyboard focus moves into it. When it
                closes, focus goes back to the button that opened it.{" "}
                <InlineCitation
                    sources={[
                        {
                            url: "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/",
                            title: "Dialog (Modal) Pattern",
                            description: "The keys and the roles of a dialog that covers the page.",
                        },
                        {
                            url: "https://linen-ui.com/docs/elements/dialog",
                            title: "Dialog",
                            description: "The sizes, the variants and the props of each part.",
                        },
                    ]}
                />
            </p>
            <p>
                The browser can do a part of this work for you, with an element
                of its own.{" "}
                <InlineCitation
                    sources={[
                        {
                            url: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog",
                            title: "The dialog element",
                            description: "How to open and close it, with examples.",
                        },
                    ]}
                />
            </p>
        </article>
    );
}
