/**
 * The styled Background: a box of soft colors, which change or stand still, or
 * of a small pattern.
 */

import {
    useEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    backgroundCircleClassName,
    backgroundClassName,
    backgroundColors,
    backgroundCorners,
    backgroundEffectColors,
    backgroundGradientClassName,
    backgroundItemColors,
    backgroundItemPositions,
    backgroundItemShapes,
    backgroundPatternClassName,
    backgroundPatternColor,
    backgroundPatternImage,
    backgroundProps,
    backgroundShapeColors,
    backgroundShapePositions,
    backgroundShapeClassName,
    backgroundShapesClassName,
    backgroundStepClassName,
    backgroundTextureImage,
    type BackgroundFadeType,
    type BackgroundPatternSizeType,
    type BackgroundPatternType,
    type BackgroundShapeType,
    type BackgroundTextureType,
    type BackgroundVariantType,
} from "../core/background-definition.js";
import {
    paintBackground,
    type BackgroundPainterType,
} from "../core/background-paint.js";
import type { BackgroundEffectType } from "../core/background-shaders.js";

/** The Props of a Background: its own, and every one of a `div`. */
export type BackgroundPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * The look: `bg-gradient` is three colors that flow into the next, `pulse` is some
     * blurred circles that glow, `static` is some blurred shapes with a
     * texture, which stand still, `animated` is an `effect` that moves, and
     * `pattern` is a small `pattern` in one color that repeats.
     * @defaultValue `"bg-gradient"`
     */
    readonly variant?: BackgroundVariantType;
    /**
     * The colors `bg-gradient` goes through, or the color of each shape of
     * `static`, or up to eight that `animated` mixes, as Tailwind CSS classes.
     * Without them, four of the Theme. `pattern` has the first one, and without
     * it a quiet gray.
     */
    readonly colors?: readonly string[] | undefined;
    /**
     * What `animated` shows: `silk` is folds of satin, `waves` is hills of light
     * along the bottom, `ribbon` is thin bands that turn, `mesh` is colors that
     * melt into each other, `aurora` is curtains that sway, `beams` is rays from
     * a corner, and `horizon` is a glow behind a round edge. Another one goes on
     * from the same moment.
     * @defaultValue `"silk"`
     */
    readonly effect?: BackgroundEffectType | undefined;
    /**
     * How fast `animated` moves: `1` is calm, `2` twice as fast, and `0` stands
     * still. A new speed goes on from the picture that shows, so `0` pauses it.
     * @defaultValue `1`
     */
    readonly speed?: number | undefined;
    /**
     * What `pattern` repeats: `dots`, `grid`, `checker`, `stripes`,
     * `hatch`, `crosses`, `plus`, `zigzag`, `waves`, `lanterns`, `scales`, `petals`,
     * `leaves`, `diamonds`, `hexagons`, `triangles`, `bricks` or `noise`.
     * @defaultValue `"dots"`
     */
    readonly pattern?: BackgroundPatternType | undefined;
    /**
     * How large the parts of `pattern` are: `xs`, `sm`, `md`, `lg` or `xl`. Its
     * lines are one pixel wide at every size.
     * @defaultValue `"md"`
     */
    readonly patternSize?: BackgroundPatternSizeType | undefined;
    /**
     * Where `pattern` fades out: at the `top`, `bottom`, `start` or `end`, at all
     * the `edges`, or in the `center`, which leaves room for words.
     * @defaultValue `"none"`
     */
    readonly fade?: BackgroundFadeType | undefined;
    /**
     * The colors each circle of `pulse` goes through, as Tailwind CSS classes.
     * Without them, those of the Theme.
     */
    readonly itemColors?: readonly (readonly string[])[] | undefined;
    /**
     * Where each circle of `pulse` or shape of `static` is, as Tailwind CSS
     * classes. There are as many as the shorter of this and their colors.
     * Without it, four places.
     */
    readonly itemPositions?: readonly string[] | undefined;
    /**
     * The shapes of `static`: `petal`, `streak`, `blob`, `crescent`, `ring`,
     * `arch`, `wave`, `wedge`, `star` or `hourglass`, or Tailwind CSS classes
     * of your own, such as `"h-1/3 w-3/4 rotate-12 rounded-full"`. It starts again
     * after the last. A size or a turn in `itemPositions` takes the place of that
     * of the shape. Without it, a petal, a streak, a blob and a crescent.
     */
    readonly itemShapes?:
        readonly (BackgroundShapeType | (string & {}))[] | undefined;
    /**
     * The texture of `bg-gradient`, `static` and `animated`: `smooth` for none,
     * `grain`, `watercolor`, `brushed`, `dots` or `lines`. Without it, `static`
     * has `grain`, and `bg-gradient` and `animated` are `smooth`.
     */
    readonly texture?: BackgroundTextureType | undefined;
    /**
     * The milliseconds between two colors of `bg-gradient` and `pulse`.
     * @defaultValue `2000`
     */
    readonly interval?: number;
    /** More Props for each circle of `pulse`, such as its size. */
    readonly pulseCircleProps?: ComponentPropsWithRef<"span"> | undefined;
};

/**
 * Counts up every `interval` milliseconds, while the reader allows motion.
 * Without an interval it does not count.
 */
function useSteps(interval: number | undefined): number {
    const [step, setStep] = useState(0);
    useEffect(() => {
        if (interval === undefined) return undefined;

        const timer = setInterval(() => {
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

            setStep((count) => count + 1);
        }, interval);

        return () => {
            clearInterval(timer);
        };
    }, [interval]);

    return step;
}

/**
 * Renders a box of soft colors, which change or stand still, or of a small
 * pattern.
 *
 * It has its place in the page, as wide and as high as the box around it, and at
 * least `10rem` high. Classes such as `fixed inset-0 -z-10` put it behind the
 * whole page instead, and `absolute inset-0 -z-10 min-h-0` behind a section that
 * is `relative isolate`. It takes no pointer input and is skipped by a screen
 * reader. It stays still when the reader asks for reduced motion.
 *
 * @example
 * <Background variant="pulse" />
 * @example
 * <Background
 *     variant="static"
 *     colors={["bg-tone-2-light", "bg-tone-10-light"]}
 *     itemPositions={["-top-10 left-0", "right-0 -bottom-10"]}
 *     itemShapes={["wave", "ring"]}
 * />
 * @example
 * <Background variant="animated" effect="waves" speed={1.5} />
 * @example
 * <Background className="fixed inset-0 -z-10" />
 * @example
 * <section className="relative isolate">
 *     <Background
 *         variant="pattern"
 *         pattern="grid"
 *         fade="bottom"
 *         className="absolute inset-0 -z-10 min-h-0"
 *     />
 * </section>
 */
export function Background({
    variant = backgroundProps.variant.default,
    colors,
    itemColors = backgroundItemColors,
    itemPositions,
    itemShapes = backgroundItemShapes,
    effect = "silk",
    speed = 1,
    pattern = "dots",
    patternSize = "md",
    fade = "none",
    texture,
    interval = 2000,
    pulseCircleProps,
    className,
    ...props
}: BackgroundPropsType): ReactElement {
    const step = useSteps(
        variant === "bg-gradient" || variant === "pulse" ? interval : undefined,
    );

    return (
        <div
            data-slot="background"
            {...props}
            aria-hidden="true"
            className={cn(backgroundClassName(variant), className)}
        >
            {variant === "bg-gradient" && (
                <Gradient
                    colors={colors ?? backgroundColors}
                    step={step}
                    interval={interval}
                    texture={texture ?? "smooth"}
                />
            )}
            {variant === "pulse" && (
                <Circles
                    colors={itemColors}
                    positions={itemPositions ?? backgroundItemPositions}
                    step={step}
                    circleProps={pulseCircleProps}
                />
            )}
            {variant === "static" && (
                <Shapes
                    colors={colors ?? backgroundShapeColors}
                    positions={itemPositions ?? backgroundShapePositions}
                    shapes={itemShapes}
                    texture={texture ?? "grain"}
                />
            )}
            {variant === "animated" && (
                <Effect
                    colors={colors ?? backgroundEffectColors}
                    effect={effect}
                    speed={speed}
                    texture={texture ?? "smooth"}
                />
            )}
            {variant === "pattern" && (
                <span
                    data-slot="background-pattern"
                    className={backgroundPatternClassName(fade)}
                >
                    <span
                        className={cn(
                            "absolute inset-0",
                            colors?.[0] ?? backgroundPatternColor,
                        )}
                        style={{
                            maskImage: backgroundPatternImage(
                                pattern,
                                patternSize,
                            ),
                        }}
                    />
                </span>
            )}
        </div>
    );
}

/** The colors of a `bg-gradient` Background, each from a corner of its own. */
function Gradient({
    colors,
    step,
    interval,
    texture,
}: {
    /** The colors it goes through. */
    readonly colors: readonly string[];
    /** How often the colors have changed. */
    readonly step: number;
    /** The milliseconds between two colors, which the change takes too. */
    readonly interval: number;
    /** The texture over all of them. */
    readonly texture: BackgroundTextureType;
}): ReactElement {
    return (
        <span
            data-slot="background-gradients"
            className="absolute inset-0"
            style={{ maskImage: backgroundTextureImage(texture) }}
        >
            {backgroundCorners.map((corner, index) => (
                <span
                    key={corner}
                    data-slot="background-gradient"
                    style={{ transitionDuration: `${String(interval)}ms` }}
                    className={cn(
                        backgroundGradientClassName(corner),
                        backgroundStepClassName(colors, step + index),
                    )}
                />
            ))}
        </span>
    );
}

/** The blurred circles of a `pulse` Background. */
function Circles({
    colors,
    positions,
    step,
    circleProps,
}: {
    /** The colors each circle goes through. */
    readonly colors: readonly (readonly string[])[];
    /** The place of each circle. */
    readonly positions: readonly string[];
    /** How often the colors have changed. */
    readonly step: number;
    /** More Props for each circle. */
    readonly circleProps: ComponentPropsWithRef<"span"> | undefined;
}): ReactElement[] {
    return positions.slice(0, colors.length).map((_, index) => (
        <span
            key={index}
            data-slot="background-circle"
            {...circleProps}
            style={{
                // The circles do not glow all at once.
                animationDelay: `${String(index * 0.5)}s`,
                ...circleProps?.style,
            }}
            className={cn(
                backgroundCircleClassName(),
                backgroundStepClassName(positions, index),
                backgroundStepClassName(
                    colors[index] as readonly string[],
                    step,
                ),
                circleProps?.className,
            )}
        />
    ));
}

/** The shapes of a `static` Background, under one blur and one texture. */
function Shapes({
    colors,
    positions,
    shapes,
    texture,
}: {
    /** The color of each shape. */
    readonly colors: readonly string[];
    /** The place of each shape. */
    readonly positions: readonly string[];
    /** The name or the classes of each shape. */
    readonly shapes: readonly string[];
    /** The texture over all of them. */
    readonly texture: BackgroundTextureType;
}): ReactElement {
    return (
        <span
            data-slot="background-shapes"
            className={backgroundShapesClassName()}
            style={{ maskImage: backgroundTextureImage(texture) }}
        >
            {positions.slice(0, colors.length).map((_, index) => (
                <span
                    key={index}
                    data-slot="background-shape"
                    className={cn(
                        "absolute",
                        backgroundShapeClassName(
                            backgroundStepClassName(shapes, index) ?? "",
                        ),
                        backgroundStepClassName(positions, index),
                        backgroundStepClassName(colors, index),
                    )}
                />
            ))}
        </span>
    );
}

/**
 * The effect of an `animated` Background. Until it is painted, and where the
 * browser cannot paint it, its first three colors stand still in the corners.
 */
function Effect({
    colors,
    effect,
    speed,
    texture,
}: {
    /** The colors it mixes. */
    readonly colors: readonly string[];
    /** The name of the effect. */
    readonly effect: BackgroundEffectType;
    /** How fast it moves. */
    readonly speed: number;
    /** The texture over it. */
    readonly texture: BackgroundTextureType;
}): ReactElement {
    const layerRef = useRef<HTMLSpanElement>(null);
    const colorsRef = useRef<HTMLSpanElement>(null);
    const [ready, setReady] = useState(false);
    const painterRef = useRef<BackgroundPainterType>(null);
    useEffect(() => {
        const painter = paintBackground(
            layerRef.current as HTMLSpanElement,
            colorsRef.current as HTMLSpanElement,
            setReady,
        );
        painterRef.current = painter;

        return painter.stop;
    }, []);
    useEffect(() => {
        // The effect above has made it, also when React runs both again.
        (painterRef.current as BackgroundPainterType).change({ effect, speed });
    }, [effect, speed]);

    return (
        <span
            ref={layerRef}
            data-slot="background-effect"
            className="absolute inset-0"
            style={{ maskImage: backgroundTextureImage(texture) }}
        >
            <span
                ref={colorsRef}
                className={cn(
                    "absolute inset-0",
                    // They fade out, and are back at once without a picture.
                    ready &&
                        "opacity-0 transition-opacity duration-500 motion-reduce:transition-none",
                )}
            >
                {colors.map((_, index) => {
                    const corner = backgroundCorners[index];

                    return (
                        <span
                            key={index}
                            className={cn(
                                corner
                                    ? backgroundGradientClassName(corner)
                                    : "hidden",
                                backgroundStepClassName(colors, index),
                            )}
                        />
                    );
                })}
            </span>
        </span>
    );
}
