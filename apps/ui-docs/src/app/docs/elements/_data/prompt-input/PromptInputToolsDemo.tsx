"use client";

import { useState, type JSX } from "react";
import { BookOpenIcon, BrainIcon, PaletteIcon } from "lucide-react";

import {
    PromptInput,
    PromptInputActions,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";
import { Toggle } from "@/components/ui/toggle";

const TOOLS = [
    { name: "Docs", icon: BookOpenIcon },
    { name: "Theme", icon: PaletteIcon },
    { name: "Think", icon: BrainIcon },
];

export function PromptInputToolsDemo(): JSX.Element {
    const [active, setActive] = useState<readonly string[]>(["Docs"]);

    return (
        <PromptInput className="max-w-md">
            <PromptInputFiles />
            <PromptInputText placeholder="Ask about a component" />
            <PromptInputActions>
                <PromptInputAttach />
                {TOOLS.map(({ name, icon: Icon }) => (
                    <Toggle
                        key={name}
                        size="sm"
                        variant="secondary-light"
                        className="rounded-full mobile:px-3"
                        aria-label={name}
                        pressed={active.includes(name)}
                        onPressedChange={(isOn) =>
                            setActive(
                                isOn
                                    ? [...active, name]
                                    : active.filter((one) => one !== name),
                            )
                        }
                    >
                        <Icon className="size-4" aria-hidden="true" />
                        <span className="max-mobile:hidden">{name}</span>
                    </Toggle>
                ))}
                <PromptInputSend />
            </PromptInputActions>
        </PromptInput>
    );
}
