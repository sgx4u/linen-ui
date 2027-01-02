import type { JSX } from "react";

import { InlineCitation } from "@/components/ui/inline-citation";

export function InlineCitationQuoteDemo(): JSX.Element {
    return (
        <article className="flex w-full max-w-lg flex-col gap-3 text-sm">
            <h3 className="text-lg leading-6 font-semibold">
                A theme of your own
            </h3>
            <p>
                <InlineCitation
                    sources={[
                        {
                            url: "https://linen-ui.com/docs/styling",
                            title: "Styling & Theming",
                            description: "The modification guide",
                            quote: "As long as you are not changing the variable name, you can update the value of the variable and everything will work as expected.",
                        },
                    ]}
                >
                    To change a color, give its variable a new value.
                </InlineCitation>{" "}
                The variables are in your globals.css file.
            </p>
            <p>
                The font is yours too.{" "}
                <InlineCitation
                    sources={[
                        {
                            url: "https://linen-ui.com/docs/styling",
                            title: "Styling & Theming",
                            description: "The modification guide",
                            quote: "The theme does not choose a font.",
                        },
                    ]}
                >
                    The components use the font your project loads.
                </InlineCitation>{" "}
                Set it once in the same file.
            </p>
        </article>
    );
}
