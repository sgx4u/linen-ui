/**
 * The Parts of the styled Resizable: the root that holds the size, the panels and
 * the handle, which has the wiring of the Splitter Behavior.
 */

import {
    Children,
    createContext,
    useContext,
    useEffect,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    GripHorizontal,
    GripVertical,
} from "lucide-react";
import { cn } from "linen-ui";
import { bindSplitter } from "../core/splitter.js";
import { Slot, useOverflow } from "linen-ui/react";
import {
    resizableClassName,
    resizableGripClassName,
    resizableHandleClassName,
    resizablePanelClassName,
    resizableProps,
    resizableStepClassName,
    resizableStepsClassName,
    type ResizableDirectionType,
} from "../core/resizable-definition.js";

/** The props of `Resizable`, and every other one of a `div`. */
export type ResizablePropsType = Omit<
    ComponentPropsWithRef<"div">,
    "onResize"
> & {
    /**
     * `row` puts the panels side by side, `column` one above the other.
     *
     * @defaultValue `"row"`
     */
    readonly direction?: ResizableDirectionType | undefined;
    /**
     * The size of the first panel at the start, in percent, held between
     * `min` and `max`. A later change of this prop does not resize the panel.
     *
     * @defaultValue `50`
     */
    readonly size?: number | undefined;
    /**
     * The smallest size of the first panel, in percent.
     *
     * @defaultValue `0`
     */
    readonly min?: number | undefined;
    /**
     * The largest size of the first panel, in percent.
     *
     * @defaultValue `100`
     */
    readonly max?: number | undefined;
    /**
     * Called with each size a drag, a key or one of the two buttons beside the
     * handle gives the first panel.
     */
    readonly onResize?: ((size: number) => void) | undefined;
};

/** The props of `ResizablePanel`: those of a `div`, except `id`. */
export type ResizablePanelPropsType = Omit<ComponentPropsWithRef<"div">, "id">;

/** The props of `ResizableHandle`: those of a `div`, with a required name. */
export type ResizableHandlePropsType = Omit<
    ComponentPropsWithRef<"div">,
    | "role"
    | "children"
    | "aria-label"
    | "aria-controls"
    | "aria-orientation"
    | "aria-valuenow"
    | "aria-valuemin"
    | "aria-valuemax"
> & {
    /** The accessible name of the handle. */
    readonly "aria-label": string;
    /**
     * The words for the two buttons beside the handle, each after its `aria-label`.
     * @defaultValue `["smaller", "larger"]`
     */
    readonly stepLabels?:
        readonly [smaller: string, larger: string] | undefined;
};

/** Percent a press of a button beside the handle moves, as Page Up and Page Down do. */
const step = 10;

/** What a Resizable shares with its Parts. */
type ResizableSharedType = {
    /** Whether the panels are side by side or one above the other. */
    readonly direction: ResizableDirectionType;
    /** The size of the first panel, in percent. */
    readonly size: number;
    /** The smallest size of the first panel. */
    readonly min: number;
    /** The largest size of the first panel. */
    readonly max: number;
    /** The id of the first panel. */
    readonly firstId: string;
    /** Gives the first panel another size. */
    readonly resize: (size: number) => void;
    /** Called with each new size. */
    readonly onResize: ((size: number) => void) | undefined;
};

const ResizableContext = createContext<ResizableSharedType | null>(null);

/** Whether a child of the root is its first one. */
const FirstContext = createContext(false);

/**
 * Gives what the Resizable around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Resizable`.
 */
function useResizable(part: string): ResizableSharedType {
    const resizable = useContext(ResizableContext);
    if (resizable === null) {
        throw new Error(`${part} must be inside a Resizable.`);
    }

    return resizable;
}

/**
 * Holds two panels and the handle between them, and the size of the first one.
 * The first child is the first panel. It fills the element around it.
 *
 * @example
 * <Resizable size={30}>
 *     <ResizablePanel>Files</ResizablePanel>
 *     <ResizableHandle aria-label="Resize the sidebar" />
 *     <ResizablePanel>Editor</ResizablePanel>
 * </Resizable>
 * @see ResizableModule, the whole of it from a few Props.
 */
export function Resizable({
    direction = resizableProps.direction.default,
    size = resizableProps.size.default,
    min = resizableProps.min.default,
    max = resizableProps.max.default,
    onResize,
    className,
    children,
    ...props
}: ResizablePropsType): ReactElement {
    const firstId = useId();
    const [chosen, setChosen] = useState(size);
    const current = Math.min(max, Math.max(min, chosen));

    return (
        <ResizableContext
            value={{
                direction,
                size: current,
                min,
                max,
                firstId,
                resize: setChosen,
                onResize,
            }}
        >
            <div
                data-slot="resizable"
                {...props}
                className={cn(resizableClassName(direction), className)}
            >
                {/* `map` of React gives each box the key of its child. */}
                {Children.map(Children.toArray(children), (child, index) => (
                    <FirstContext value={index === 0}>{child}</FirstContext>
                ))}
            </div>
        </ResizableContext>
    );
}

/**
 * Renders one panel. The first one in the root has the size, and the other takes
 * what is left. A panel scrolls when its content does not fit.
 *
 * @throws {Error} When it is not inside a `Resizable`.
 * @example
 * <ResizablePanel className="p-3">Files</ResizablePanel>
 * @see {@link ResizableHandle}
 */
export function ResizablePanel({
    className,
    style,
    ...props
}: ResizablePanelPropsType): ReactElement {
    const { size, firstId } = useResizable("ResizablePanel");
    const first = useContext(FirstContext);
    const { ref: box, overflows } = useOverflow();

    return (
        <Slot ref={box}>
            <div
                data-slot="resizable-panel"
                // Safari gives a box that scrolls no tab stop of its own.
                tabIndex={overflows ? 0 : undefined}
                {...props}
                id={first ? firstId : undefined}
                className={cn(resizablePanelClassName(first), className)}
                style={
                    first ? { flexBasis: `${String(size)}%`, ...style } : style
                }
            />
        </Slot>
    );
}

/**
 * Renders the handle between the panels, a thin line with a small grip in the
 * middle. It is a focusable `separator` that reports the size of the first panel.
 * A drag or a key on it resizes that panel. The arrow keys move it one percent,
 * Page Up and Page Down ten, and Home and End to the limits.
 *
 * While it has the focus, as after a press on it, a button on each side of it moves
 * it ten percent, for a person who cannot drag. They are no tab stops, because
 * the keys do the same.
 *
 * @throws {Error} When it is not inside a `Resizable`.
 * @example
 * <ResizableHandle aria-label="Resize the sidebar" />
 * @see {@link ResizablePanel}
 */
export function ResizableHandle({
    className,
    ref,
    tabIndex = 0,
    stepLabels = ["smaller", "larger"],
    "aria-label": label,
    ...props
}: ResizableHandlePropsType): ReactElement {
    const { direction, size, min, max, firstId, resize, onResize } =
        useResizable("ResizableHandle");
    const handle = useRef<HTMLDivElement>(null);
    useImperativeHandle(
        ref ?? null,
        () => handle.current as HTMLDivElement,
        [],
    );
    // Read through a ref, so a new size does not end the drag that made it.
    const latest = useRef({ size, onResize });
    useLayoutEffect(() => {
        latest.current = { size, onResize };
    });

    useEffect(
        () =>
            bindSplitter({
                handle: handle.current as HTMLDivElement,
                direction,
                min,
                max,
                value: () => latest.current.size,
                onMove(next) {
                    resize(next);
                    latest.current.onResize?.(next);
                },
            }),
        [direction, min, max, resize],
    );

    const row = direction === "row";
    const Grip = row ? GripVertical : GripHorizontal;
    const steps = [
        { by: -step, off: size <= min, Icon: row ? ChevronLeft : ChevronUp },
        { by: step, off: size >= max, Icon: row ? ChevronRight : ChevronDown },
    ];

    return (
        <>
            <div
                data-slot="resizable-handle"
                // A drag here is not one of a Carousel or a Drawer around it.
                data-swipe="off"
                {...props}
                ref={handle}
                className={cn(resizableHandleClassName(direction), className)}
                role="separator"
                tabIndex={tabIndex}
                aria-label={label}
                aria-controls={firstId}
                aria-orientation={row ? "vertical" : "horizontal"}
                aria-valuenow={size}
                aria-valuemin={min}
                aria-valuemax={max}
            >
                <span
                    data-slot="resizable-grip"
                    aria-hidden="true"
                    className={resizableGripClassName(direction)}
                >
                    <Grip />
                </span>
            </div>
            <div
                data-slot="resizable-steps"
                className={resizableStepsClassName(direction)}
            >
                {steps.map(({ by, off, Icon }, index) => (
                    <button
                        data-slot="resizable-step"
                        key={by}
                        type="button"
                        tabIndex={-1}
                        aria-label={`${label}, ${stepLabels[index] as string}`}
                        disabled={off}
                        className={resizableStepClassName()}
                        onMouseDown={(event) => {
                            // The focus stays on the handle, which shows them.
                            event.preventDefault();
                        }}
                        onClick={() => {
                            // Rounded, as a sum of decimals can be 11.120000000000001.
                            const moved = Math.round((size + by) * 100) / 100;
                            const next = Math.min(max, Math.max(min, moved));
                            resize(next);
                            onResize?.(next);
                        }}
                    >
                        <Icon aria-hidden="true" />
                    </button>
                ))}
            </div>
        </>
    );
}
