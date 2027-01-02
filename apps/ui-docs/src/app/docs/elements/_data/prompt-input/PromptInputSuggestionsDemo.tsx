"use client";

import { useRef, useState, type JSX } from "react";
import { BugIcon, FlaskConicalIcon, PaletteIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    PromptInput,
    PromptInputActions,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";

const SUGGESTIONS = [
    {
        name: "Make a theme",
        icon: PaletteIcon,
        text: "Make a calm green theme with soft corners.",
    },
    {
        name: "Write a test",
        icon: FlaskConicalIcon,
        text: "Write a test for the Button component.",
    },
    {
        name: "Fix a bug",
        icon: BugIcon,
        text: "Find out why the Dialog does not close.",
    },
];

export function PromptInputSuggestionsDemo(): JSX.Element {
    const [text, setText] = useState("");
    const field = useRef<HTMLTextAreaElement>(null);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <PromptInput
                value={text}
                onSend={() => setText("")}
                onValueChange={setText}
            >
                <PromptInputText ref={field} placeholder="Ask anything" />
                <PromptInputActions>
                    <PromptInputSend />
                </PromptInputActions>
            </PromptInput>
            <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map(({ name, icon: Icon, text: suggestion }) => (
                    <Button
                        key={name}
                        size="sm"
                        variant="outline"
                        className="rounded-full max-mobile:px-2"
                        onClick={() => {
                            setText(suggestion);
                            field.current?.focus();
                        }}
                    >
                        <Icon
                            className="max-mobile:hidden"
                            aria-hidden="true"
                        />
                        {name}
                    </Button>
                ))}
            </div>
        </div>
    );
}
