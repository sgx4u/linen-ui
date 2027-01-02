import type { JSX } from "react";

import { InputGroupAddon } from "@/components/ui/input-group";
import {
    PromptInput,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
} from "@/components/ui/prompt-input";

export function PromptInputOneLineDemo(): JSX.Element {
    return (
        <PromptInput className="max-w-md">
            <PromptInputFiles />
            <InputGroupAddon place="start" className="self-end pb-1.5">
                <PromptInputAttach />
            </InputGroupAddon>
            <PromptInputText
                placeholder="Ask anything"
                className="min-h-11 py-3"
            />
            <InputGroupAddon place="end" className="self-end pb-1.5">
                <PromptInputSend />
            </InputGroupAddon>
        </PromptInput>
    );
}
