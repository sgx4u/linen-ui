/**
 * The Parts of the styled Drawer: a Dialog at an edge of the window that can be
 * dragged. Its other Parts are those of the Dialog.
 */

import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type KeyboardEvent,
    type ReactElement,
    type Ref,
} from "react";
import { flushSync } from "react-dom";
import { cn, isRtl } from "linen-ui";
import { Slot, useOverflow, useValue, wordsOr } from "linen-ui/react";
import {
    drawerClassName,
    drawerPartClassName,
    drawerProps,
    type DrawerSideType,
} from "../core/drawer-definition.js";
import {
    dragDrawer,
    type DrawerDragType,
    type DrawerEdgeType,
} from "../core/drawer-drag.js";
import {
    DialogContent,
    type DialogContentPropsType,
} from "../../dialog/react/dialog-parts.js";
import {
    Dialog,
    useDialog,
    type DialogPropsType,
} from "../../dialog/react/dialog.js";

/**
 * A size a Drawer rests at: a number from `0` to `1` is a share of the window,
 * and a string is a CSS length such as `"320px"`.
 */
export type DrawerSnapPointType = number | string;

/** The Props of a `Drawer`: those of a `Dialog`, except the `section`. */
export type DrawerPropsType = Omit<DialogPropsType, "section"> & {
    /**
     * The sizes it can be dragged to, from the smallest to the largest. With
     * none, it is as large as what it holds. It is at the first of them while the
     * snap point it has is not one of them, as after this list changes.
     */
    readonly snapPoints?: readonly DrawerSnapPointType[] | undefined;
    /**
     * The snap point it is at. Giving it makes it controlled: it changes only
     * when this does.
     */
    readonly snapPoint?: DrawerSnapPointType | undefined;
    /**
     * The snap point it starts at when it is not controlled. With none, the
     * first of `snapPoints`.
     */
    readonly defaultSnapPoint?: DrawerSnapPointType | undefined;
    /** Runs with each snap point the user asks for. */
    readonly onSnapPointChange?: (snapPoint: DrawerSnapPointType) => void;
};

/** The Props of `DrawerContent`: those of a `DialogContent`, and its place. */
export type DrawerContentPropsType = Omit<
    DialogContentPropsType,
    "size" | "padding"
> & {
    /**
     * The edge of the window it is at. `end` is the right, and the left in a
     * page that reads right to left. `start` is the other one.
     * @defaultValue `"bottom"`
     */
    readonly side?: DrawerSideType | undefined;
    /**
     * Whether it draws a handle to drag it by. With snap points the handle also
     * changes the size with the keys, so without it only a drag does.
     * @defaultValue `true`
     */
    readonly showHandle?: boolean | undefined;
    /**
     * The name of the handle, when there are snap points.
     * @defaultValue `"Resize"`
     */
    readonly handleLabel?: string | undefined;
};

/** The Props of `DrawerHeader`: those of a `div`. */
export type DrawerHeaderPropsType = ComponentPropsWithRef<"div">;

/** The Props of `DrawerBody`: those of a `div`. */
export type DrawerBodyPropsType = ComponentPropsWithRef<"div">;

/** The Props of `DrawerFooter`: those of a `div`. */
export type DrawerFooterPropsType = ComponentPropsWithRef<"div">;

/** What the root shares with the Parts inside it. */
type DrawerSharedType = {
    readonly snapPoints: readonly DrawerSnapPointType[] | undefined;
    readonly snapPoint: DrawerSnapPointType;
    readonly setSnapPoint: (snapPoint: DrawerSnapPointType) => void;
};

const DrawerContext = createContext<DrawerSharedType | null>(null);

/** Reads what the nearest Drawer shares, for the Part that `part` names. */
function useDrawer(part: string): DrawerSharedType {
    const shared = useContext(DrawerContext);
    if (shared === null) throw new Error(`${part} must be inside a Drawer.`);

    return shared;
}

/** The Part that a panel beside an upright handle is, for each side. */
const panelParts = {
    start: "panelStart",
    end: "panelEnd",
    left: "panelLeft",
    right: "panelRight",
} as const;

/** Gives the edge of the window that a side is, by the direction of the page. */
function edgeOf(side: DrawerSideType, element: Element | null): DrawerEdgeType {
    if (side !== "start" && side !== "end") return side;

    const rightToLeft = element !== null && isRtl(element);

    return (side === "start") === rightToLeft ? "right" : "left";
}

/** The CSS length of a snap point, upright or across. */
function lengthOf(point: DrawerSnapPointType, upright: boolean): string {
    if (typeof point === "string") return point;

    return `${String(point * 100)}${upright ? "dvh" : "dvw"}`;
}

/** Lets a pointer drag the element, with the newest of what it is given. */
function useDrag(element: HTMLElement | null, input: DrawerDragType): void {
    const latest = useRef(input);
    useEffect(() => {
        latest.current = input;
    });

    useEffect(() => {
        if (element === null) return undefined;

        return dragDrawer(element, () => latest.current);
    }, [element]);
}

/**
 * Holds the state of a Drawer. It is a Dialog with an edge, a handle and snap
 * points, so it takes a `DialogTrigger`, and a `DrawerContent` with a
 * `DialogTitle` and a `DialogClose`.
 *
 * A Drawer inside the content of another moves that one back while it is open.
 * That needs both to be modal.
 *
 * @example
 * <Drawer snapPoints={[0.4, 1]}>
 *     <DialogTrigger>Goal</DialogTrigger>
 *     <DrawerContent>
 *         <DrawerHeader>
 *             <DialogTitle>Daily goal</DialogTitle>
 *         </DrawerHeader>
 *         <DrawerFooter>
 *             <DialogClose>Done</DialogClose>
 *         </DrawerFooter>
 *     </DrawerContent>
 * </Drawer>
 * @see DrawerModule, the whole of it from a few Props.
 * @see Dialog, for what it does.
 */
export function Drawer({
    defaultOpen = drawerProps.defaultOpen.default,
    snapPoints: snapPointsProp,
    snapPoint: snapPointProp,
    defaultSnapPoint,
    onSnapPointChange,
    ...props
}: DrawerPropsType): ReactElement {
    const snapPoints = snapPointsProp?.length ? snapPointsProp : undefined;
    const [asked, setSnapPoint] = useValue<DrawerSnapPointType>({
        value: snapPointProp,
        defaultValue: defaultSnapPoint ?? snapPoints?.[0] ?? 1,
        onChange: onSnapPointChange,
    });
    const snapPoint =
        snapPoints?.find((point) => point === asked) ??
        snapPoints?.[0] ??
        asked;

    return (
        <DrawerContext value={{ snapPoints, snapPoint, setSnapPoint }}>
            <Dialog {...props} defaultOpen={defaultOpen} />
        </DrawerContext>
    );
}

/**
 * Renders the content of a Drawer at an edge of the window, with a handle. A
 * finger or the mouse can drag it: past a third of its size, or with a flick
 * towards its edge, it closes, and with snap points it goes to one of them.
 *
 * A box inside that can still scroll that way scrolls instead, and an element
 * with `data-swipe="off"` is not dragged.
 *
 * @throws {Error} When it is not inside a `Drawer`.
 * @example
 * <DrawerContent side="end">
 *     <DialogTitle>Filters</DialogTitle>
 * </DrawerContent>
 * @see {@link Drawer}
 */
export function DrawerContent({
    side = drawerProps.side.default,
    showHandle = drawerProps.showHandle.default,
    handleLabel,
    className,
    style,
    children,
    ref,
    ...props
}: DrawerContentPropsType): ReactElement {
    const { snapPoints, snapPoint, setSnapPoint } = useDrawer("DrawerContent");
    const { requestClose } = useDialog("DrawerContent");
    const [drawer, setDrawer] = useState<HTMLElement | null>(null);
    const { ref: panel, overflows } = useOverflow();
    const upright = side === "top" || side === "bottom";
    const sizes = snapPoints?.map((point) => lengthOf(point, upright));

    useDrag(drawer, {
        edge: () => edgeOf(side, drawer),
        sizes,
        onRelease(index) {
            flushSync(() => {
                if (index === null) {
                    // Only the buttons of an alert close it.
                    if (drawer?.role !== "alertdialog") requestClose();
                } else if (snapPoints) {
                    setSnapPoint(snapPoints[index] as DrawerSnapPointType);
                }
            });
        },
    });

    /** Goes to another snap point for an arrow, Home or End. */
    const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;

        const points = snapPoints as readonly DrawerSnapPointType[];
        // The arrow that points away from the edge makes it larger.
        const [larger, smaller] = (
            {
                bottom: ["ArrowUp", "ArrowDown"],
                top: ["ArrowDown", "ArrowUp"],
                left: ["ArrowRight", "ArrowLeft"],
                right: ["ArrowLeft", "ArrowRight"],
            } as const
        )[edgeOf(side, event.currentTarget)];
        const current = points.indexOf(snapPoint);
        const next = {
            [larger]: Math.min(current + 1, points.length - 1),
            [smaller]: Math.max(current - 1, 0),
            Home: 0,
            End: points.length - 1,
        }[event.key];
        if (next === undefined) return;

        event.preventDefault();
        setSnapPoint(points[next] as DrawerSnapPointType);
    };

    const handle = showHandle ? (
        <div
            data-slot="drawer-handle"
            className={drawerPartClassName(
                upright ? "handleAcross" : "handleUpright",
            )}
            {...(snapPoints
                ? {
                      role: "slider",
                      tabIndex: 0,
                      "aria-label": wordsOr(handleLabel, "Resize"),
                      "aria-orientation": upright ? "vertical" : "horizontal",
                      "aria-valuemin": 1,
                      "aria-valuemax": snapPoints.length,
                      "aria-valuenow": snapPoints.indexOf(snapPoint) + 1,
                      "aria-valuetext":
                          typeof snapPoint === "number"
                              ? `${String(Math.round(snapPoint * 100))}%`
                              : snapPoint,
                      onKeyDown,
                  }
                : { "aria-hidden": true })}
        />
    ) : null;
    // The handle is on the side that faces the middle of the window.
    const handleLast = side === "top" || side === "start" || side === "left";

    return (
        <Slot ref={setDrawer}>
            <DialogContent
                {...props}
                data-slot="drawer-content"
                data-side={side}
                data-snap-points={snapPoints ? "" : undefined}
                ref={ref as Ref<HTMLDialogElement>}
                padding="none"
                className={cn(drawerClassName({ side }), className)}
                style={
                    sizes && snapPoints
                        ? {
                              [upright ? "height" : "width"]: lengthOf(
                                  snapPoint,
                                  upright,
                              ),
                              ...style,
                          }
                        : style
                }
            >
                {handleLast ? null : handle}
                <div
                    data-slot="drawer-panel"
                    ref={panel}
                    // Safari gives a box that scrolls no tab stop of its own.
                    tabIndex={overflows ? 0 : undefined}
                    className={cn(
                        drawerPartClassName("panel"),
                        showHandle &&
                            !upright &&
                            drawerPartClassName(panelParts[side]),
                    )}
                >
                    {children}
                </div>
                {handleLast ? handle : null}
            </DialogContent>
        </Slot>
    );
}

/**
 * Renders the top of a Drawer, for its title and description.
 *
 * @throws {Error} When it is not inside a `Drawer`.
 * @example
 * <DrawerHeader>
 *     <DialogTitle>Daily goal</DialogTitle>
 * </DrawerHeader>
 * @see {@link DrawerContent}
 */
export function DrawerHeader({
    className,
    ...props
}: DrawerHeaderPropsType): ReactElement {
    useDrawer("DrawerHeader");

    return (
        <div
            data-slot="drawer-header"
            {...props}
            className={cn(drawerPartClassName("header"), className)}
        />
    );
}

/**
 * Renders the middle of a Drawer, which scrolls when it holds more than fits.
 *
 * @throws {Error} When it is not inside a `Drawer`.
 * @example
 * <DrawerBody>A long list.</DrawerBody>
 * @see {@link DrawerContent}
 */
export function DrawerBody({
    className,
    ...props
}: DrawerBodyPropsType): ReactElement {
    useDrawer("DrawerBody");
    const { ref: box, overflows } = useOverflow();

    return (
        <Slot ref={box}>
            <div
                tabIndex={overflows ? 0 : undefined}
                {...props}
                // Last, because a class looks for it.
                data-slot="drawer-body"
                className={cn(drawerPartClassName("body"), className)}
            />
        </Slot>
    );
}

/**
 * Renders the bottom of a Drawer, for its actions.
 *
 * @throws {Error} When it is not inside a `Drawer`.
 * @example
 * <DrawerFooter>
 *     <DialogClose>Done</DialogClose>
 * </DrawerFooter>
 * @see {@link DrawerContent}
 */
export function DrawerFooter({
    className,
    ...props
}: DrawerFooterPropsType): ReactElement {
    useDrawer("DrawerFooter");

    return (
        <div
            data-slot="drawer-footer"
            {...props}
            className={cn(drawerPartClassName("footer"), className)}
        />
    );
}
