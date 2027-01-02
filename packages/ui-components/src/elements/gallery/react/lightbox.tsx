/**
 * The Parts of the Lightbox: a large picture in the middle of the window, with
 * the others under it, on those of the Dialog.
 */

import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn, isRtl, keepsDrag } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    lightboxClassName,
    lightboxPartClassName,
    lightboxThumbnailClassName,
} from "../core/gallery-definition.js";
import type { ButtonSizeType } from "../../button/core/button-definition.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type { OutlineButtonType } from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import {
    DialogClose,
    DialogContent,
    type DialogClosePropsType,
    type DialogContentPropsType,
} from "../../dialog/react/dialog-parts.js";
import { Dialog } from "../../dialog/react/dialog.js";
import {
    ScrollArea,
    type ScrollAreaPropsType,
} from "../../scroll-area/react/scroll-area.js";

/** One picture of a Gallery. */
export type GalleryPictureType = {
    /** The address of the picture. */
    readonly src: string;
    /** What the picture shows, for a user who cannot see it. */
    readonly alt: string;
    /** The address of a smaller copy, for the Gallery itself. */
    readonly thumbnail?: string | undefined;
    /** The words under the picture. */
    readonly caption?: string | undefined;
};

/** The names of the buttons of a Lightbox, and of the row of small pictures. */
export type LightboxLabelsType = Readonly<
    Record<"previous" | "next" | "close", string>
> & {
    /** The name of the row, or `Thumbnails` when it is left out. */
    readonly thumbnails?: string | undefined;
};

/** The Props of a `Lightbox`. */
export type LightboxPropsType = {
    /** The pictures, in order. */
    readonly pictures: readonly GalleryPictureType[];
    /**
     * The index of the picture that is shown, or `null` when it is closed. One
     * past the end shows the last picture.
     */
    readonly index: number | null;
    /** Runs with the index the user goes to, or `null` when they close it. */
    readonly onIndexChange: (index: number | null) => void;
    /** A `LightboxContent`. */
    readonly children?: ReactNode;
};

/** The Props of a `LightboxContent`: those of a `DialogContent`. */
export type LightboxContentPropsType = DialogContentPropsType;

/** The Props of a `LightboxHeader`: those of a `div`. */
export type LightboxHeaderPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `LightboxCounter`: those of a `p`. */
export type LightboxCounterPropsType = ComponentPropsWithRef<"p">;

/** The Props of a `LightboxClose`: those of a `DialogClose`. */
export type LightboxClosePropsType = Omit<DialogClosePropsType, "variant"> &
    OutlineButtonType;

/** The Props of a `LightboxFigure`: those of a `figure`. */
export type LightboxFigurePropsType = ComponentPropsWithRef<"figure">;

/** The Props of a `LightboxImage`: those of an `img`. */
export type LightboxImagePropsType = ComponentPropsWithRef<"img">;

/** The Props of a `LightboxCaption`: those of a `figcaption`. */
export type LightboxCaptionPropsType = ComponentPropsWithRef<"figcaption">;

/** The Props of a `LightboxControls`: those of a `div`. */
export type LightboxControlsPropsType = ComponentPropsWithRef<"div">;

/** The Props of `LightboxPrevious` and `LightboxNext`: those of a Button. */
export type LightboxButtonPropsType = Omit<
    ButtonPropsType,
    "variant" | "size"
> &
    OutlineButtonType & {
        /**
         * The size, one of those of a Button.
         * @defaultValue `"icon"`, and `"md"` with words of your own
         */
        readonly size?: ButtonSizeType;
    };

/** The Props of `LightboxThumbnails`: those of the ScrollArea they are in. */
export type LightboxThumbnailsPropsType = Omit<
    ScrollAreaPropsType,
    "label" | "children" | "orientation" | "hints"
> & {
    /**
     * Fades each edge that has more pictures behind it. A click of the mouse on
     * it scrolls toward them, and a finger goes through it.
     * @defaultValue `true`
     */
    readonly hints?: boolean;
    /**
     * The accessible name of the row.
     * @defaultValue `"Thumbnails"`
     */
    readonly label?: string | undefined;
};

/** What a Lightbox shares with its Parts. */
type LightboxSharedType = {
    /** The pictures, in order. */
    readonly pictures: readonly GalleryPictureType[];
    /** Whether it is open. */
    readonly open: boolean;
    /** The picture that is shown, or `undefined` when there is none. */
    readonly picture: GalleryPictureType | undefined;
    /** Its index. */
    readonly shown: number;
    /** How many pictures there are. */
    readonly count: number;
    /** Goes some pictures on, and from the last to the first. */
    readonly go: (steps: number) => void;
    /** Goes to one picture, or closes the Lightbox with `null`. */
    readonly goTo: (index: number | null) => void;
};

/** The Parts that show the backdrop where they hold nothing. */
const empty: ReadonlySet<string> = new Set([
    "lightbox-body",
    "lightbox-header",
    "lightbox-figure",
]);

const LightboxContext = createContext<LightboxSharedType | null>(null);

/**
 * Gives what the Lightbox around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Lightbox`.
 */
function useLightbox(part: string): LightboxSharedType {
    const lightbox = useContext(LightboxContext);
    if (lightbox === null) {
        throw new Error(`${part} must be inside a Lightbox.`);
    }

    return lightbox;
}

/**
 * Holds the pictures and which one is shown. It draws a Dialog, open while
 * `index` is not `null`.
 *
 * @example
 * <Lightbox pictures={pictures} index={index} onIndexChange={setIndex}>
 *     <LightboxContent aria-label="The house">
 *         <LightboxClose />
 *         <LightboxFigure>
 *             <LightboxImage />
 *             <LightboxControls>
 *                 <LightboxPrevious />
 *                 <LightboxNext />
 *             </LightboxControls>
 *             <LightboxCaption />
 *         </LightboxFigure>
 *         <LightboxThumbnails />
 *     </LightboxContent>
 * </Lightbox>
 * @see LightboxModule, the whole of it from a few Props.
 */
export function Lightbox({
    pictures,
    index,
    onIndexChange,
    children,
}: LightboxPropsType): ReactElement {
    // The last picture stays while the Lightbox closes.
    const [kept, setKept] = useState(0);
    if (index !== null && index !== kept) setKept(index);

    const count = pictures.length;
    // The last picture can go while the Lightbox is open.
    const shown = Math.min(kept, count - 1);

    /** Goes some pictures on, and from the last to the first. */
    function go(steps: number): void {
        if (count > 0) onIndexChange((shown + steps + count) % count);
    }

    return (
        <LightboxContext
            value={{
                pictures,
                open: index !== null,
                picture: pictures[shown],
                shown,
                count,
                go,
                goTo: onIndexChange,
            }}
        >
            <Dialog
                open={index !== null}
                onOpenChange={() => {
                    onIndexChange(null);
                }}
            >
                {children}
            </Dialog>
        </LightboxContext>
    );
}

/**
 * Renders the layer in the middle of the window, over a dark backdrop. The arrow
 * keys go to the picture before and the one after, the other way around in a
 * right to left page, unless your `onKeyDown` prevents the default. A field or a
 * slider inside keeps them. Escape closes it, and so does a press beside the picture.
 * It needs a name, from `aria-label`.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxContent aria-label="The house">
 *     <LightboxImage />
 * </LightboxContent>
 * @see {@link Lightbox}
 */
export function LightboxContent({
    className,
    onKeyDown,
    children,
    ...props
}: LightboxContentPropsType): ReactElement {
    const { go, goTo } = useLightbox("LightboxContent");

    return (
        <DialogContent
            data-slot="lightbox-content"
            {...props}
            className={cn(lightboxClassName(), className)}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.defaultPrevented) return;
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
                    return;
                }
                if (keepsDrag(event.target as Element)) return;
                // The row of small pictures would scroll too.
                event.preventDefault();
                const isLeft = event.key === "ArrowLeft";
                go(isLeft === isRtl(event.currentTarget) ? 1 : -1);
            }}
        >
            <div
                data-slot="lightbox-body"
                role="presentation"
                className={lightboxPartClassName("body")}
                onClick={(event) => {
                    const { slot } = (event.target as HTMLElement).dataset;
                    // The layer shows nothing there, only the backdrop.
                    if (slot !== undefined && empty.has(slot)) goTo(null);
                }}
            >
                {children}
            </div>
        </DialogContent>
    );
}

/**
 * Renders the row at the top, for the counter and the close button.
 *
 * @example
 * <LightboxHeader>
 *     <LightboxCounter />
 *     <LightboxClose />
 * </LightboxHeader>
 * @see {@link LightboxContent}
 */
export function LightboxHeader({
    className,
    ...props
}: LightboxHeaderPropsType): ReactElement {
    return (
        <div
            {...props}
            data-slot="lightbox-header"
            className={cn(lightboxPartClassName("header"), className)}
        />
    );
}

/**
 * Renders the number of the picture and of all of them, such as `1 / 3`.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxCounter />
 * @see {@link LightboxHeader}
 */
export function LightboxCounter({
    className,
    children,
    ...props
}: LightboxCounterPropsType): ReactElement {
    const { shown, count } = useLightbox("LightboxCounter");

    return (
        <p
            data-slot="lightbox-counter"
            {...props}
            className={cn(lightboxPartClassName("counter"), className)}
        >
            {children ?? (
                <>
                    {shown + 1} / {count}
                </>
            )}
        </p>
    );
}

/**
 * Renders a Button that closes the Lightbox. It is a `DialogClose`: with nothing
 * to show it has an X, words of its own name it, and the X or an icon alone is
 * named Close.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxClose />
 * @see {@link LightboxHeader}
 */
export function LightboxClose({
    className,
    ...props
}: LightboxClosePropsType): ReactElement {
    return (
        <DialogClose
            data-slot="lightbox-close"
            variant="outline"
            {...props}
            className={cn(lightboxPartClassName("button"), className)}
        />
    );
}

/**
 * Renders the place of the picture, the buttons beside it and its words, which a
 * screen reader hears as the picture changes. Its height is the same for every
 * picture. It is not drawn when there is no picture.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxFigure>
 *     <LightboxImage />
 *     <LightboxCaption />
 * </LightboxFigure>
 * @see {@link LightboxContent}
 */
export function LightboxFigure({
    className,
    ...props
}: LightboxFigurePropsType): ReactElement | null {
    const { picture } = useLightbox("LightboxFigure");
    if (picture === undefined) return null;

    return (
        <figure
            aria-live="polite"
            {...props}
            data-slot="lightbox-figure"
            className={cn(lightboxPartClassName("figure"), className)}
        />
    );
}

/**
 * Renders the picture that is shown.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxImage className="rounded-none" />
 * @see {@link LightboxFigure}
 */
export function LightboxImage({
    className,
    ...props
}: LightboxImagePropsType): ReactElement | null {
    const { picture } = useLightbox("LightboxImage");
    if (picture === undefined) return null;

    return (
        <img
            data-slot="lightbox-image"
            key={picture.src}
            src={picture.src}
            alt={picture.alt}
            {...props}
            className={cn(lightboxPartClassName("image"), className)}
        />
    );
}

/**
 * Renders the words under the picture: your children, or else its `caption`.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxCaption />
 * @see {@link LightboxFigure}
 */
export function LightboxCaption({
    className,
    children,
    ...props
}: LightboxCaptionPropsType): ReactElement {
    const { picture } = useLightbox("LightboxCaption");

    return (
        <figcaption
            data-slot="lightbox-caption"
            {...props}
            className={cn(lightboxPartClassName("caption"), className)}
        >
            {children ?? picture?.caption}
        </figcaption>
    );
}

/**
 * Renders the two buttons at the sides of the picture, inside a
 * `LightboxFigure`. It is not drawn for a single picture.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxControls>
 *     <LightboxPrevious />
 *     <LightboxNext />
 * </LightboxControls>
 * @see {@link LightboxFigure}
 */
export function LightboxControls({
    className,
    ...props
}: LightboxControlsPropsType): ReactElement | null {
    const { count } = useLightbox("LightboxControls");
    if (count <= 1) return null;

    return (
        <div
            data-slot="lightbox-controls"
            {...props}
            className={cn(lightboxPartClassName("controls"), className)}
        />
    );
}

/**
 * Renders the Button to the picture before. Its own `onClick` runs first. Words of
 * its own name it, and an icon alone is named Previous picture.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxPrevious>Earlier</LightboxPrevious>
 * @see {@link LightboxNext}
 */
export function LightboxPrevious({
    onClick,
    children,
    label,
    className,
    ...props
}: LightboxButtonPropsType): ReactElement {
    const { go } = useLightbox("LightboxPrevious");
    const words = isDrawn(children) ? children : label;
    const hasWords = isDrawn(words);

    return (
        <Button
            data-slot="lightbox-previous"
            variant="outline"
            {...(!hasWords && { size: "icon" })}
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, "Previous picture", label)
            }
            className={cn(lightboxPartClassName("button"), className)}
            onClick={(event) => {
                const done = onClick?.(event);
                go(-1);

                return done;
            }}
        >
            {hasWords ? (
                words
            ) : (
                <ChevronLeft
                    className="size-4 rtl:rotate-180"
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}

/**
 * Renders the Button to the picture after. Its own `onClick` runs first. Words of
 * its own name it, and an icon alone is named Next picture.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxNext>Later</LightboxNext>
 * @see {@link LightboxPrevious}
 */
export function LightboxNext({
    onClick,
    children,
    label,
    className,
    ...props
}: LightboxButtonPropsType): ReactElement {
    const { go } = useLightbox("LightboxNext");
    const words = isDrawn(children) ? children : label;
    const hasWords = isDrawn(words);

    return (
        <Button
            data-slot="lightbox-next"
            variant="outline"
            {...(!hasWords && { size: "icon" })}
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, "Next picture", label)
            }
            className={cn(lightboxPartClassName("button"), className)}
            onClick={(event) => {
                const done = onClick?.(event);
                go(1);

                return done;
            }}
        >
            {hasWords ? (
                words
            ) : (
                <ChevronRight
                    className="size-4 rtl:rotate-180"
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}

/**
 * Renders every picture small, in a row that scrolls. Pressing one shows it, and
 * the one that is shown comes into view. It is not drawn for a single picture.
 *
 * @throws {Error} When it is not inside a `Lightbox`.
 * @example
 * <LightboxThumbnails label="All rooms" />
 * @see {@link LightboxContent}
 */
export function LightboxThumbnails({
    label = "Thumbnails",
    className,
    ...props
}: LightboxThumbnailsPropsType): ReactElement | null {
    const { pictures, open, shown, count, goTo } =
        useLightbox("LightboxThumbnails");
    const current = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!open) return undefined;

        // The Dialog around it opens after this effect.
        const frame = requestAnimationFrame(() => {
            current.current?.scrollIntoView({
                block: "nearest",
                inline: "center",
            });
        });

        return () => {
            cancelAnimationFrame(frame);
        };
    }, [open, shown]);
    if (count <= 1) return null;

    return (
        <div className={lightboxPartClassName("thumbnailsBox")}>
            <ScrollArea
                data-slot="lightbox-thumbnails"
                hints
                // The buttons take the focus, and bring themselves into view.
                tabIndex={-1}
                {...props}
                orientation="horizontal"
                label={label}
                className={cn(lightboxPartClassName("thumbnails"), className)}
            >
                {pictures.map((picture, index) => (
                    <button
                        data-slot="lightbox-thumbnail"
                        // One picture can be there twice.
                        key={index}
                        ref={index === shown ? current : undefined}
                        type="button"
                        aria-label={picture.alt}
                        aria-current={index === shown}
                        className={lightboxThumbnailClassName()}
                        onClick={() => {
                            goTo(index);
                        }}
                    >
                        <img
                            data-slot="lightbox-thumbnail-image"
                            src={picture.thumbnail ?? picture.src}
                            alt=""
                        />
                    </button>
                ))}
            </ScrollArea>
        </div>
    );
}
