"use client";

import { useState, type JSX } from "react";
import {
    BotIcon,
    BrainIcon,
    LayersIcon,
    RotateCcwIcon,
    SlidersHorizontalIcon,
    ZapIcon,
    type LucideIcon,
} from "lucide-react";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    PromptInput,
    PromptInputActions,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";

/** What can be chosen in one menu: a name, and a few words about it. */
type ChoicesType = readonly (readonly [string, string])[];

const MODELS: ChoicesType = [
    ["SGX4U Pro", "For most work"],
    ["SGX4U Deep", "For hard problems"],
    ["SGX4U Mini", "For short answers"],
];
const OLDER_MODELS: ChoicesType = [
    ["SGX4U Pro 1", "Until June"],
    ["SGX4U Mini 1", "Until June"],
];
const EFFORTS: ChoicesType = [
    ["Low", "Answers at once"],
    ["Medium", "Thinks a little"],
    ["High", "Thinks longer"],
    ["Max", "Takes its time"],
];
const CONTEXTS: ChoicesType = [
    ["200K", "A few files"],
    ["500K", "A small project"],
    ["1M", "A large project"],
];
const SPEEDS: ChoicesType = [
    ["Off", "Standard price"],
    ["On", "Quicker, costs more"],
];

const DEFAULTS = {
    model: "SGX4U Pro",
    effort: "Medium",
    context: "200K",
    fastMode: "Off",
};

/** Shows what a menu is for, and what is chosen in it. */
function Setting({
    icon: Icon,
    name,
    value,
}: {
    readonly icon: LucideIcon;
    readonly name: string;
    readonly value: string;
}): JSX.Element {
    return (
        <span className="flex flex-1 items-center gap-2">
            <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
            {name}
            <DropdownMenuShortcut>{value}</DropdownMenuShortcut>
        </span>
    );
}

/** Shows the choices of one menu. One of them is chosen. */
function Choices({
    label,
    choices,
    value,
    onValueChange,
}: {
    /** The name over them. */
    readonly label: string;
    readonly choices: ChoicesType;
    readonly value: string;
    /** Runs with the new choice. */
    readonly onValueChange: (value: string) => void;
}): JSX.Element {
    return (
        <DropdownMenuRadioGroup
            label={label}
            value={value}
            onValueChange={onValueChange}
        >
            {choices.map(([name, hint]) => (
                <DropdownMenuRadioItem key={name} value={name}>
                    {name}
                    <DropdownMenuShortcut>{hint}</DropdownMenuShortcut>
                </DropdownMenuRadioItem>
            ))}
        </DropdownMenuRadioGroup>
    );
}

export function PromptInputModelDemo(): JSX.Element {
    const [settings, setSettings] = useState(DEFAULTS);
    const { model, effort, context, fastMode } = settings;

    /** Changes some of the settings. */
    const change = (next: Partial<typeof DEFAULTS>): void => {
        setSettings({ ...settings, ...next });
    };
    /** Changes the model, from either list of them. */
    const changeModel = (next: string): void => {
        change({ model: next });
    };

    return (
        <PromptInput className="max-w-md">
            <PromptInputFiles />
            <PromptInputText placeholder="Ask anything" />
            <PromptInputActions>
                <PromptInputAttach />
                <DropdownMenu>
                    <DropdownMenuTrigger
                        size="sm"
                        variant="ghost"
                        className="ms-auto text-muted-foreground"
                    >
                        {fastMode === "On" ? (
                            <ZapIcon role="img" aria-label="Fast mode" />
                        ) : (
                            <SlidersHorizontalIcon aria-hidden="true" />
                        )}
                        {model}
                        <span className="max-[22rem]:hidden">· {effort}</span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60">
                        <DropdownMenuSub
                            label={
                                <Setting
                                    icon={BotIcon}
                                    name="Model"
                                    value={model}
                                />
                            }
                        >
                            <Choices
                                label="Model"
                                choices={MODELS}
                                value={model}
                                onValueChange={changeModel}
                            />
                            <DropdownMenuSeparator />
                            <DropdownMenuSub label="Older models">
                                <Choices
                                    label="Older models"
                                    choices={OLDER_MODELS}
                                    value={model}
                                    onValueChange={changeModel}
                                />
                            </DropdownMenuSub>
                        </DropdownMenuSub>
                        <DropdownMenuSub
                            label={
                                <Setting
                                    icon={BrainIcon}
                                    name="Effort"
                                    value={effort}
                                />
                            }
                        >
                            <Choices
                                label="Effort"
                                choices={EFFORTS}
                                value={effort}
                                onValueChange={(next) => {
                                    change({ effort: next });
                                }}
                            />
                        </DropdownMenuSub>
                        <DropdownMenuSub
                            label={
                                <Setting
                                    icon={LayersIcon}
                                    name="Context"
                                    value={context}
                                />
                            }
                        >
                            <DropdownMenuLabel>
                                82K of {context} used
                            </DropdownMenuLabel>
                            <Choices
                                label="Context"
                                choices={CONTEXTS}
                                value={context}
                                onValueChange={(next) => {
                                    change({ context: next });
                                }}
                            />
                        </DropdownMenuSub>
                        <DropdownMenuSub
                            label={
                                <Setting
                                    icon={ZapIcon}
                                    name="Fast mode"
                                    value={fastMode}
                                />
                            }
                        >
                            <Choices
                                label="Fast mode"
                                choices={SPEEDS}
                                value={fastMode}
                                onValueChange={(next) => {
                                    change({ fastMode: next });
                                }}
                            />
                        </DropdownMenuSub>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            disabled={settings === DEFAULTS}
                            onSelect={() => {
                                setSettings(DEFAULTS);
                            }}
                        >
                            <RotateCcwIcon
                                className="size-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                            Reset to defaults
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <PromptInputSend className="ms-0" />
            </PromptInputActions>
        </PromptInput>
    );
}
