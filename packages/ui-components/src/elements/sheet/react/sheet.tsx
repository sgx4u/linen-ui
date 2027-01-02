/**
 * The Parts of the styled Sheet: a Dialog that slides in from an edge of the
 * window. Its other Parts are those of the Dialog.
 */

import {
    useState,
    useSyncExternalStore,
    type ReactElement,
    type Ref,
} from "react";
import { flushSync } from "react-dom";
import { cn, isRtl } from "linen-ui";
import { Slot, useSwipe, type SwipeDirectionType } from "linen-ui/react";
import {
    sheetClassName,
    sheetProps,
    type SheetSideType,
    type SheetSizeType,
} from "../core/sheet-definition.js";
import {
    DialogContent,
    type DialogContentPropsType,
} from "../../dialog/react/dialog-parts.js";
import {
    Dialog,
    useDialog,
    type DialogPropsType,
} from "../../dialog/react/dialog.js";

/** The Props of a `Sheet`: those of a `Dialog`, except the `section`. */
export type SheetPropsType = Omit<DialogPropsType, "section"> & {
    /**
     * Whether the Sheet starts open.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean;
};

/** The Props of `SheetContent`: those of a `DialogContent`, and its place. */
export type SheetContentPropsType = Omit<DialogContentPropsType, "size"> & {
    /**
     * The edge of the window it is at. `end` is the right, and the left in a
     * page that reads right to left. `start` is the other one.
     * @defaultValue `"end"`
     */
    readonly side?: SheetSideType | undefined;
    /**
     * How far it goes into the window at most: `xs`, `sm`, `md`, `lg`,
     * `xl`, `full`, or `fit` for as far as what it holds.
     * @defaultValue `"md"`
     */
    readonly size?: SheetSizeType | undefined;
};

/** Runs a function as a finger comes down, before it drags. */
function onFinger(run: () => void): () => void {
    document.addEventListener("touchstart", run, true);

    return () => {
        document.removeEventListener("touchstart", run, true);
    };
}

/** Gives where a finger drags a Sheet to: the edge that it is at. */
function wayOf(
    side: SheetSideType,
    sheet: HTMLElement | null,
): SwipeDirectionType {
    const rightToLeft = sheet !== null && isRtl(sheet);

    return (
        {
            start: rightToLeft ? "right" : "left",
            end: rightToLeft ? "left" : "right",
            right: "right",
            left: "left",
            top: "up",
            bottom: "down",
        } as const
    )[side];
}

/**
 * Holds the state of a Sheet. It is a Dialog in everything but its look, so it
 * takes a `DialogTrigger`, and a `SheetContent` with a `DialogTitle` and a
 * `DialogClose`.
 *
 * @example
 * <Sheet>
 *     <DialogTrigger>Menu</DialogTrigger>
 *     <SheetContent side="left">
 *         <DialogTitle>Menu</DialogTitle>
 *         <DialogDescription>The pages of the shop.</DialogDescription>
 *         <DialogClose />
 *     </SheetContent>
 * </Sheet>
 * @see SheetModule, the whole of it from a few Props.
 * @see Dialog, for what it does.
 */
export function Sheet({
    defaultOpen = sheetProps.defaultOpen.default,
    ...props
}: SheetPropsType): ReactElement {
    return <Dialog {...props} defaultOpen={defaultOpen} />;
}

/**
 * Renders the content of a Sheet at an edge of the window. A finger can drag it
 * back to that edge, which closes it.
 *
 * @throws {Error} When it is not inside a `Sheet`.
 * @example
 * <SheetContent side="bottom" size="lg">
 *     <DialogTitle>Filters</DialogTitle>
 * </SheetContent>
 * @see {@link Sheet}
 */
export function SheetContent({
    side = sheetProps.side.default,
    size = sheetProps.size.default,
    className,
    ref,
    ...props
}: SheetContentPropsType): ReactElement {
    const { requestClose } = useDialog("SheetContent");
    const [sheet, setSheet] = useState<HTMLElement | null>(null);
    // The page can turn to the other direction without a render of the Sheet.
    const readWay = (): SwipeDirectionType => wayOf(side, sheet);
    const way = useSyncExternalStore(onFinger, readWay, readWay);
    useSwipe({
        element: sheet,
        directions: [way],
        onSwipe() {
            // Only the buttons of an alert close it.
            if (sheet?.role !== "alertdialog") flushSync(requestClose);
        },
    });

    return (
        <Slot ref={setSheet}>
            <DialogContent
                data-slot="sheet-content"
                {...props}
                ref={ref as Ref<HTMLDialogElement>}
                className={cn(sheetClassName({ side, size }), className)}
            />
        </Slot>
    );
}
