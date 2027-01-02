import type { JSX } from "react";
import { useEffect } from "react";

import { Toaster, type ToastInputType, toasts } from "@/components/ui/toast";

import { Live, Plane, Scene } from "../frame";

const MESSAGES: readonly ToastInputType[] = [
    {
        title: "Theme saved",
        description: "Every page uses it now.",
        status: "info",
    },
    {
        title: "You changed this file",
        description: "It was left as it is.",
        status: "warn",
    },
    {
        title: "Release notes deleted",
        description: "You can still bring it back.",
        action: { label: "Undo", onClick: () => undefined },
    },
    {
        title: "Component added",
        description: "The file is in your project now.",
        status: "success",
    },
];

function Messages(): JSX.Element {
    useEffect(() => {
        if (toasts.list().length > 0) return;
        for (const message of MESSAGES)
            toasts.add({ ...message, duration: 600_000 });
    }, []);

    return <Toaster position="bottom-center" />;
}

export const live = { messages: Messages };

export const actions = [
    { type: "hover", target: "[data-slot=toast] >> nth=-1", live: "messages" },
    { type: "wait", value: "600" },
] as const;

export default function ToastScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={10} pattern="grid">
            <Plane x={600} y={318} scale={1.78} rotate={7}>
                <Live name="messages" width={420} height={400} />
            </Plane>
        </Scene>
    );
}
