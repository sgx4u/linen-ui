import type { JSX } from "react";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Mention, type MentionOptionType } from "@/components/ui/mention";
import { Textarea } from "@/components/ui/textarea";

import { Live, nature, Panel, Plane, Scene } from "../frame";

const ROLES: readonly MentionOptionType[] = [
    { name: "Theme Designer", job: "Colors and type", picture: 88 },
    { name: "Docs Writer", job: "Guides and examples", picture: 92 },
    { name: "Page Builder", job: "Layouts of the site", picture: 73 },
    { name: "Code Reviewer", job: "Reads every change", picture: 39 },
].map(({ name, job, picture }) => ({
    value: name,
    label: name,
    description: job,
    icon: (
        <AvatarModule
            name={name}
            src={nature(picture)}
            size="sm"
            className="shrink-0"
        />
    ),
}));

function Editor(): JSX.Element {
    return (
        <div className="p-6">
            <Panel className="w-90">
                <Mention triggers={[{ character: "@", options: ROLES }]}>
                    <Textarea label="Comment" rows={2} />
                </Mention>
            </Panel>
        </div>
    );
}

export const live = { editor: Editor };

export const actions = [
    { type: "click", target: "textarea", live: "editor" },
    {
        type: "fill",
        target: "textarea",
        live: "editor",
        value: "Looks good @",
    },
] as const;

export default function MentionScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={9} pattern="dots">
            <Plane x={600} y={390} scale={2.15}>
                <Live name="editor" width={408} height={380} />
            </Plane>
        </Scene>
    );
}
