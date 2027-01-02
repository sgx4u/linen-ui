/** The ButtonModule: one Button for each common job, chosen by its `variant`. */

import type { ReactElement } from "react";
import { cn } from "linen-ui";
import type { ButtonVariantType } from "../../../elements/button/core/button-definition.js";
import { buttonModuleProps } from "../core/button-module-definition.js";
import type { ButtonMotionType } from "../core/button-motion.js";
import { buttonIcons } from "./button-icons.js";
import {
    LoadingButton,
    type LoadingButtonPropsType,
} from "./loading-button.js";
import {
    ProgressButton,
    type ProgressButtonPropsType,
} from "./progress-button.js";

/** What every Variant has: the look, which a Button calls its `variant`. */
type LookPropsType = {
    /**
     * The look, one of the Variants of a Button, such as `outline`. Without it,
     * `cancel` is `ghost` and `delete` is `danger`.
     * @defaultValue `"primary"`
     */
    readonly buttonVariant?: ButtonVariantType;
};

/** The Props of a ButtonModule: its `variant`, and those that go with it. */
export type ButtonModulePropsType = LookPropsType &
    (
        | (Omit<LoadingButtonPropsType, "variant" | "motion"> & {
              /**
               * What it is for. `loading` shows a loader and `progress` a bar while
               * the work of `onClick` runs. `copy` copies its `text`. The others have
               * an icon that moves while the work runs, or once on a press: such as
               * `download`, `send`, `save`, `search`, `cart` and `delete`. `cancel` is
               * quiet. Each but `cancel` ends with a tick when the work went well.
               * @defaultValue `"loading"`
               */
              readonly variant?: "loading" | ButtonMotionType;
          })
        | (Omit<ProgressButtonPropsType, "variant"> & {
              readonly variant: "progress";
          })
        | (Omit<LoadingButtonPropsType, "variant" | "motion"> & {
              readonly variant: "copy";
              /**
               * The text that `copy` copies. `onClick` runs after, so its event is
               * over. An empty one copies nothing, and no tick shows.
               */
              readonly text: string;
          })
    );

/** What each Variant has when the app does not say otherwise. */
const presets = {
    loading: {},
    copy: { label: "Copy", doneLabel: "Copied" },
    download: { label: "Download", doneLabel: "Downloaded" },
    upload: { label: "Upload", doneLabel: "Uploaded" },
    refresh: { label: "Refresh", doneLabel: "Refreshed" },
    send: { label: "Send", doneLabel: "Sent" },
    save: { label: "Save", doneLabel: "Saved" },
    edit: { label: "Edit", doneLabel: "Edited" },
    add: { label: "Add", doneLabel: "Added" },
    search: { label: "Search", doneLabel: "Search is done" },
    share: { label: "Share", doneLabel: "Shared" },
    print: { label: "Print", doneLabel: "Printed" },
    notify: { label: "Notify me", doneLabel: "You will be notified" },
    cart: { label: "Add to cart", doneLabel: "Added to the cart" },
    pay: { label: "Pay", doneLabel: "Paid" },
    next: { label: "Continue", doneLabel: "Done" },
    logout: { label: "Log out", doneLabel: "Logged out" },
    delete: { label: "Delete", doneLabel: "Deleted", variant: "danger" },
    cancel: { label: "Cancel", variant: "ghost", done: false },
} as const;

/** Gives the Props without those that are `undefined`, which would hide a preset. */
function given<Props extends object>(props: Props): Props {
    return Object.fromEntries(
        Object.entries(props).filter(([, value]) => value !== undefined),
    ) as Props;
}

/**
 * Gives the Props without those of another Variant. The types allow none, but a
 * Node of a Page document has the default of every Prop.
 */
function ownProps(
    props: Omit<ButtonModulePropsType, "buttonVariant">,
): ButtonModulePropsType {
    const others =
        props.variant === "progress"
            ? ["text"]
            : [
                  "progressWidth",
                  "progressLabel",
                  ...(props.variant === "copy" ? [] : ["text"]),
              ];

    return Object.fromEntries(
        Object.entries(props).filter(([name]) => !others.includes(name)),
    ) as ButtonModulePropsType;
}

/**
 * Renders a Button for a common job. Each Variant keeps its name and its focus while
 * its work runs, and takes no second Press meanwhile.
 *
 * All but `loading` and `progress` bring their words and their icon. `label` and
 * `icon` change them, and in a `size` for an icon alone `label` is the accessible
 * name. An `icon` of your own does not move, so a loader takes its place. When the
 * browser does not let `copy` copy, there is no tick and the page reports the error.
 * Nothing moves when the reader asks for reduced motion.
 *
 * @example
 * <ButtonModule onClick={async () => save()}>Save</ButtonModule>
 * @example
 * <ButtonModule variant="progress" onClick={(_event, report) => upload(file, report)}>
 *     Upload
 * </ButtonModule>
 * @example
 * <ButtonModule variant="copy" text="pnpm add linen-ui" buttonVariant="outline" />
 * @see {@link Button} The Button alone.
 */
export function ButtonModule({
    buttonVariant,
    ...all
}: ButtonModulePropsType): ReactElement {
    const look = buttonVariant !== undefined && { variant: buttonVariant };
    const props = ownProps(all);

    if (props.variant === "progress") {
        const { variant: _, ...rest } = props;

        return <ProgressButton {...rest} {...look} />;
    }

    if (props.variant === "copy") {
        const { variant, text, className, onClick, ...rest } = props;

        return (
            <LoadingButton
                data-slot="button-module"
                {...presets[variant]}
                icon={buttonIcons[variant]}
                // It takes no time that a loader could show.
                loading={false}
                {...given(rest)}
                {...look}
                // A Page document may have no text, and a tick would not be true.
                {...(!text && { done: false })}
                className={cn("group/job", className)}
                onClick={async (event) => {
                    if (text) await navigator.clipboard.writeText(text);
                    await onClick?.(event);
                }}
            />
        );
    }

    const {
        variant = buttonModuleProps.variant.default,
        className,
        ...rest
    } = props;
    // An icon or a loader of the app has none of the parts that move.
    const isOwn = rest.icon !== undefined || rest.loader !== undefined;

    return (
        <LoadingButton
            data-slot="button-module"
            {...presets[variant]}
            {...(variant !== "loading" && {
                icon: buttonIcons[variant],
                motion: isOwn ? undefined : variant,
            })}
            {...given(rest)}
            {...look}
            className={cn("group/job", className)}
        />
    );
}
