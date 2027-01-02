/**
 * The Parts of the styled Tour: a card that goes from one part of the page to
 * the next.
 */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type RefObject,
} from "react";
import { cn, coverElement, focusFirst, isDrawn } from "linen-ui";
import type { LayerPositionType } from "linen-ui";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import {
    tourCenteredClassName,
    tourClassName,
    tourPartClassName,
    tourProps,
    tourSpotlightClassName,
} from "../core/tour-definition.js";
import {
    isDrawn as isGiven,
    Slot,
    usePopup,
    useValue,
    wordsOr,
} from "linen-ui/react";
import type { ButtonVariantType } from "../../button/core/button-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type { SmallButtonType } from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";

/** One stop of a Tour. */
export type TourStepType = Pick<LayerPositionType, "side" | "align"> & {
    /**
     * The selector of the part of the page it is about, such as `#search`. When no
     * such part is on the page, or it is hidden, the card is in the middle of the
     * window.
     */
    readonly target: string;
    /** The title of the card. */
    readonly title: ReactNode;
    /** What the part is for. */
    readonly content?: ReactNode;
};

/** The words of the buttons of a Tour. */
export type TourLabelsType = Readonly<
    Record<"back" | "next" | "done" | "skip", string>
>;

/** The Props of a `Tour`. */
export type TourPropsType = {
    /** The stops, in order, at least one. */
    readonly steps: readonly TourStepType[];
    /** Whether the Tour is shown. Giving it controls the Tour. */
    readonly open?: boolean | undefined;
    /**
     * Whether the Tour starts shown.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean | undefined;
    /** Runs with the state the user asks for, as when the Tour ends. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /** The index of the current stop. Giving it controls the stop. */
    readonly step?: number | undefined;
    /**
     * The index of the stop to start with, each time the Tour is shown.
     * @defaultValue `0`
     */
    readonly defaultStep?: number | undefined;
    /** Runs with the index of the stop the user goes to. */
    readonly onStepChange?: ((step: number) => void) | undefined;
    /**
     * The words of the buttons that have no children.
     * @defaultValue `{ back: "Back", next: "Next", done: "Done", skip: "Skip" }`
     */
    readonly labels?: TourLabelsType | undefined;
    /** A `TourContent`. */
    readonly children?: ReactNode;
};

/** The Props of a `TourContent`, and every other one of a `div`. */
export type TourContentPropsType = ComponentPropsWithRef<"div"> & {
    /** The accessible name, for a card that shows no `TourTitle`. */
    readonly "aria-label"?: string | undefined;
    /**
     * The space between the part and the dark around it, in pixels.
     * @defaultValue `6`
     */
    readonly padding?: number | undefined;
};

/** The Props of a `TourBody`: those of a `div`. */
export type TourBodyPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `TourProgress`: those of a `p`. */
export type TourProgressPropsType = ComponentPropsWithRef<"p">;

/** The Props of a `TourTitle`: those of an `h2`, except `id`. */
export type TourTitlePropsType = Omit<ComponentPropsWithRef<"h2">, "id">;

/** The Props of a `TourDescription`: those of a `div`, except `id`. */
export type TourDescriptionPropsType = Omit<ComponentPropsWithRef<"div">, "id">;

/** The Props of a `TourActions`: those of a `div`. */
export type TourActionsPropsType = ComponentPropsWithRef<"div">;

/**
 * The Props of `TourSkip`, `TourPrevious` and `TourNext`: those of a Button. An icon
 * alone as the children is named by the `label`, or else by the `labels` of the Tour.
 */
export type TourButtonPropsType = Omit<ButtonPropsType, "variant" | "size"> &
    SmallButtonType & {
        /**
         * The look, one of those of a Button.
         * @defaultValue `"ghost"` for `TourSkip`, `"outline"` for `TourPrevious` and `"primary"` for `TourNext`
         */
        readonly variant?: ButtonVariantType;
    };

/** What a Tour shares with its Parts. */
type TourSharedType = {
    /** Whether the Tour is shown. */
    readonly open: boolean;
    /** Asks to show or end the Tour. */
    readonly setOpen: (open: boolean) => void;
    /** The index of the current stop. */
    readonly step: number;
    /** Asks to go to a stop. */
    readonly setStep: (step: number) => void;
    /** The current stop. */
    readonly stop: TourStepType;
    /** How many stops there are. */
    readonly count: number;
    /** The words of the buttons. */
    readonly labels: TourLabelsType;
    /** The id of the card: its title ends in `-title`, its words in `-content`. */
    readonly id: string;
    /** Whether a `TourDescription` is drawn. */
    readonly described: boolean;
    /** Keeps whether a `TourDescription` is drawn. */
    readonly setDescribed: (described: boolean) => void;
    /** The card, or `null` while it is not drawn. */
    readonly cardRef: RefObject<HTMLElement | null>;
};

const TourContext = createContext<TourSharedType | null>(null);

/** The words of the buttons in English. */
const english = { back: "Back", next: "Next", done: "Done", skip: "Skip" };

/** Gives the part of the page a selector names, or `null` when none is drawn. */
function partOf(selector: string): Element | null {
    const part = document.querySelector(selector);

    return part !== null && isDrawn(part) ? part : null;
}

/** Runs a function when an element of the page comes, goes or changes. */
function watchPage(onChange: () => void): () => void {
    const changes = new MutationObserver(onChange);
    changes.observe(document, {
        subtree: true,
        childList: true,
        attributes: true,
    });

    return () => {
        changes.disconnect();
    };
}

/** Listens to nothing. */
function neverChanges(): () => void {
    return () => undefined;
}

/**
 * Gives what the Tour around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Tour`.
 */
function useTour(part: string): TourSharedType {
    const tour = useContext(TourContext);
    if (tour === null) throw new Error(`${part} must be inside a Tour.`);

    return tour;
}

/**
 * Holds the stops of a Tour, whether it is shown and where it is. It draws no
 * element of its own. A step past the last one is the last one.
 *
 * @example
 * <Tour defaultOpen steps={[{ target: "#search", title: "Search" }]}>
 *     <TourContent>
 *         <TourBody>
 *             <TourProgress />
 *             <TourTitle />
 *             <TourDescription>Finds any page.</TourDescription>
 *         </TourBody>
 *         <TourActions>
 *             <TourNext />
 *             <TourPrevious />
 *             <TourSkip />
 *         </TourActions>
 *     </TourContent>
 * </Tour>
 * @see TourModule, the whole of it from a few Props.
 */
export function Tour({
    steps,
    open: openProp,
    defaultOpen = tourProps.defaultOpen.default,
    onOpenChange,
    step: stepProp,
    defaultStep = tourProps.defaultStep.default,
    onStepChange,
    labels = english,
    children,
}: TourPropsType): ReactElement {
    const id = useId();
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    const [askedStep, setAskedStep] = useState(defaultStep);
    // Fewer stops can leave the one that was asked for past the end.
    const step = Math.min(stepProp ?? askedStep, Math.max(0, steps.length - 1));
    const [wasOpen, setWasOpen] = useState(open);
    if (open !== wasOpen) {
        setWasOpen(open);
        // Not as it ends, or the card would show the first stop as it leaves.
        if (open) setAskedStep(defaultStep);
    }
    const [described, setDescribed] = useState(false);
    const cardRef = useRef<HTMLElement>(null);

    return (
        <TourContext
            value={{
                // With no stops there is nothing to show.
                open: open && steps.length > 0,
                setOpen,
                step,
                setStep(next) {
                    setAskedStep(next);
                    onStepChange?.(next);
                },
                stop: steps[step] ?? { target: "", title: "" },
                count: steps.length,
                labels,
                id,
                described,
                setDescribed,
                cardRef,
            }}
        >
            {children}
        </TourContext>
    );
}

/**
 * Renders the card beside the part of the current stop, and makes the rest of
 * the page darker. The part is scrolled into view, and it still works under the
 * light. For a part that is not there the card is in the middle of the window.
 * Focus goes into the card. Escape ends the Tour wherever focus is, and
 * closes a layer that is open above it first.
 *
 * The card is named by the `TourTitle` inside it, or by `aria-label`, so it needs
 * one of the two.
 *
 * @throws {Error} When it is not inside a `Tour`.
 * @example
 * <TourContent padding={10}>
 *     <TourTitle />
 * </TourContent>
 * @see {@link Tour}
 */
export function TourContent({
    "aria-label": label,
    padding = 6,
    className,
    ref,
    ...props
}: TourContentPropsType): ReactElement | null {
    const { open, setOpen, stop, id, described, cardRef } =
        useTour("TourContent");
    // The part can come, go or be hidden without a render of the Tour.
    const target = useSyncExternalStore(
        open ? watchPage : neverChanges,
        () => (open ? partOf(stop.target) : null),
        () => null,
    );
    // Kept while the card leaves, so it does so from where it is.
    const [isCentered, setIsCentered] = useState(false);
    if (open && isCentered !== (target === null)) {
        setIsCentered(target === null);
    }
    const light = usePopup({ open, anchor: null, opener: null });
    const popup = usePopup({
        open,
        anchor: target,
        opener: null,
        side: stop.side,
        align: stop.align,
        gap: padding + 8,
        onShow: focusFirst,
        onClose() {
            setOpen(false);
        },
        // The part under the light is outside, and it is there to be pressed.
        closeOnClickOutside: false,
    });
    useLayoutEffect(() => {
        cardRef.current = popup.layer;
    }, [cardRef, popup.layer]);
    useLayoutEffect(() => {
        target?.scrollIntoView({ block: "center" });
    }, [target]);
    useLayoutEffect(() => {
        if (target === null || light.layer === null) return undefined;

        return coverElement({ target, layer: light.layer, padding });
    }, [light.layer, padding, target]);

    useLayoutEffect(() => {
        if (!isCentered) return;

        // The place beside the part of the stop before.
        for (const layer of [light.layer, popup.layer]) {
            for (const name of ["left", "top", "width", "height"]) {
                layer?.style.removeProperty(name);
            }
        }
    }, [isCentered, light.layer, popup.layer]);

    if (!popup.mounted) return null;

    return (
        <>
            <div
                data-slot="tour-spotlight"
                {...light.props}
                className={cn(
                    tourSpotlightClassName(),
                    isCentered && tourCenteredClassName("spotlight"),
                )}
            />
            {/* Joins the ref of the caller with the one the card is placed by. */}
            <Slot {...popup.props}>
                <div
                    data-slot="tour-content"
                    role="dialog"
                    aria-label={label}
                    aria-labelledby={
                        label === undefined ? `${id}-title` : undefined
                    }
                    aria-describedby={described ? `${id}-content` : undefined}
                    tabIndex={-1}
                    {...props}
                    ref={ref}
                    className={cn(
                        popoverClassName(),
                        tourClassName(),
                        isCentered && tourCenteredClassName("card"),
                        className,
                    )}
                />
            </Slot>
        </>
    );
}

/**
 * Renders what the stop tells, which a screen reader hears as the stop changes.
 *
 * @example
 * <TourBody>
 *     <TourTitle />
 * </TourBody>
 * @see {@link TourContent}
 */
export function TourBody(props: TourBodyPropsType): ReactElement {
    return <div data-slot="tour-body" aria-live="polite" {...props} />;
}

/**
 * Renders the number of the stop and of all of them, such as `1 / 3`.
 *
 * @throws {Error} When it is not inside a `Tour`.
 * @example
 * <TourProgress />
 * @see {@link TourBody}
 */
export function TourProgress({
    className,
    children,
    ...props
}: TourProgressPropsType): ReactElement {
    const { step, count } = useTour("TourProgress");

    return (
        <p
            data-slot="tour-progress"
            {...props}
            className={cn(tourPartClassName("progress"), className)}
        >
            {isGiven(children) ? (
                children
            ) : (
                <>
                    {step + 1} / {count}
                </>
            )}
        </p>
    );
}

/**
 * Renders the heading that names the card: your children, or else the `title` of
 * the stop.
 *
 * @throws {Error} When it is not inside a `Tour`.
 * @example
 * <TourTitle>Search</TourTitle>
 * @see {@link TourContent}
 */
export function TourTitle({
    className,
    children,
    ...props
}: TourTitlePropsType): ReactElement {
    const { id, stop } = useTour("TourTitle");

    return (
        <h2
            data-slot="tour-title"
            {...props}
            id={`${id}-title`}
            className={cn(tourPartClassName("title"), className)}
        >
            {isGiven(children) ? children : stop.title}
        </h2>
    );
}

/**
 * Renders the words that describe the card: your children, or else the `content`
 * of the stop. The card points at it only while it is drawn.
 *
 * @throws {Error} When it is not inside a `Tour`.
 * @example
 * <TourDescription>Finds any page.</TourDescription>
 * @see {@link TourContent}
 */
export function TourDescription({
    className,
    children,
    ...props
}: TourDescriptionPropsType): ReactElement {
    const { id, stop, setDescribed } = useTour("TourDescription");
    useLayoutEffect(() => {
        setDescribed(true);

        return () => {
            setDescribed(false);
        };
    }, [setDescribed]);

    return (
        <div
            data-slot="tour-description"
            {...props}
            id={`${id}-content`}
            className={cn(tourPartClassName("description"), className)}
        >
            {isGiven(children) ? children : stop.content}
        </div>
    );
}

/**
 * Renders the row of the buttons of the card.
 *
 * @example
 * <TourActions>
 *     <TourNext />
 * </TourActions>
 * @see {@link TourContent}
 */
export function TourActions({
    className,
    ...props
}: TourActionsPropsType): ReactElement {
    return (
        <div
            data-slot="tour-actions"
            {...props}
            className={cn(tourPartClassName("actions"), className)}
        />
    );
}

/**
 * Renders the Button that ends the Tour before its last stop, where it is not
 * drawn. Its own `onClick` runs first.
 *
 * @throws {Error} When it is not inside a `Tour`.
 * @example
 * <TourSkip>Not now</TourSkip>
 * @see {@link TourActions}
 */
export function TourSkip({
    className,
    onClick,
    children,
    label,
    ...props
}: TourButtonPropsType): ReactElement | null {
    const { step, count, setOpen, labels } = useTour("TourSkip");
    if (step === count - 1) return null;
    const name = wordsOr(label, labels.skip);
    const words = isGiven(children) ? children : name;

    return (
        <Button
            data-slot="tour-skip"
            size="sm"
            variant="ghost"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, name)}
            className={cn(tourPartClassName("skip"), className)}
            onClick={(event) => {
                const done = onClick?.(event);
                setOpen(false);

                return done;
            }}
        >
            {words}
        </Button>
    );
}

/**
 * Renders the Button to the stop before. It is not drawn at the first stop. Its
 * own `onClick` runs first.
 *
 * @throws {Error} When it is not inside a `Tour`.
 * @example
 * <TourPrevious>Earlier</TourPrevious>
 * @see {@link TourNext}
 */
export function TourPrevious({
    onClick,
    children,
    label,
    ...props
}: TourButtonPropsType): ReactElement | null {
    const { step, setStep, labels, cardRef } = useTour("TourPrevious");
    if (step === 0) return null;
    const name = wordsOr(label, labels.back);
    const words = isGiven(children) ? children : name;

    return (
        <Button
            data-slot="tour-previous"
            size="sm"
            variant="outline"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, name)}
            onClick={(event) => {
                const done = onClick?.(event);
                // This button leaves at the first stop, and focus would leave
                // the card with it.
                if (step === 1) {
                    (cardRef.current as HTMLElement).focus({
                        preventScroll: true,
                    });
                }
                setStep(step - 1);

                return done;
            }}
        >
            {words}
        </Button>
    );
}

/**
 * Renders the Button to the next stop, which at the last one ends the Tour and
 * says Done. Its own `onClick` runs first.
 *
 * @throws {Error} When it is not inside a `Tour`.
 * @example
 * <TourNext />
 * @see {@link TourPrevious}
 */
export function TourNext({
    onClick,
    children,
    label,
    ...props
}: TourButtonPropsType): ReactElement {
    const { step, count, setStep, setOpen, labels } = useTour("TourNext");
    const last = step === count - 1;
    const name = wordsOr(label, last ? labels.done : labels.next);
    const words = isGiven(children) ? children : name;

    return (
        <Button
            data-slot="tour-next"
            size="sm"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, name)}
            onClick={(event) => {
                const done = onClick?.(event);
                if (last) setOpen(false);
                else setStep(step + 1);

                return done;
            }}
        >
            {words}
        </Button>
    );
}
