/**
 * The styled Card and its Parts, one component each. Markup and
 * classes only: a Card takes no input, so it has no Behavior,
 * and its Parts share no state. The glass of a `liquid` one is
 * the exception, and has a file of its own.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    cardClassName,
    cardPartClassName,
    type CardEffectType,
    type CardRadiusType,
    type CardSizeType,
    type CardVariantType,
    cardProps,
} from "../core/card-definition.js";
import { CardEffects } from "./card-effects.js";
import { CardGlass } from "./card-glass.js";

/** The Props of `Card`: its look, and every one of a `div`. */
export type CardPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * How the surface stands out: `raised` with a border and a shadow,
     * `outline` with the border alone, and `glass` or `liquid` for one over a
     * picture, which shows through it. `glass` is frosted, and `liquid` is
     * almost clear with a bright rim, and bends what is behind its edge as a
     * lens does. Only a browser built on Chromium, such as Chrome and Edge,
     * bends it. Give the words on either a color that reads on what is behind
     * it. `lift` is flat, and floats up with a shadow while the pointer or the
     * keyboard is on it. `press` is the reverse: it floats, and goes flat.
     * `glow` lights its border up in color then, for a Card that is a link.
     * `soft` is a grey fill without a border, and `inset` looks pressed into
     * the page. `accent` has a colored line at its start, and `gradient` a
     * light color from its top corner. `stacked` shows two sheets behind it,
     * for one Card that stands for many. They reach 8px below it, so leave
     * that room.
     * @defaultValue `"raised"`
     */
    readonly variant?: CardVariantType | undefined;
    /**
     * The space inside, from `xs` to `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: CardSizeType | undefined;
    /**
     * How round the corners are, from `none` to `full`.
     * @defaultValue `"xl"`
     */
    readonly radius?: CardRadiusType | undefined;
    /**
     * What it does on top of its look. `spotlight` has a light that follows the
     * pointer over the Card and its border, and `beam` a light that runs around
     * the border. A reader who asks for less motion gets neither.
     */
    readonly effects?: readonly CardEffectType[] | undefined;
};

/** The Props of a `CardTitle`: those of an `h3`. */
export type CardTitlePropsType = ComponentPropsWithRef<"h3"> & {
    /**
     * The level of the heading, one below that of the heading over the Card.
     * @defaultValue `3`
     */
    readonly level?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
};

/** The Props of a `CardDescription`: those of a `p`. */
export type CardDescriptionPropsType = ComponentPropsWithRef<"p">;

/** The Props of a `CardContent` and a `CardFooter`: those of a `div`. */
export type CardPartPropsType = ComponentPropsWithRef<"div">;

/**
 * Renders the surface of a Card. Compose the Parts inside it, in any order.
 *
 * It is a `div` with no role and no accessible name.
 *
 * @example
 * <Card effects={["spotlight"]}>Hover me</Card>
 * @example
 * <Card variant="outline">
 *     <CardTitle>Pro</CardTitle>
 *     <CardDescription>For small teams.</CardDescription>
 *     <CardContent>Ten seats</CardContent>
 *     <CardFooter>
 *         <Button label="Choose" />
 *     </CardFooter>
 * </Card>
 * @see {@link CardTitle}
 * @see {@link CardContent}
 */
export function Card({
    variant = cardProps.variant.default,
    size = cardProps.size.default,
    radius = cardProps.radius.default,
    effects,
    className,
    children,
    ...props
}: CardPropsType): ReactElement {
    return (
        <div
            {...props}
            // Last, because a class looks for it.
            data-slot="card"
            className={cn(cardClassName({ variant, size, radius }), className)}
        >
            {/* Another radius is another lens, and another path of a beam. */}
            {variant === "liquid" && <CardGlass key={radius} />}
            {effects?.length ? (
                <CardEffects key={`effects-${radius}`} effects={effects} />
            ) : null}
            {children}
        </div>
    );
}

/**
 * Renders the heading of a Card, an `h3` or the heading of its `level`.
 *
 * @example
 * <CardTitle>Pro</CardTitle>
 * @see {@link Card}
 */
export function CardTitle({
    level = 3,
    className,
    ...props
}: CardTitlePropsType): ReactElement {
    const Heading = `h${level}` as const;

    return (
        <Heading
            {...props}
            // Last, because a class looks for it.
            data-slot="card-title"
            className={cn(cardPartClassName("title"), className)}
        />
    );
}

/**
 * Renders a line or two under the title of a Card, in a `p`.
 *
 * @example
 * <CardDescription>For small teams.</CardDescription>
 * @see {@link Card}
 */
export function CardDescription({
    className,
    ...props
}: CardDescriptionPropsType): ReactElement {
    return (
        <p
            data-slot="card-description"
            {...props}
            className={cn(cardPartClassName("description"), className)}
        />
    );
}

/**
 * Renders the body of a Card, a `div` that stacks its children.
 *
 * @example
 * <CardContent>Ten seats</CardContent>
 * @see {@link Card}
 */
export function CardContent({
    className,
    ...props
}: CardPartPropsType): ReactElement {
    return (
        <div
            data-slot="card-content"
            {...props}
            className={cn(cardPartClassName("content"), className)}
        />
    );
}

/**
 * Renders a row at the bottom of a Card, for actions.
 *
 * @example
 * <CardFooter>
 *     <Button label="Choose" />
 * </CardFooter>
 * @see {@link Card}
 */
export function CardFooter({
    className,
    ...props
}: CardPartPropsType): ReactElement {
    return (
        <div
            data-slot="card-footer"
            {...props}
            className={cn(cardPartClassName("footer"), className)}
        />
    );
}
