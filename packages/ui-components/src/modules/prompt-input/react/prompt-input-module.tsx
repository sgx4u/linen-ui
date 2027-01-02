/**
 * A whole PromptInput. A PromptInput Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import { safeUrl } from "linen-ui/react";
import { promptInputProps } from "../core/prompt-input-definition.js";
import {
    PromptInput,
    PromptInputActions,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
    type PromptInputPropsType,
} from "./prompt-input.js";

/** The words of the Parts of a `PromptInputModule`. */
export type PromptInputModuleLabelsType = {
    /**
     * The name of the list of files.
     * @defaultValue `"Attached files"`
     */
    readonly files?: string | undefined;
    /**
     * The first word of the name of each remove button, before the file name.
     * @defaultValue `"Remove"`
     */
    readonly remove?: string | undefined;
    /**
     * The name of the button that opens the window to choose files.
     * @defaultValue `"Attach files"`
     */
    readonly attach?: string | undefined;
    /**
     * The name of the button that sends the message.
     * @defaultValue `"Send"`
     */
    readonly send?: string | undefined;
    /**
     * The name of that button while it stops a reply.
     * @defaultValue `"Stop"`
     */
    readonly stop?: string | undefined;
    /**
     * What a screen reader hears while a reply is on its way and cannot be
     * stopped.
     * @defaultValue `"Sending"`
     */
    readonly sending?: string | undefined;
};

/** The Props of a `PromptInputModule`: those of a `PromptInput`, and of its Parts. */
export type PromptInputModulePropsType = Omit<
    PromptInputPropsType,
    "action" | "method" | "name" | "children"
> & {
    /**
     * The accessible name of the field.
     * @defaultValue `"Message"`
     */
    readonly label?: string | undefined;
    /** What the empty field shows. */
    readonly placeholder?: string | undefined;
    /**
     * The name the words are sent under.
     * @defaultValue `"message"`
     */
    readonly name?: string | undefined;
    /** Where the browser sends the words. A URL that can run script is left out. */
    readonly action?: string | undefined;
    /**
     * How the browser sends them: `post` or `get`.
     * @defaultValue `"post"`
     */
    readonly method?: "post" | "get" | undefined;
    /** The other words of its Parts, for another language. */
    readonly labels?: PromptInputModuleLabelsType | undefined;
};

/**
 * Renders the field for a message with its buttons. Files can be attached only
 * without an `action`, because the browser sends the words alone.
 *
 * @example
 * <PromptInputModule placeholder="Ask anything" onSend={({ text }) => ask(text)} />
 * @see {@link PromptInput} Composes the Parts by hand.
 */
export function PromptInputModule({
    label = promptInputProps.label.default,
    placeholder,
    name = promptInputProps.name.default,
    action,
    method = promptInputProps.method.default,
    labels = {},
    "aria-label": ariaLabel = label,
    ...props
}: PromptInputModulePropsType): ReactElement {
    return (
        <PromptInput
            {...props}
            action={safeUrl(action, "action")}
            method={method}
        >
            <PromptInputFiles
                aria-label={labels.files}
                removeLabel={labels.remove}
            />
            <PromptInputText
                aria-label={ariaLabel}
                name={name}
                placeholder={placeholder}
            />
            <PromptInputActions>
                {action === undefined ? (
                    <PromptInputAttach aria-label={labels.attach} />
                ) : null}
                <PromptInputSend
                    aria-label={labels.send}
                    stopLabel={labels.stop}
                    loadingLabel={labels.sending}
                />
            </PromptInputActions>
        </PromptInput>
    );
}
