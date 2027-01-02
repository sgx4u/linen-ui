/**
 * A CommandModule in a Dialog, which a shortcut such as Control and K opens.
 */

import { useState, type ReactElement } from "react";
import { cn } from "linen-ui";
import { useValue } from "linen-ui/react";
import {
    DialogContent,
    type DialogContentPropsType,
} from "../../../elements/dialog/react/dialog-parts.js";
import { Dialog } from "../../../elements/dialog/react/dialog.js";
import { KeyboardShortcut } from "../../../elements/keyboard-shortcut/react/keyboard-shortcut.js";
import {
    CommandModule,
    type CommandModulePropsType,
} from "./command-module.js";

/**
 * The Props of a `CommandDialogModule`: those of a `CommandModule`, and when it
 * is open.
 */
export type CommandDialogModulePropsType = Omit<
    CommandModulePropsType,
    "className"
> & {
    /** Whether it is open. Giving it controls the `CommandDialogModule`. */
    readonly open?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /**
     * The keys that open it, as those of a KeyboardShortcut.
     * @defaultValue `"mod+k"`
     */
    readonly keys?: string | undefined;
    /** More Props for the box of the Dialog. */
    readonly contentProps?: DialogContentPropsType | undefined;
};

/**
 * Renders a Command in a Dialog that `keys` open from anywhere on the page.
 * Taking an action closes it, and the search is empty each time it opens.
 *
 * @example
 * <CommandDialogModule
 *     label="Commands"
 *     options={options}
 *     onSelect={({ value }) => run(value)}
 * />
 * @see CommandModule, the search field and the list alone.
 */
export function CommandDialogModule({
    open: openProp,
    onOpenChange,
    keys = "mod+k",
    onSelect,
    contentProps,
    ...props
}: CommandDialogModulePropsType): ReactElement {
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: false,
        onChange: onOpenChange,
    });
    const [wasOpen, setWasOpen] = useState(false);
    /** How many times it was opened. */
    const [opening, setOpening] = useState(0);
    if (open !== wasOpen) {
        setWasOpen(open);
        if (open) setOpening(opening + 1);
    }

    return (
        <>
            <KeyboardShortcut
                hidden
                allowInFields
                keys={keys}
                onTrigger={() => {
                    setOpen(!open);
                }}
            />
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    aria-label={props.label}
                    {...contentProps}
                    className={cn("p-0", contentProps?.className)}
                >
                    {/* It stays while the Dialog fades out, and the next opening
                        starts afresh. */}
                    {opening > 0 && (
                        <CommandModule
                            key={opening}
                            {...props}
                            onSelect={(option) => {
                                setOpen(false);
                                onSelect?.(option);
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
