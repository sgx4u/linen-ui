import type { JSX } from "react";
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";

const MODES = [
    { value: "light", name: "Light", icon: SunIcon },
    { value: "dark", name: "Dark", icon: MoonIcon },
    { value: "system", name: "System", icon: MonitorIcon },
];

export function RadioGroupCardsDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm">
            <RadioGroup
                label="Appearance"
                variant="card"
                orientation="horizontal"
                defaultValue="dark"
                className="grid grid-cols-3"
            >
                {MODES.map(({ value, name, icon: Icon }) => (
                    <RadioGroupCard
                        key={value}
                        value={value}
                        className="flex-col gap-1.5 py-4"
                    >
                        <Icon className="size-5" aria-hidden="true" />
                        {name}
                    </RadioGroupCard>
                ))}
            </RadioGroup>
        </div>
    );
}
