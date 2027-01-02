import type { JSX } from "react";

import { InlineCitation } from "@/components/ui/inline-citation";
import { Link } from "@/components/ui/link";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

const SOURCES = {
    commands: {
        url: "https://linen-ui.com/docs/commands",
        title: "Commands",
        description: "Every command, with its options and what it writes.",
    },
    configuration: {
        url: "https://linen-ui.com/docs/configuration",
        title: "Configuration",
        description: "What each key of linen.config.json is for.",
    },
    styling: {
        url: "https://linen-ui.com/docs/styling",
        title: "Styling & Theming",
        description: "Which CSS variables the components use, and how to change them.",
    },
};

export function InlineCitationNumbersDemo(): JSX.Element {
    return (
        <article className="flex w-full max-w-lg flex-col gap-3 text-sm">
            <h3 className="text-lg leading-6 font-semibold">
                From an empty project to a first page
            </h3>
            <p>
                Add each element by its name.
                <InlineCitation label="1" sources={[SOURCES.commands]} /> Its
                files go to the folder you chose.
                <InlineCitation
                    label="2"
                    sources={[SOURCES.configuration]}
                />{" "}
                Then set your colors once, for all of them.
                <InlineCitation label="3" sources={[SOURCES.styling]} />
            </p>
            <div className="border-t pt-3">
                <p className="font-medium">Sources</p>
                <ol className="list-decimal space-y-2 ps-5">
                    {Object.values(SOURCES).map(({ url, title }) => (
                        <li key={url}>
                            <Link href={url} target="_blank">
                                {title}{" "}
                                <VisuallyHidden>
                                    (opens in a new tab)
                                </VisuallyHidden>
                            </Link>
                        </li>
                    ))}
                </ol>
            </div>
        </article>
    );
}
