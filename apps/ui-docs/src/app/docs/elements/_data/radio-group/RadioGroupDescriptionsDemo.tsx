import type { JSX } from "react";
import { BotIcon, CopyIcon, TerminalIcon } from "lucide-react";

import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";

const WAYS = [
    {
        value: "command",
        name: "With the command",
        text: "One line copies the code into your app.",
        icon: TerminalIcon,
    },
    {
        value: "agent",
        name: "With an AI agent",
        text: "Say what you need and it adds the pieces.",
        icon: BotIcon,
    },
    {
        value: "copy",
        name: "By hand",
        text: "Copy the code from the docs yourself.",
        icon: CopyIcon,
    },
];

export function RadioGroupDescriptionsDemo(): JSX.Element {
    return (
        <div className="w-full max-w-sm">
            <RadioGroup
                label="How do you add components?"
                variant="card"
                defaultValue="command"
                className="w-full"
            >
                {WAYS.map(({ value, name, text, icon: Icon }) => (
                    <RadioGroupCard
                        key={value}
                        value={value}
                        className="justify-start gap-2 px-4 text-start"
                    >
                        <Icon className="size-5 shrink-0" aria-hidden="true" />
                        <span>
                            <span className="block font-medium">{name}</span>
                            {text}
                        </span>
                    </RadioGroupCard>
                ))}
            </RadioGroup>
        </div>
    );
}
