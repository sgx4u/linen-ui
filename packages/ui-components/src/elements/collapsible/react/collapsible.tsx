/**
 * The Parts of the styled Collapsible.
 */

import {
    createContext,
    useContext,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "linen-ui";
import {
    collapsibleArrowClassName,
    collapsibleBoxClassName,
    collapsibleClassName,
    collapsibleContentClassName,
    collapsibleProps,
    collapsibleTriggerClassName,
} from "../core/collapsible-definition.js";
import { type ButtonVariantType } from "../../button/core/button-definition.js";
import { useValue } from "linen-ui/react";

/** The Props of a `Collapsible`, and every other one of a `div`. */
export type CollapsiblePropsType = ComponentPropsWithRef<"div"> & {
    /** Whether the content is shown. Giving it controls the Collapsible. */
    readonly open?: boolean | undefined;
    /**
     * Whether the content starts shown.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean | undefined;
    /** Runs when the user, or a search in the page, opens or closes it. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /**
     * Whether the user cannot open or close it.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/** The Props of a `CollapsibleTrigger`, and every other one of a `button`. */
export type CollapsibleTriggerPropsType = ComponentPropsWithRef<"button"> & {
    /**
     * The colors, which are those of a Button.
     * @defaultValue `"ghost"`
     */
    readonly variant?: ButtonVariantType | undefined;
    /** The level of the heading around the button, or no heading when it is left out. */
    readonly headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
    /**
     * Whether the arrow is left out, such as for an icon of your own.
     * @defaultValue `false`
     */
    readonly hideArrow?: boolean | undefined;
};

/** The Props of a `CollapsibleContent`: those of a `div`. */
export type CollapsibleContentPropsType = ComponentPropsWithRef<"div">;

/** What a Collapsible shares with its Parts. */
type CollapsibleSharedType = {
    /** The id of the box of the content. */
    readonly contentId: string;
    /** Whether the content is shown. */
    readonly open: boolean;
    /** Asks to show or hide the content. */
    readonly setOpen: (open: boolean) => void;
    /** Whether the user cannot open or close it. */
    readonly disabled: boolean;
};

const CollapsibleContext = createContext<CollapsibleSharedType | null>(null);

/**
 * Holds a title and what it shows and hides.
 *
 * The title is a button. With the `headingLevel` of the `CollapsibleTrigger` it is
 * in a heading, so a screen reader finds it among the headings too. The search of
 * the browser finds words in it while it is closed and opens it. It has `data-open`
 * while it is open.
 *
 * @decision It is no native `details`, because some screen readers leave out a
 * heading inside a `summary`.
 * @example
 * <Collapsible>
 *     <CollapsibleTrigger headingLevel={3}>Shipping</CollapsibleTrigger>
 *     <CollapsibleContent>Orders leave within two days.</CollapsibleContent>
 * </Collapsible>
 * @see CollapsibleModule, the whole of it from a few Props.
 */
export function Collapsible({
    open: openProp,
    defaultOpen = collapsibleProps.defaultOpen.default,
    onOpenChange,
    disabled = collapsibleProps.disabled.default,
    className,
    ...props
}: CollapsiblePropsType): ReactElement {
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });

    const contentId = useId();

    return (
        <CollapsibleContext value={{ contentId, open, setOpen, disabled }}>
            <div
                data-slot="collapsible"
                {...props}
                data-open={open || undefined}
                className={cn(collapsibleClassName(), className)}
            />
        </CollapsibleContext>
    );
}

/**
 * Gives what the Collapsible around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Collapsible`.
 */
function useCollapsible(part: string): CollapsibleSharedType {
    const collapsible = useContext(CollapsibleContext);
    if (collapsible === null) {
        throw new Error(`${part} must be inside a Collapsible.`);
    }

    return collapsible;
}

/**
 * Renders the title that opens and closes the content, with an arrow that turns.
 * Your `onClick` runs first, and its `preventDefault` keeps the content as it is.
 *
 * @throws {Error} When it is not inside a `Collapsible`.
 * @example
 * <CollapsibleTrigger variant="outline">Shipping</CollapsibleTrigger>
 * @see {@link CollapsibleContent}
 */
export function CollapsibleTrigger({
    variant = collapsibleProps.triggerVariant.default,
    headingLevel,
    hideArrow = false,
    onClick,
    className,
    children,
    ...props
}: CollapsibleTriggerPropsType): ReactElement {
    const { contentId, open, setOpen, disabled } =
        useCollapsible("CollapsibleTrigger");
    const button = (
        <button
            data-slot="collapsible-trigger"
            type="button"
            aria-expanded={open}
            aria-controls={contentId}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : undefined}
            {...props}
            className={cn(collapsibleTriggerClassName(variant), className)}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented && !disabled) setOpen(!open);
            }}
        >
            <span>{children}</span>
            {!hideArrow && (
                <ChevronDown
                    className={collapsibleArrowClassName()}
                    aria-hidden="true"
                />
            )}
        </button>
    );
    if (headingLevel === undefined) return button;

    const Heading = `h${headingLevel}` as const;

    return <Heading data-slot="collapsible-heading">{button}</Heading>;
}

/**
 * Renders what the trigger shows and hides.
 *
 * @throws {Error} When it is not inside a `Collapsible`.
 * @example
 * <CollapsibleContent className="p-6">Two days.</CollapsibleContent>
 * @see {@link Collapsible}
 */
export function CollapsibleContent({
    className,
    ...props
}: CollapsibleContentPropsType): ReactElement {
    const { contentId, open, setOpen, disabled } =
        useCollapsible("CollapsibleContent");
    const box = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        // React writes only a plain `hidden`, which the search does not look in.
        if (!open) {
            box.current?.setAttribute("hidden", disabled ? "" : "until-found");
        }
    }, [open, disabled]);
    useEffect(() => {
        const element = box.current as HTMLDivElement;
        /** Opens it for the search of the browser. */
        const onFound = (): void => {
            setOpen(true);
        };
        element.addEventListener("beforematch", onFound);

        return () => {
            element.removeEventListener("beforematch", onFound);
        };
    });

    return (
        <div
            ref={box}
            id={contentId}
            data-slot="collapsible-content-wrapper"
            hidden={!open}
            data-open={open || undefined}
            className={collapsibleBoxClassName()}
        >
            <div
                data-slot="collapsible-content"
                data-open={open || undefined}
                {...props}
                className={cn(collapsibleContentClassName(), className)}
            />
        </div>
    );
}
