import type { JSX } from "react";

import { InlineCitation } from "@/components/ui/inline-citation";

export function InlineCitationSourcesDemo(): JSX.Element {
    return (
        <article className="flex w-full max-w-lg flex-col gap-3 text-sm">
            <h3 className="text-lg leading-6 font-semibold">
                Where the code lives
            </h3>
            <p>
                <InlineCitation
                    sources={[
                        {
                            url: "https://linen-ui.com/docs/installation",
                            title: "Installation",
                            description: "How to set a project up and add the first components.",
                        },
                        {
                            url: "https://linen-ui.com/docs/commands",
                            title: "Commands",
                            description: "Every command, with its options and what it writes.",
                        },
                        {
                            url: "https://linen-ui.com/docs/configuration",
                            title: "Configuration",
                            description: "What each key of linen.config.json is for.",
                        },
                    ]}
                >
                    The components are copied into your project.
                </InlineCitation>{" "}
                You read, change and commit them like the rest of your code.
            </p>
            <p>
                <InlineCitation
                    sources={[
                        {
                            url: "https://linen-ui.com/docs/styling",
                            title: "Styling & Theming",
                            description: "Which CSS variables the components use, and how to change them.",
                        },
                        {
                            url: "https://linen-ui.com/docs/elements/button",
                            title: "Button",
                            description: "Every variant and size, and the props of each part.",
                        },
                    ]}
                >
                    The look comes from the theme and from the variants.
                </InlineCitation>{" "}
                Change the theme for the whole app, and a variant for one
                component.
            </p>
        </article>
    );
}
