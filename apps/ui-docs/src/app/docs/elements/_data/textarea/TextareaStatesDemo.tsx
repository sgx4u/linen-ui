import type { JSX } from "react";

import { Textarea } from "@/components/ui/textarea";

const states = [
    {
        state: "none",
        label: "None",
        text: "Buttons now have round corners.",
    },
    {
        state: "success",
        label: "Success",
        text: "Buttons now have round corners, and so do the cards.",
    },
    {
        state: "warn",
        label: "Warning",
        text: "BUTTONS NOW HAVE ROUND CORNERS!",
    },
    { state: "danger", label: "Danger", text: "Btns r round" },
] as const;

export function TextareaStatesDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-2xl gap-4 mobile:grid-cols-2">
            {states.map(({ state, label, text }) => (
                <Textarea
                    key={state}
                    label={label}
                    defaultValue={text}
                    state={state}
                />
            ))}
        </div>
    );
}
