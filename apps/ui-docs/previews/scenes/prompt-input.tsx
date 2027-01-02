import type { JSX } from "react";
import { BookOpenIcon, FlaskConicalIcon, PaletteIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    PromptInput,
    PromptInputActions,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";
import { Toggle } from "@/components/ui/toggle";

import { Cursor, FLOAT_SHADOW, Plane, Scene } from "../frame";

const PREVIEW = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#6366f1"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><path fill="url(#a)" d="M0 0h80v80H0z"/><circle cx="56" cy="24" r="9" fill="#fff"/><path fill="#fff" opacity=".5" d="M0 62 26 38l18 16 12-10 24 20v16H0z"/></svg>';

const FILES = [
    new File([PREVIEW], "theme-preview.svg", { type: "image/svg+xml" }),
    new File(["added button\n".repeat(60)], "build-log.txt", {
        type: "text/plain",
    }),
];

export default function PromptInputScene(): JSX.Element {
    return (
        <Scene tone={10} toneEnd={2} pattern="rings">
            <Plane x={600} y={300} scale={2.35}>
                <PromptInput
                    defaultFiles={FILES}
                    defaultValue="Make a calm green theme with soft corners."
                    className={`w-110 ${FLOAT_SHADOW}`}
                >
                    <PromptInputFiles />
                    <PromptInputText aria-label="Prompt" />
                    <PromptInputActions>
                        <PromptInputAttach />
                        <Toggle
                            size="sm"
                            variant="secondary-light"
                            className="rounded-full px-3"
                            defaultPressed
                            aria-label="Docs"
                        >
                            <BookOpenIcon className="size-4" />
                            Docs
                        </Toggle>
                        <PromptInputSend />
                    </PromptInputActions>
                </PromptInput>
            </Plane>
            <Plane x={600} y={595} scale={1.8}>
                <div className="flex gap-2">
                    <Button variant="outline" className="rounded-full">
                        <PaletteIcon /> Make a theme
                    </Button>
                    <Button variant="outline" className="rounded-full">
                        <FlaskConicalIcon /> Write a test
                    </Button>
                </div>
            </Plane>
            <Cursor x={1073} y={456} />
        </Scene>
    );
}
