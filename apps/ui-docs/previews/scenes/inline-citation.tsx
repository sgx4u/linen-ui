import type { JSX } from "react";

import { InlineCitation } from "@/components/ui/inline-citation";

import { Cursor, Live, Panel, Plane, Scene } from "../frame";

const SOURCES = [
    {
        url: "https://linen-ui.com/docs/elements/dialog",
        title: "Dialog",
        description: "The sizes, the variants and the props of each part.",
    },
    {
        url: "https://linen-ui.com/docs/styling",
        title: "Styling & Theming",
        description: "Which CSS variables the components use.",
    },
];

function Article(): JSX.Element {
    return (
        <article className="h-full bg-card p-6 text-lg leading-8">
            <p>
                When a dialog opens, focus moves into it. When it closes, focus
                goes back. <InlineCitation sources={SOURCES} />
            </p>
        </article>
    );
}

export const live = { article: Article };

export const actions = [
    { type: "click", target: "button", live: "article" },
    { type: "wait", value: "500" },
] as const;

export default function InlineCitationScene(): JSX.Element {
    return (
        <Scene tone={3} toneEnd={10} pattern="grid">
            <Plane x={600} y={340} scale={2.2}>
                <Panel className="overflow-hidden p-0">
                    <Live name="article" width={450} height={270} />
                </Panel>
            </Plane>
            <Cursor x={975} y={205} />
        </Scene>
    );
}
