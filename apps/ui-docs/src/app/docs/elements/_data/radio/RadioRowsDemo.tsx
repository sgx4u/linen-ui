import type { JSX } from "react";
import { FlaskConicalIcon, MoonStarIcon, ShieldCheckIcon } from "lucide-react";

import { Radio } from "@/components/ui/radio";

const CHANNELS = [
    {
        value: "stable",
        name: "Stable",
        text: "Tested and ready for your users.",
        icon: ShieldCheckIcon,
    },
    {
        value: "beta",
        name: "Beta",
        text: "New components, a bit early.",
        icon: FlaskConicalIcon,
    },
    {
        value: "nightly",
        name: "Nightly",
        text: "New every day. It can break.",
        icon: MoonStarIcon,
    },
];

export function RadioRowsDemo(): JSX.Element {
    return (
        <fieldset className="w-full max-w-md">
            <legend className="sr-only">Release channel</legend>
            <div className="divide-y overflow-hidden rounded-xl border">
                {CHANNELS.map(({ value, name, text, icon: Icon }) => (
                    <label
                        key={value}
                        className="flex cursor-pointer items-center gap-2 p-3 transition-colors hover:bg-muted-accent has-checked:bg-muted-light"
                    >
                        <Icon className="size-5 shrink-0" aria-hidden="true" />
                        <span className="min-w-0 flex-1 text-sm">
                            <span className="block font-medium">{name}</span>
                            {text}
                        </span>
                        <Radio
                            name="channel"
                            value={value}
                            defaultChecked={value === "stable"}
                        />
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
