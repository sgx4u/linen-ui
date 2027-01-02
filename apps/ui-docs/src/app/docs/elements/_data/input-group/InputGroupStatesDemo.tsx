import type { JSX } from "react";
import {
    CircleAlertIcon,
    CircleCheckIcon,
    LinkIcon,
    TriangleAlertIcon,
} from "lucide-react";

import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const STATES = [
    {
        state: "success",
        value: "/docs/first-steps",
        text: "The page is there.",
        icon: CircleCheckIcon,
        color: "text-success-dark",
    },
    {
        state: "warn",
        value: "/docs/old-start",
        text: "This link leads to another page.",
        icon: TriangleAlertIcon,
        color: "text-warn-dark",
    },
    {
        state: "danger",
        value: "/docs/fist-steps",
        text: "There is no page at this link.",
        icon: CircleAlertIcon,
        color: "text-danger-dark",
    },
] as const;

export function InputGroupStatesDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm space-y-4">
            {STATES.map(({ state, value, text, icon: Icon, color }) => (
                <div key={state} className="space-y-1.5">
                    <InputGroup state={state}>
                        <InputGroupAddon>
                            <LinkIcon className="size-4" aria-hidden="true" />
                        </InputGroupAddon>
                        <InputGroupInput
                            name={`input-group-${state}`}
                            aria-label="Link"
                            aria-describedby={`input-group-${state}-text`}
                            aria-invalid={state === "danger" || undefined}
                            defaultValue={value}
                        />
                        <InputGroupAddon place="end">
                            <Icon
                                className={`size-4 ${color}`}
                                aria-hidden="true"
                            />
                        </InputGroupAddon>
                    </InputGroup>
                    <p
                        id={`input-group-${state}-text`}
                        className={`text-sm ${color}`}
                    >
                        {text}
                    </p>
                </div>
            ))}
        </div>
    );
}
