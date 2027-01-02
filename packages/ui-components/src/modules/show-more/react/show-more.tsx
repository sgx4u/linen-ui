/**
 * The module ShowMore: content that is cut after some lines or a height, and a
 * Button that shows the rest.
 */

import {
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { useValue } from "linen-ui/react";
import {
    showMoreClassName,
    showMorePartClassName,
    showMoreProps,
} from "../core/show-more-definition.js";
import {
    Button,
    type ButtonPropsType,
} from "../../../elements/button/react/button.js";

/** The words of a `ShowMore`. */
export type ShowMoreLabelsType = {
    /**
     * On the button while the content is cut.
     * @defaultValue `"Show more"`
     */
    readonly more?: string | undefined;
    /**
     * On the button while all of it is shown.
     * @defaultValue `"Show less"`
     */
    readonly less?: string | undefined;
};

/** The Props of a `ShowMore`: its own, and every other one of a `div`. */
export type ShowMorePropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The lines that are shown while it is closed, a whole number. It does not
     * count with `height`.
     * @defaultValue `3`
     */
    readonly lines?: number | undefined;
    /**
     * The pixels that are shown while it is closed, with a fade at the cut. Use
     * it for content that is not only words.
     */
    readonly height?: number | undefined;
    /** Whether all of it is shown. Giving it controls the ShowMore. */
    readonly open?: boolean | undefined;
    /**
     * Whether all of it is shown at the start.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean | undefined;
    /** Runs when the user opens or closes it. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /** The words of the button, for another language. */
    readonly labels?: ShowMoreLabelsType | undefined;
    /** More Props for the button. */
    readonly buttonProps?: ButtonPropsType | undefined;
};

/** What the controls of a page are. */
const controls = "a[href], area[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [tabindex], [contenteditable]";

/**
 * Renders its children cut after `lines` lines, or after `height` pixels, and a
 * button that shows the rest. The button is there only when something is cut.
 * The height slides, unless the user wants less motion.
 *
 * A control that is cut off cannot be reached with Tab or read by a screen
 * reader until it is shown. Where scripts do not run, nothing is cut.
 *
 * @example
 * <ShowMore lines={2}>
 *     <p>{description}</p>
 * </ShowMore>
 * @see Collapsible, for content that is hidden whole.
 */
export function ShowMore({
    lines = showMoreProps.lines.default,
    height,
    open: openProp,
    defaultOpen = showMoreProps.defaultOpen.default,
    onOpenChange,
    labels,
    buttonProps,
    className,
    children,
    ...props
}: ShowMorePropsType): ReactElement {
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    const [shown, setShown] = useState(open);
    const [moving, setMoving] = useState(false);
    // The content stays whole while its height slides.
    if (shown !== open) {
        setShown(open);
        setMoving(true);
    }
    const [isCut, setIsCut] = useState(false);
    const content = useRef<HTMLDivElement>(null);
    const id = useId();
    const clamped = !open && !moving;

    useLayoutEffect(() => {
        // A sliding box has neither of the two sizes.
        if (moving) return;

        const box = content.current as HTMLDivElement;
        let hidden: readonly HTMLElement[] = [];
        const reach = (): void => {
            for (const control of hidden) control.inert = false;
        };
        const measure = (): void => {
            reach();
            const next = closedSize(box).isCut;
            if (next !== isCut) setIsCut(next);
            hidden = clamped ? cutControls(box) : [];
            for (const control of hidden) control.inert = true;
        };
        const sizes = new ResizeObserver(measure);
        /** Measures, and watches what is in the box now. */
        const look = (): void => {
            measure();
            // The element that `renderPage` puts around a Node has no size.
            for (const child of box.querySelectorAll(":scope > *, [data-ui-node] > *")) {
                sizes.observe(child);
            }
        };
        // After each render, and when the content changes by itself.
        look();
        sizes.observe(box);
        const changes = new MutationObserver(look);
        changes.observe(box, {
            subtree: true,
            childList: true,
            characterData: true,
        });

        return () => {
            changes.disconnect();
            sizes.disconnect();
            reach();
        };
    });

    useLayoutEffect(() => {
        if (!moving) return;

        const box = content.current as HTMLDivElement;
        const closed = closedSize(box).height;
        const whole = box.offsetHeight;
        const style = getComputedStyle(box);
        // The theme's time of a quick motion. A build writes its 150ms as .15s.
        const time = style.getPropertyValue("--transition-duration-fast");
        const unit = time.endsWith("ms") ? 1 : 1000;
        const animation = box.animate(
            {
                height: (open ? [closed, whole] : [whole, closed]).map(
                    (size) => `${size}px`,
                ),
                overflow: ["hidden", "hidden"],
            },
            {
                // Until the next render cuts it, or it shows whole for a frame.
                fill: "forwards",
                duration: matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? 0
                    : parseFloat(time) * unit || 150,
                easing:
                    style.getPropertyValue("--ease-slide").trim() || "ease-out",
            },
        );
        animation.onfinish = () => {
            setMoving(false);
        };

        return () => {
            animation.onfinish = null;
            animation.cancel();
        };
    }, [moving, open]);

    const cutStyle = {
        "--show-more-lines": lines,
        "--show-more-height": height === undefined ? undefined : `${height}px`,
    } as CSSProperties;

    return (
        <div
            data-slot="show-more"
            data-open={open || undefined}
            {...props}
            className={cn(showMoreClassName(), className)}
        >
            <div
                ref={content}
                id={id}
                data-slot="show-more-content"
                data-clamped={clamped || undefined}
                style={cutStyle}
                className={cn(
                    showMorePartClassName("content"),
                    height === undefined
                        ? showMorePartClassName("lines")
                        : showMorePartClassName("height"),
                    height !== undefined &&
                        isCut &&
                        showMorePartClassName("fade"),
                )}
            >
                {children}
            </div>
            {isCut && (
                <Button
                    data-slot="show-more-button"
                    variant="ghost"
                    size="sm"
                    {...buttonProps}
                    aria-expanded={open}
                    aria-controls={id}
                    className={cn(
                        showMorePartClassName("button"),
                        buttonProps?.className,
                    )}
                    onClick={(event) => {
                        setOpen(!open);

                        return buttonProps?.onClick?.(event);
                    }}
                >
                    {open
                        ? (labels?.less ?? "Show less")
                        : (labels?.more ?? "Show more")}
                </Button>
            )}
        </div>
    );
}

/** Gives the controls that end under the cut, but for those the app made inert. */
function cutControls(box: HTMLElement): HTMLElement[] {
    const bottom = box.getBoundingClientRect().bottom + 1;

    return [...box.querySelectorAll<HTMLElement>(controls)].filter(
        (control) =>
            !control.inert && control.getBoundingClientRect().bottom > bottom,
    );
}

/** Measures the content as it is while closed, and leaves it as it was. */
function closedSize(box: HTMLElement): {
    readonly height: number;
    readonly isCut: boolean;
} {
    const was = box.hasAttribute("data-clamped");
    // Keeps its place meanwhile, or the browser scrolls a page that gets shorter.
    const root = box.parentElement as HTMLElement;
    const { minHeight } = root.style;
    root.style.minHeight = `${root.offsetHeight + 1}px`;
    box.toggleAttribute("data-clamped", true);
    const size = {
        height: box.offsetHeight,
        isCut: box.scrollHeight - box.clientHeight > 1,
    };
    box.toggleAttribute("data-clamped", was);
    root.style.minHeight = minHeight;

    return size;
}
