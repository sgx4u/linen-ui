/**
 * The module of the SignaturePad: its Parts, arranged. A SignaturePad Node in a
 * Page document renders through it.
 */

import type { ReactElement } from "react";
import { Eraser, Undo2 } from "lucide-react";
import {
    SignaturePad,
    SignaturePadArea,
    SignaturePadClear,
    SignaturePadUndo,
    type SignaturePadLabelsType,
    type SignaturePadPropsType,
} from "../../../elements/signature-pad/react/signature-pad.js";

/**
 * The words of a `SignaturePadModule`: those of a `SignaturePad`, in its empty
 * place and on its buttons.
 */
export type SignaturePadModuleLabelsType = Partial<SignaturePadLabelsType> & {
    /**
     * Shown in the place to sign while it is empty.
     * @defaultValue `"Sign here"`
     */
    readonly placeholder?: string | undefined;
    /**
     * On the button that takes a stroke back.
     * @defaultValue `"Undo"`
     */
    readonly undo?: string | undefined;
    /**
     * On the button that clears the signature.
     * @defaultValue `"Clear"`
     */
    readonly clear?: string | undefined;
};

/** The Props of a `SignaturePadModule`: those of a `SignaturePad`, and its words. */
export type SignaturePadModulePropsType = Omit<
    SignaturePadPropsType,
    "children" | "labels"
> & {
    /**
     * The words, for an app in another language. The ones you leave out are in
     * English.
     */
    readonly labels?: SignaturePadModuleLabelsType | undefined;
};

/**
 * Renders a place to sign, with a button that takes a stroke back and one that
 * clears it. One that is `readOnly` has no buttons.
 *
 * @example
 * <SignaturePadModule label="Your signature" name="signature" required />
 * @see {@link SignaturePad} Composes the Parts by hand.
 */
export function SignaturePadModule({
    labels = {},
    ...props
}: SignaturePadModulePropsType): ReactElement {
    return (
        <SignaturePad {...props} labels={labels}>
            <SignaturePadArea placeholder={labels.placeholder} />
            {props.readOnly !== true && (
                <div className="flex flex-wrap gap-2">
                    <SignaturePadUndo>
                        <Undo2 className="size-4" aria-hidden="true" />
                        {labels.undo ?? "Undo"}
                    </SignaturePadUndo>
                    <SignaturePadClear>
                        <Eraser className="size-4" aria-hidden="true" />
                        {labels.clear ?? "Clear"}
                    </SignaturePadClear>
                </div>
            )}
        </SignaturePad>
    );
}
