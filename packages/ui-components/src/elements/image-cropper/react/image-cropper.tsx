/**
 * The styled ImageCropper: the root holds the picture, the window, the zoom and
 * the turn, and the Parts draw them.
 */

import {
    createContext,
    useContext,
    useEffect,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn, safeUrl, Slot, useFormReset, useValue } from "linen-ui/react";
import { clamp } from "@sgx4u/number";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    OutlineButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import { Slider, type SliderPropsType } from "../../slider/react/slider.js";
import {
    fitCrop,
    moveCrop,
    quarterTurns,
    resizeCrop,
    rotatedFrame,
    viewOf,
    wholeCrop,
    zoomCrop,
    type CropFrameType,
    type CropHandleType,
    type CropType,
} from "../core/crop-geometry.js";
import {
    imageCropperAreaClassName,
    imageCropperClassName,
    imageCropperHandleClassName,
    imageCropperProps,
    imageCropperWindowClassName,
    type ImageCropperShapeType,
} from "../core/image-cropper-definition.js";

/** What `onCropChange` is told besides the crop, for `cropImage`. */
export type ImageCropDetailsType = {
    /** The turn in degrees. */
    readonly rotation: number;
    /** The zoom. */
    readonly zoom: number;
    /** The loaded picture. */
    readonly image: HTMLImageElement;
};

/** The Props of an `ImageCropper`, and every other one of a `div`. */
export type ImageCropperPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "onChange"
> & {
    /** The address of the picture. A new one starts over. */
    readonly src: string;
    /** What the picture shows. */
    readonly alt: string;
    /** The `crossOrigin` of the picture, which `cropImage` needs for one of another origin. */
    readonly crossOrigin?: "anonymous" | "use-credentials" | undefined;
    /**
     * The width over the height of the window, in pixels of the picture, such as
     * `16 / 9`. Left out it is free, or 1 when `shape` is `round`.
     */
    readonly aspect?: number | undefined;
    /**
     * The outline of the window: `rectangle` or `round`.
     * @defaultValue `"rectangle"`
     */
    readonly shape?: ImageCropperShapeType | undefined;
    /**
     * The part to keep, in shares of the picture as it is turned, from 0 to 1.
     * Giving it controls the ImageCropper.
     */
    readonly crop?: CropType | undefined;
    /** The part to start with. It is the largest that fits when left out. */
    readonly defaultCrop?: CropType | undefined;
    /**
     * Runs when the part or the turn changes, and once when the picture has
     * loaded. A `zoom` of the parent that leaves the part as it is does not run
     * it.
     */
    readonly onCropChange?:
        ((crop: CropType, details: ImageCropDetailsType) => void) | undefined;
    /** The zoom. Giving it controls it. */
    readonly zoom?: number | undefined;
    /**
     * The zoom to start with.
     * @defaultValue `1`
     */
    readonly defaultZoom?: number | undefined;
    /** Runs with each zoom that is asked for. */
    readonly onZoomChange?: ((zoom: number) => void) | undefined;
    /**
     * The largest zoom.
     * @defaultValue `3`
     */
    readonly maxZoom?: number | undefined;
    /** The turn in degrees. Giving it controls it. */
    readonly rotation?: number | undefined;
    /**
     * The turn to start with. The picture grows while it is turned, so the
     * window never leaves it.
     * @defaultValue `0`
     */
    readonly defaultRotation?: number | undefined;
    /** Runs with each turn that is asked for. */
    readonly onRotationChange?: ((rotation: number) => void) | undefined;
    /**
     * The name the part to keep is sent under in a form: JSON with `x`, `y`,
     * `width` and `height` as shares of the turned picture, and `rotation`.
     */
    readonly name?: string | undefined;
    /**
     * Whether lines in thirds show while the window moves.
     * @defaultValue `true`
     */
    readonly grid?: boolean | undefined;
};

/** What the ImageCropper shares with its Parts. */
type ImageCropperSharedType = {
    /** The address of the picture, when it is safe. */
    readonly src: string | undefined;
    /** What the picture shows. */
    readonly alt: string;
    /** The `crossOrigin` of the picture. */
    readonly crossOrigin: ImageCropperPropsType["crossOrigin"];
    /** The size of the picture, or `null` before it has loaded. */
    readonly natural: {
        readonly width: number;
        readonly height: number;
    } | null;
    /** Keeps the loaded picture. */
    readonly loaded: (image: HTMLImageElement) => void;
    /** The box of the turned picture, once it has loaded. */
    readonly frame: CropFrameType | null;
    /** The turn. */
    readonly rotation: number;
    /** The zoom. */
    readonly zoom: number;
    /** The largest zoom. */
    readonly maxZoom: number;
    /** The outline of the window. */
    readonly shape: ImageCropperShapeType;
    /** The part to keep. */
    readonly crop: CropType;
    /** The part of the frame that shows. */
    readonly view: CropType;
    /** The width over the height of the window in shares, when it is fixed. */
    readonly ratio: number | undefined;
    /** Whether lines in thirds show while it moves. */
    readonly grid: boolean;
    /** Changes the window, and the view when given. */
    readonly change: (crop: CropType, view?: CropType) => void;
    /** Zooms around a point of the area, the middle of the window when left out. */
    readonly zoomTo: (
        zoom: number,
        at?: readonly [number, number],
        from?: { readonly view: CropType; readonly crop: CropType },
    ) => void;
    /** Turns the picture. */
    readonly setRotation: (rotation: number) => void;
    /** Goes back to how it started. */
    readonly reset: () => void;
};

const ImageCropperContext = createContext<ImageCropperSharedType | null>(null);

/**
 * Gives what the ImageCropper around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `ImageCropper`.
 */
function useImageCropper(part: string): ImageCropperSharedType {
    const shared = useContext(ImageCropperContext);
    if (shared === null) {
        throw new Error(`${part} must be inside an ImageCropper.`);
    }

    return shared;
}

/** A crop and a turn, as text that tells whether either changed. */
function keyOf(crop: CropType, rotation: number): string {
    return [crop.x, crop.y, crop.width, crop.height, rotation]
        .map((part) => part.toFixed(6))
        .join();
}

/**
 * Holds a picture and the window that chooses the part of it to keep.
 *
 * The window is in shares of the picture, so it says the same at any size. Give
 * the loaded picture from `onCropChange` and the crop to `cropImage` to get the
 * file.
 *
 * @example
 * <ImageCropper src="/cover.jpg" alt="Cover" aspect={16 / 9}>
 *     <ImageCropperArea />
 *     <ImageCropperZoom />
 *     <ImageCropperReset />
 * </ImageCropper>
 */
export function ImageCropper({
    src: source,
    alt,
    crossOrigin,
    shape = imageCropperProps.shape.default,
    aspect = shape === "round" ? 1 : undefined,
    crop: cropProp,
    defaultCrop,
    onCropChange,
    zoom: zoomProp,
    defaultZoom = imageCropperProps.defaultZoom.default,
    onZoomChange,
    maxZoom = imageCropperProps.maxZoom.default,
    rotation: rotationProp,
    defaultRotation = imageCropperProps.defaultRotation.default,
    onRotationChange,
    grid = imageCropperProps.grid.default,
    name,
    className,
    children,
    ...props
}: ImageCropperPropsType): ReactElement {
    const src = safeUrl(source, "src");
    const [picture, setPicture] = useState<{
        readonly src: string | undefined;
        readonly image: HTMLImageElement;
        readonly width: number;
        readonly height: number;
    } | null>(null);
    const [own, setOwn] = useState<CropType | undefined>(defaultCrop);
    const [from, setFrom] = useState({ x: 0, y: 0 });
    const [zoomValue, setZoom] = useValue({
        value: zoomProp,
        defaultValue: defaultZoom,
        onChange: onZoomChange,
    });
    const [rotation, setRotation] = useValue({
        value: rotationProp,
        defaultValue: defaultRotation,
        onChange: onRotationChange,
    });
    const [lastSrc, setLastSrc] = useState(src);
    if (lastSrc !== src) {
        setLastSrc(src);
        setOwn(defaultCrop);
        setFrom({ x: 0, y: 0 });
    }

    const natural = picture !== null && picture.src === src ? picture : null;
    const frame = natural === null ? null : rotatedFrame(natural, rotation);
    /** Keeps a zoom inside what is allowed. */
    const zoomWithin = (value: number): number =>
        clamp({ value, lower: 1, upper: maxZoom }) as number;
    const zoom = zoomWithin(zoomValue);
    /** Gives the ratio of the window in a picture of this size. */
    const ratioIn = (size: typeof frame): number | undefined =>
        aspect === undefined || size === null
            ? undefined
            : (aspect * size.height) / size.width;
    const ratio = ratioIn(frame);
    const crop = fitCrop({
        crop: cropProp ?? own ?? wholeCrop,
        ratio,
        limit: 1 / zoom,
    });
    const view = viewOf(from, crop, zoom);

    const shown =
        natural === null ? "" : `${keyOf(crop, rotation)} ${String(src)}`;
    const reported = useRef("");
    /** Tells the parent a crop, unless it was told it and shows it. */
    const report = (next: CropType, turn: number, scale: number): void => {
        const key = `${keyOf(next, turn)} ${String(src)}`;
        if (natural === null) return;
        // One it was told and did not take is told again.
        if (key === reported.current && key === shown) return;

        reported.current = key;
        onCropChange?.(next, {
            rotation: turn,
            zoom: scale,
            image: natural.image,
        });
    };
    // What the ImageCropper fits by itself, such as at the load or for a new
    // `aspect`, is told here; what the user does is told as it happens.
    const latest = useRef<() => void>(null);
    useLayoutEffect(() => {
        latest.current = () => {
            report(crop, rotation, zoom);
        };
    });
    useEffect(() => {
        if (shown !== "") (latest.current as () => void)();
    }, [shown]);

    /** Shows the picture as it started. */
    const reset = (): void => {
        setZoom(defaultZoom);
        setRotation(defaultRotation);
        setOwn(defaultCrop);
        setFrom({ x: 0, y: 0 });
        if (natural === null) return;

        // A parent that holds the crop hears it.
        const scale = zoomWithin(defaultZoom);
        const next = fitCrop({
            crop: defaultCrop ?? wholeCrop,
            ratio: ratioIn(rotatedFrame(natural, defaultRotation)),
            limit: 1 / scale,
        });
        report(next, defaultRotation, scale);
    };
    const resets = useFormReset(() => {
        // What the parent holds stays.
        if (zoomProp === undefined) setZoom(defaultZoom);
        if (rotationProp === undefined) setRotation(defaultRotation);
        setOwn(defaultCrop);
        setFrom({ x: 0, y: 0 });
    });

    /** Keeps a new window, and tells it. */
    const change = (next: CropType, nextView?: CropType): void => {
        setOwn(next);
        if (nextView !== undefined) setFrom(nextView);
        report(next, rotation, zoom);
    };

    return (
        <ImageCropperContext
            value={{
                src,
                alt,
                crossOrigin,
                natural,
                loaded: (image) => {
                    if (natural?.image === image) return;

                    // Another picture was there before.
                    if (picture !== null && picture.src !== src) {
                        setZoom(defaultZoom);
                        setRotation(defaultRotation);
                    }
                    setPicture({
                        src,
                        image,
                        width: image.naturalWidth,
                        height: image.naturalHeight,
                    });
                },
                frame,
                rotation,
                zoom,
                maxZoom,
                shape,
                crop,
                view,
                ratio,
                grid,
                change,
                zoomTo: (value, at, start = { view, crop }) => {
                    const next = clamp({
                        value,
                        lower: 1,
                        upper: maxZoom,
                    }) as number;
                    const result = zoomCrop({
                        ...start,
                        zoom: next,
                        atX:
                            at?.[0] ??
                            (start.crop.x +
                                start.crop.width / 2 -
                                start.view.x) /
                                start.view.width,
                        atY:
                            at?.[1] ??
                            (start.crop.y +
                                start.crop.height / 2 -
                                start.view.y) /
                                start.view.height,
                    });
                    setZoom(next);
                    setOwn(result.crop);
                    setFrom(result.view);
                    report(result.crop, rotation, next);
                },
                setRotation,
                reset,
            }}
        >
            <Slot ref={resets}>
                <div
                    data-slot="image-cropper"
                    {...props}
                    className={cn(imageCropperClassName(), className)}
                >
                    {children}
                    {name !== undefined && (
                        <input
                            type="hidden"
                            name={name}
                            value={JSON.stringify({ ...crop, rotation })}
                        />
                    )}
                </div>
            </Slot>
        </ImageCropperContext>
    );
}

/**
 * Renders the turned picture so that `box`, in shares of the frame, fills the
 * element around it.
 */
function Picture({
    box,
    ...props
}: ComponentPropsWithRef<"img"> & {
    /** The part of the frame to show. */
    readonly box: CropType;
}): ReactElement {
    const { src, crossOrigin, frame, natural, rotation } =
        useImageCropper("Picture");
    const size =
        frame === null || natural === null
            ? { width: "100%", height: "100%" }
            : {
                  width: `${String((natural.width * frame.scale * 100) / frame.width)}%`,
                  height: `${String((natural.height * frame.scale * 100) / frame.height)}%`,
              };

    return (
        <span
            data-slot="image-cropper-stage"
            className="pointer-events-none absolute block"
            style={{
                left: `${String((-box.x / box.width) * 100)}%`,
                top: `${String((-box.y / box.height) * 100)}%`,
                width: `${String(100 / box.width)}%`,
                height: `${String(100 / box.height)}%`,
            }}
        >
            <img
                data-slot="image-cropper-picture"
                {...props}
                src={src}
                crossOrigin={crossOrigin}
                draggable={false}
                className="absolute top-1/2 left-1/2 max-w-none"
                style={{
                    ...size,
                    transform: `translate(-50%, -50%) rotate(${String(rotation)}deg)`,
                }}
            />
        </span>
    );
}

/** A shape of the frame before the picture has loaded. */
const emptyRatio = 4 / 3;

/** The Props of an `ImageCropperArea`, and every other one of a `div`. */
export type ImageCropperAreaPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * The words a screen reader gets for the window and its keys.
     * @defaultValue English words
     */
    readonly labels?:
        | {
              readonly window?: string | undefined;
              readonly hint?: string | undefined;
              readonly value?:
                  | ((
                        left: number,
                        top: number,
                        width: number,
                        height: number,
                    ) => string)
                  | undefined;
          }
        | undefined;
};

/** The smallest window, as a share of what shows. */
const smallest = 0.15;

/** The handles of a free window, and of one with a fixed shape. */
const allHandles: readonly CropHandleType[] = [
    "n",
    "e",
    "s",
    "w",
    "nw",
    "ne",
    "se",
    "sw",
];
const cornerHandles: readonly CropHandleType[] = ["nw", "ne", "se", "sw"];

/** What a press began: where, and what it moves. */
type GestureType = {
    readonly id: number;
    readonly x: number;
    readonly y: number;
    readonly view: CropType;
    readonly crop: CropType;
    /** `window`, a handle, or `picture` for the rest. */
    readonly target: CropHandleType | "window" | "picture";
    /** Whether the pointer has gone far enough to be a drag. */
    moved: boolean;
};

/** Two fingers: how far apart they began, and the zoom and crop then. */
type PinchType = {
    readonly distance: number;
    readonly zoom: number;
    readonly view: CropType;
    readonly crop: CropType;
};

/** The distance between two points, and the point half way. */
function between(
    points: readonly (readonly [number, number])[],
): readonly [distance: number, x: number, y: number] {
    const [[ax, ay], [bx, by]] = points as [
        readonly [number, number],
        readonly [number, number],
    ];

    return [Math.hypot(bx - ax, by - ay), (ax + bx) / 2, (ay + by) / 2];
}

/** Tells whether an element is in a disabled `fieldset`. */
function isOff(element: Element): boolean {
    return element.closest("fieldset:disabled") !== null;
}

/**
 * Renders the picture, the dark cover around the window and the window with its
 * handles.
 *
 * Drag the window or a handle; a fixed shape has its four corners. Drag the
 * picture around it to move it when zoomed, or press it to bring that place into
 * the window. Two fingers, or the wheel with Control, zoom. The window takes
 * focus: the arrows move it one percent, and with Shift they resize it. The
 * picture is not mirrored in right to left. In a disabled `fieldset` nothing
 * moves.
 *
 * Its height is at most `--cropper-height`, `24rem` unless a `className` sets it.
 *
 * @throws {Error} When it is not inside an `ImageCropper`.
 * @example
 * <ImageCropperArea className="[--cropper-height:18rem]" />
 * @see {@link ImageCropper}
 */
export function ImageCropperArea({
    labels,
    className,
    style,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    ref,
    ...props
}: ImageCropperAreaPropsType): ReactElement {
    const shared = useImageCropper("ImageCropperArea");
    const { crop, view, ratio, zoom, frame } = shared;
    const [moving, setMoving] = useState(false);
    const [spoken, setSpoken] = useState("");
    const area = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => area.current as HTMLDivElement, []);
    const gesture = useRef<GestureType | null>(null);
    const points = useRef(new Map<number, readonly [number, number]>());
    const pinch = useRef<PinchType | null>(null);
    const latest = useRef(shared);
    useEffect(() => {
        latest.current = shared;
    });
    // React's `wheel` listener cannot stop the page from zooming.
    useEffect(() => {
        const node = area.current as HTMLDivElement;
        const wheel = (event: WheelEvent): void => {
            if (!event.ctrlKey || isOff(node)) return;

            event.preventDefault();
            const box = node.getBoundingClientRect();
            latest.current.zoomTo(
                latest.current.zoom * Math.exp(-event.deltaY / 200),
                [
                    (event.clientX - box.left) / box.width,
                    (event.clientY - box.top) / box.height,
                ],
            );
        };
        node.addEventListener("wheel", wheel, { passive: false });

        return () => {
            node.removeEventListener("wheel", wheel);
        };
    }, []);

    /** Gives a share as a whole percent. */
    const percent = (value: number): number => Math.round(value * 100);
    const {
        window: windowWords = "Crop window",
        hint = "Arrow keys move it. Shift and arrow keys resize it.",
        value: valueWords = (
            left: number,
            top: number,
            width: number,
            height: number,
        ) =>
            `Left ${String(left)}%, top ${String(top)}%, width ${String(width)}%, height ${String(height)}%`,
    } = labels ?? {};
    /** Tells a screen reader where the window is. */
    const say = (next: CropType): void => {
        setSpoken(
            valueWords(
                percent(next.x),
                percent(next.y),
                percent(next.width),
                percent(next.height),
            ),
        );
    };
    const bounds = view;
    const minimum = smallest / zoom;
    const frameRatio = frame === null ? emptyRatio : frame.width / frame.height;
    const place = {
        left: `${String((crop.x - view.x) * zoom * 100)}%`,
        top: `${String((crop.y - view.y) * zoom * 100)}%`,
        width: `${String(crop.width * zoom * 100)}%`,
        height: `${String(crop.height * zoom * 100)}%`,
    };
    /** Lets go of a pointer. */
    const end = (id: number): void => {
        points.current.delete(id);
        if (points.current.size < 2) pinch.current = null;
        if (gesture.current?.id === id) gesture.current = null;
        setMoving(false);
    };

    return (
        <div
            data-slot="image-cropper-area"
            // A drag here is not one of a Carousel or a Drawer around it.
            data-swipe="off"
            dir="ltr"
            data-moving={moving || undefined}
            {...props}
            ref={area}
            className={cn(imageCropperAreaClassName(), className)}
            style={
                {
                    aspectRatio: String(frameRatio),
                    width: `min(100%, calc(var(--cropper-height) * ${String(frameRatio)}))`,
                    ...style,
                } as CSSProperties
            }
            onPointerDown={(event) => {
                onPointerDown?.(event);
                if (frame === null || event.button !== 0) return;
                if (isOff(event.currentTarget)) return;

                event.currentTarget.setPointerCapture(event.pointerId);
                points.current.set(event.pointerId, [
                    event.clientX,
                    event.clientY,
                ]);
                if (points.current.size === 2) {
                    const [distance] = between([...points.current.values()]);
                    pinch.current = { distance, zoom, view, crop };
                    gesture.current = null;
                    return;
                }
                const target = (event.target as Element).closest<HTMLElement>("[data-crop]")
                    ?.dataset["crop"] as GestureType["target"] | undefined;
                gesture.current = {
                    id: event.pointerId,
                    x: event.clientX,
                    y: event.clientY,
                    view,
                    crop,
                    target: target ?? "picture",
                    moved: false,
                };
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event);
                if (!points.current.has(event.pointerId)) return;
                if (isOff(event.currentTarget)) return;

                points.current.set(event.pointerId, [
                    event.clientX,
                    event.clientY,
                ]);
                const box = event.currentTarget.getBoundingClientRect();
                const two = pinch.current;
                if (two !== null) {
                    const [distance, x, y] = between([
                        ...points.current.values(),
                    ]);
                    setMoving(true);
                    shared.zoomTo(
                        two.zoom * (distance / two.distance),
                        [
                            (x - box.left) / box.width,
                            (y - box.top) / box.height,
                        ],
                        two,
                    );
                    return;
                }
                const start = gesture.current;
                if (start === null || start.id !== event.pointerId) return;

                const dx = event.clientX - start.x;
                const dy = event.clientY - start.y;
                if (!start.moved && Math.hypot(dx, dy) < 3) return;

                start.moved = true;
                setMoving(true);
                const across = (dx / box.width) * start.view.width;
                const down = (dy / box.height) * start.view.height;
                if (start.target === "window") {
                    shared.change(
                        moveCrop(start.crop, across, down, start.view),
                    );
                } else if (start.target === "picture") {
                    // The picture goes under the window, which stays put.
                    const moved = moveCrop(
                        start.view,
                        -across,
                        -down,
                        wholeCrop,
                    );
                    shared.change(
                        {
                            ...start.crop,
                            x: start.crop.x + moved.x - start.view.x,
                            y: start.crop.y + moved.y - start.view.y,
                        },
                        moved,
                    );
                } else {
                    shared.change(
                        resizeCrop({
                            crop: start.crop,
                            handle: start.target,
                            across,
                            down,
                            bounds: start.view,
                            ratio,
                            minimum,
                        }),
                    );
                }
            }}
            onPointerUp={(event) => {
                onPointerUp?.(event);
                const start = gesture.current;
                if (
                    start !== null &&
                    start.id === event.pointerId &&
                    !start.moved &&
                    start.target === "picture" &&
                    !isOff(event.currentTarget)
                ) {
                    const box = event.currentTarget.getBoundingClientRect();
                    const x =
                        view.x +
                        ((event.clientX - box.left) / box.width) * view.width;
                    const y =
                        view.y +
                        ((event.clientY - box.top) / box.height) * view.height;
                    shared.change(
                        moveCrop(
                            crop,
                            x - crop.width / 2 - crop.x,
                            y - crop.height / 2 - crop.y,
                            bounds,
                        ),
                    );
                }
                end(event.pointerId);
            }}
            onPointerCancel={(event) => {
                onPointerCancel?.(event);
                end(event.pointerId);
            }}
        >
            <Picture
                box={view}
                data-slot="image-cropper-image"
                alt={shared.alt}
                ref={(node) => {
                    if (node?.complete === true && node.naturalWidth > 0) {
                        shared.loaded(node);
                    }
                }}
                onLoad={(event) => {
                    shared.loaded(event.currentTarget);
                }}
            />
            {frame !== null && (
                <div
                    data-slot="image-cropper-window"
                    data-crop="window"
                    role="group"
                    // The window is the control of the keys.
                    tabIndex={0}
                    aria-label={windowWords}
                    aria-description={hint}
                    className={imageCropperWindowClassName(shared.shape)}
                    style={place}
                    onKeyDown={(event) => {
                        if (event.altKey || event.ctrlKey || event.metaKey)
                            return;

                        const step = {
                            ArrowLeft: [-1, 0],
                            ArrowRight: [1, 0],
                            ArrowUp: [0, -1],
                            ArrowDown: [0, 1],
                        }[event.key];
                        if (step === undefined || isOff(event.currentTarget))
                            return;

                        event.preventDefault();
                        const [across, down] = step.map(
                            (part) => (part * 0.01) / zoom,
                        ) as [number, number];
                        const next = event.shiftKey
                            ? resizeCrop({
                                  crop,
                                  handle: "se",
                                  across,
                                  down,
                                  bounds,
                                  ratio,
                                  minimum,
                              })
                            : // The part that shows follows it.
                              moveCrop(crop, across, down, wholeCrop);
                        shared.change(next);
                        say(next);
                    }}
                >
                    {shared.grid && (
                        <span
                            data-slot="image-cropper-grid"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-[linear-gradient(to_right,transparent_33.1%,var(--light)_33.1%,var(--light)_33.6%,transparent_33.6%,transparent_66.4%,var(--light)_66.4%,var(--light)_66.9%,transparent_66.9%),linear-gradient(to_bottom,transparent_33.1%,var(--light)_33.1%,var(--light)_33.6%,transparent_33.6%,transparent_66.4%,var(--light)_66.4%,var(--light)_66.9%,transparent_66.9%)] opacity-0 transition-opacity duration-fast group-data-moving/area:opacity-100 motion-reduce:transition-none"
                        />
                    )}
                    {(ratio === undefined ? allHandles : cornerHandles).map(
                        (handle) => {
                            const classes = imageCropperHandleClassName(handle);

                            return (
                                <span
                                    key={handle}
                                    data-slot="image-cropper-handle"
                                    data-crop={handle}
                                    aria-hidden="true"
                                    className={classes.target}
                                >
                                    <span className={classes.mark} />
                                </span>
                            );
                        },
                    )}
                </div>
            )}
            <span
                data-slot="image-cropper-status"
                aria-live="polite"
                className="sr-only"
            >
                {spoken}
            </span>
        </div>
    );
}

/** The Props of an `ImageCropperZoom` and of an `ImageCropperRotation`: a Slider's. */
export type ImageCropperSliderPropsType = Omit<
    SliderPropsType,
    | "label"
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "min"
    | "max"
    | "step"
> & {
    /**
     * The distance between two values.
     * @defaultValue `0.01` for the zoom and `1` for the rotation
     */
    readonly step?: number | undefined;
    /**
     * The name.
     * @defaultValue `"Zoom"` or `"Rotation"`
     */
    readonly label?: string | undefined;
};

/**
 * Renders a Slider from 1 to `maxZoom` that zooms the picture.
 *
 * @throws {Error} When it is not inside an `ImageCropper`.
 * @example
 * <ImageCropperZoom />
 * @see {@link ImageCropper}
 */
export function ImageCropperZoom({
    label = "Zoom",
    step = 0.01,
    valueText = (value) => `${String(Math.round(value * 100))}%`,
    ...props
}: ImageCropperSliderPropsType): ReactElement {
    const { zoom, maxZoom, zoomTo } = useImageCropper("ImageCropperZoom");

    return (
        <Slider
            data-slot="image-cropper-zoom"
            {...props}
            label={label}
            step={step}
            valueText={valueText}
            min={1}
            max={maxZoom}
            value={zoom}
            onValueChange={(value) => {
                zoomTo(value as number);
            }}
        />
    );
}

/**
 * Renders a Slider that straightens the picture, from 44 degrees one way to 44
 * the other, around the quarter turn it is in.
 *
 * @throws {Error} When it is not inside an `ImageCropper`.
 * @example
 * <ImageCropperRotation />
 * @see {@link ImageCropper}
 */
export function ImageCropperRotation({
    label = "Rotation",
    valueText = (value) => `${String(value)}°`,
    ...props
}: ImageCropperSliderPropsType): ReactElement {
    const { rotation, setRotation } = useImageCropper("ImageCropperRotation");
    const quarter = quarterTurns(rotation) * 90;

    return (
        <Slider
            data-slot="image-cropper-rotation"
            {...props}
            label={label}
            valueText={valueText}
            min={-44}
            max={44}
            value={rotation - quarter}
            onValueChange={(value) => {
                setRotation(quarter + (value as number));
            }}
        />
    );
}

/** The Props of an `ImageCropperPreview`, and every other one of a `div`. */
export type ImageCropperPreviewPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
>;

/**
 * Renders a small live copy of the part that is kept, drawn by CSS. It is as wide
 * as its `className` makes it, and takes the shape of the window.
 *
 * @throws {Error} When it is not inside an `ImageCropper`.
 * @example
 * <ImageCropperPreview className="w-32" />
 * @see {@link ImageCropper}
 */
export function ImageCropperPreview({
    className,
    style,
    ...props
}: ImageCropperPreviewPropsType): ReactElement {
    const { crop, frame, shape } = useImageCropper("ImageCropperPreview");
    const ratio =
        frame === null
            ? emptyRatio
            : (crop.width * frame.width) / (crop.height * frame.height);

    return (
        <div
            data-slot="image-cropper-preview"
            aria-hidden="true"
            dir="ltr"
            {...props}
            className={cn(
                "relative w-32 overflow-hidden bg-muted",
                shape === "round" ? "rounded-full" : "rounded-md",
                className,
            )}
            style={{ aspectRatio: String(ratio), ...style }}
        >
            {frame !== null && <Picture box={crop} alt="" />}
        </div>
    );
}

/**
 * Renders a Button that goes back to the window, zoom and turn it started with. An
 * icon alone as its children is named Reset.
 *
 * @throws {Error} When it is not inside an `ImageCropper`.
 * @example
 * <ImageCropperReset />
 * @see {@link ImageCropper}
 */
export function ImageCropperReset({
    label,
    children,
    onClick,
    ...props
}: Omit<ButtonPropsType, "variant" | "size"> &
    OutlineButtonType &
    SmallButtonType): ReactElement {
    const { reset } = useImageCropper("ImageCropperReset");
    const words = isDrawn(children) ? children : label;

    return (
        <Button
            data-slot="image-cropper-reset"
            size="sm"
            variant="outline"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, "Reset", label)}
            onClick={(event) => {
                reset();

                return onClick?.(event);
            }}
        >
            {isDrawn(words) ? (
                words
            ) : (
                <>
                    <RotateCcw className="size-4" aria-hidden="true" />
                    Reset
                </>
            )}
        </Button>
    );
}
