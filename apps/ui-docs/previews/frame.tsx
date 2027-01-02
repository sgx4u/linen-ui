/**
 * The pieces every scene is made of. A scene is a picture of 1200 by 675 pixels
 * with real Components in it, placed, turned and zoomed.
 */
import type { CSSProperties, JSX, ReactNode } from "react";
import { cn } from "linen-ui";

/** The theme of a part, when it differs from the theme of the picture. */
type ThemeType = "dark";

type ToneType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

/** Something the script does before it takes the picture. */
export type SceneActionType = {
    type: "hover" | "click" | "rightClick" | "press" | "fill" | "wait" | "drag";
    /** A Playwright selector. The first match is used. */
    target?: string;
    /** The `<Live>` part the target is in. Without it, the scene itself. */
    live?: string;
    /** The key to press, the text to fill, or the milliseconds to wait. */
    value?: string;
    /** How far to drag, in pixels of the picture. */
    by?: [x: number, y: number];
};

type ScenePropsType = {
    /** The color of the light behind the parts. None is a plain gray one. */
    tone?: ToneType;
    /** A second color, in the other corner. */
    toneEnd?: ToneType;
    /** What is drawn on the backdrop. */
    pattern?: "none" | "dots" | "grid" | "lines" | "rings";
    /** A picture of `images/nature` as the backdrop, by its number. */
    photo?: number;
    /** How much the picture of the backdrop is blurred, in pixels. */
    photoBlur?: number;
    className?: string;
    children: ReactNode;
};

const PATTERNS = {
    none: undefined,
    dots: {
        backgroundImage: "radial-gradient(var(--muted) 1.5px, transparent 1.5px)",
        backgroundSize: "28px 28px",
    },
    grid: {
        backgroundImage: "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        backgroundPosition: "-1px -1px",
    },
    lines: {
        backgroundImage: "repeating-linear-gradient(135deg, var(--border) 0 1px, transparent 1px 14px)",
    },
    rings: {
        backgroundImage: "repeating-radial-gradient(circle at 50% 50%, transparent 0 78px, var(--border) 78px 79.5px)",
    },
} satisfies Record<string, CSSProperties | undefined>;

/** Renders the whole picture: the backdrop and the parts on it. */
export function Scene({
    tone,
    toneEnd = tone,
    pattern = "none",
    photo,
    photoBlur = 0,
    className,
    children,
}: ScenePropsType): JSX.Element {
    const start = tone === undefined ? "var(--muted)" : `var(--tone-${tone})`;
    const end =
        toneEnd === undefined ? "var(--muted)" : `var(--tone-${toneEnd})`;

    return (
        <div
            className={cn(
                "relative h-168.75 w-300 overflow-hidden bg-background-light text-foreground",
                className,
            )}
        >
            {photo === undefined ? (
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: `radial-gradient(60% 80% at 8% 0%, color-mix(in oklab, ${start} 30%, transparent), transparent), radial-gradient(60% 80% at 96% 100%, color-mix(in oklab, ${end} 26%, transparent), transparent)`,
                    }}
                />
            ) : (
                <img
                    src={`/assets/images/nature/${photo}.webp`}
                    alt=""
                    className="absolute inset-0 size-full scale-110 object-cover"
                    style={{ filter: `blur(${photoBlur}px)` }}
                />
            )}
            {pattern !== "none" && (
                <div
                    className="absolute inset-0"
                    style={{
                        ...PATTERNS[pattern],
                        maskImage: "radial-gradient(75% 85% at 50% 50%, #000, transparent)",
                    }}
                />
            )}
            {children}
        </div>
    );
}

type PlanePropsType = {
    /** Where the middle of the part is, in the 1200 by 675 pixels. */
    x: number;
    y: number;
    /** The width before the zoom. Without it, as wide as what is in it. */
    width?: number;
    height?: number;
    /** The zoom. A card shows the picture at a third, so parts are large. */
    scale?: number;
    /** Turned in the plane of the picture, in degrees. */
    rotate?: number;
    /** Tilted into the picture, in degrees: the top away, the side away. */
    tiltX?: number;
    tiltY?: number;
    /** Out of focus, in pixels. */
    blur?: number;
    /** See-through, for what is only the setting. */
    opacity?: number;
    theme?: ThemeType;
    className?: string;
    children: ReactNode;
};

/** Places a part in the picture: anywhere, at any zoom and angle. */
export function Plane({
    x,
    y,
    width,
    height,
    scale = 1,
    rotate = 0,
    tiltX = 0,
    tiltY = 0,
    blur = 0,
    opacity,
    theme,
    className,
    children,
}: PlanePropsType): JSX.Element {
    const isTilted = tiltX !== 0 || tiltY !== 0;

    return (
        <div
            className={cn("absolute w-max text-foreground", theme, className)}
            style={{
                left: x,
                top: y,
                width,
                height,
                opacity,
                filter: blur === 0 ? undefined : `blur(${blur}px)`,
                transform: [
                    isTilted && "perspective(1800px)",
                    "translate(-50%, -50%)",
                    isTilted && `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
                    `rotate(${rotate}deg) scale(${scale})`,
                ]
                    .filter(Boolean)
                    .join(" "),
            }}
        >
            {children}
        </div>
    );
}

/** The soft, deep shadow of everything that floats in a scene. */
export const FLOAT_SHADOW = "shadow-[0_2px_4px_rgb(0_0_0/0.05),0_12px_24px_-6px_rgb(0_0_0/0.12),0_40px_64px_-16px_rgb(0_0_0/0.22)] dark:shadow-[0_12px_24px_-6px_rgb(0_0_0/0.5),0_40px_64px_-16px_rgb(0_0_0/0.7)]";

type PanelPropsType = {
    className?: string;
    children?: ReactNode;
};

/** Renders a card that floats over the backdrop, for parts with no box. */
export function Panel({ className, children }: PanelPropsType): JSX.Element {
    return (
        <div
            className={cn(
                "rounded-2xl border bg-card p-6",
                FLOAT_SHADOW,
                className,
            )}
        >
            {children}
        </div>
    );
}

/** Renders the window of an app, with its three dots, around a page. */
export function AppWindow({
    className,
    children,
}: PanelPropsType): JSX.Element {
    return (
        <div
            className={cn(
                "overflow-hidden rounded-2xl border bg-background",
                FLOAT_SHADOW,
                className,
            )}
        >
            <div className="flex gap-1.5 border-b bg-background-light px-4 py-3">
                <span className="size-2.5 rounded-full bg-danger" />
                <span className="size-2.5 rounded-full bg-tone-6" />
                <span className="size-2.5 rounded-full bg-tone-4" />
            </div>
            {children}
        </div>
    );
}

type LivePropsType = {
    /** Which part of `live` of the scene is shown. */
    name: string;
    width: number;
    height: number;
    theme?: ThemeType;
    className?: string;
};

/**
 * Renders a part of the scene in a window of its own. Needed for what opens a
 * layer (a menu, a dialog, a tooltip) or follows the size of the window: there
 * it is laid out as in an app, and the layer turns and zooms with the rest.
 */
export function Live({
    name,
    width,
    height,
    theme,
    className,
}: LivePropsType): JSX.Element {
    const query = new URLSearchParams(location.search);
    query.set("live", name);
    if (theme !== undefined) query.set("theme", theme);

    return (
        <iframe
            title={name}
            src={`?${query}`}
            width={width}
            height={height}
            className={cn("block border-0", className)}
            // Else the browser paints the window white when the themes differ.
            style={{
                colorScheme: query.get("theme") === "dark" ? "dark" : "light",
            }}
        />
    );
}

type CursorPropsType = {
    /** Where the tip is, in the 1200 by 675 pixels. */
    x: number;
    y: number;
    size?: number;
};

/** Draws the pointer of the mouse, over everything. */
export function Cursor({ x, y, size = 52 }: CursorPropsType): JSX.Element {
    return (
        <svg
            viewBox="0 0 24 24"
            width={size}
            height={size}
            aria-hidden="true"
            className="pointer-events-none absolute z-top drop-shadow-lg"
            // The tip is not in the corner of the drawing.
            style={{ left: x - size * 0.17, top: y - size * 0.12 }}
        >
            <path
                d="M4 3 L4 19.5 L8.3 15.6 L11 21.6 L14 20.3 L11.3 14.4 L17.2 14 Z"
                fill="#111"
                stroke="#fff"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
        </svg>
    );
}

/** The address of a picture of `images/nature`, by its number, 1 to 150. */
export function nature(number: number): string {
    return `/assets/images/nature/${number}.webp`;
}
