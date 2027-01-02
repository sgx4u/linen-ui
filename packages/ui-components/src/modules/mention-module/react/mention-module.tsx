/**
 * The module of the Mention: a text field with its options. A Mention Node in a
 * Page document renders through it.
 */

import type { ReactElement } from "react";
import { optionsOf } from "linen-ui/react";
import { mentionProps } from "../../../elements/mention/core/mention-definition.js";
import {
    Mention,
    type MentionLabelsType,
    type MentionOptionType,
} from "../../../elements/mention/react/mention.js";
import {
    Textarea,
    type TextareaPropsType,
} from "../../../elements/textarea/react/textarea.js";

/** The Props of a `MentionModule`: those of its Textarea, and what it offers. */
export type MentionModulePropsType = TextareaPropsType & {
    /**
     * What it offers. One that is only a string is both the value and the
     * words, and one given twice is one option.
     */
    readonly options: readonly (string | MentionOptionType)[];
    /**
     * The character that opens the list.
     * @defaultValue `"@"`
     */
    readonly character?: string | undefined;
    /** The words of the list. */
    readonly labels?: Partial<MentionLabelsType> | undefined;
};

/**
 * Renders a text field that offers its options after a character.
 *
 * @example
 * <MentionModule label="Comment" options={["Designer", "Developer"]} />
 * @see {@link Mention} Wraps a field of yours, with more than one character.
 */
export function MentionModule({
    options,
    character = mentionProps.character.default,
    labels,
    ...field
}: MentionModulePropsType): ReactElement {
    return (
        <Mention
            triggers={[
                { character, options: optionsOf([...new Set(options)]) },
            ]}
            labels={labels}
        >
            <Textarea {...field} />
        </Mention>
    );
}
