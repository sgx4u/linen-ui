/**
 * Turns the `classes` of a Definition into the `class` of an element.
 */

import { cn } from "./cn.js";
import type { ClassesType, VariantMatchType } from "./definition.type.js";

/** One value for each Variant of the `classes`. */
export type VariantValuesType<Classes extends ClassesType> = {
    readonly [
        Name in keyof NonNullable<Classes["variants"]>
    ]: keyof NonNullable<Classes["variants"]>[Name];
};

/** The values `classNameOf` takes: none when the `classes` have no Variants. */
type VariantArgumentsType<Classes extends ClassesType> = [
    keyof VariantValuesType<Classes>,
] extends [never]
    ? []
    : [values: VariantValuesType<Classes>];

/**
 * Gives the class names for one value of each Variant, as one string: the base
 * first, then the Variants in the order `classes` lists them, then each of the
 * `conditionals` that matches.
 *
 * The base is left out when one of `skipBaseClasses` matches. The classes go
 * through `cn`, so a class replaces an earlier one that sets the same thing: a
 * Variant can change what the base says.
 *
 * Pass the `classes` object itself, not the one of a finished Definition: a
 * bundler can then drop the Definition from an app that only draws the
 * Component.
 *
 * @example
 * const classes = {
 *     base: "rounded-md px-4",
 *     variants: {
 *         variant: { solid: "bg-primary", line: "border-primary" },
 *         side: { top: "", bottom: "" },
 *     },
 *     conditionals: [
 *         { when: { variant: "line", side: "top" }, apply: "border-t" },
 *         { when: { variant: "line", side: "bottom" }, apply: "border-b" },
 *     ],
 * };
 * classNameOf(classes, { variant: "line", side: "top" });
 * // "rounded-md px-4 border-primary border-t"
 * classNameOf({ base: "flex" });
 * // "flex"
 * @see {@link defineComponent} Checks the `classes` against the Props.
 * @see {@link cn} Joins class names of any kind.
 */
export function classNameOf<Classes extends ClassesType>(
    classes: Classes,
    ...[values]: VariantArgumentsType<Classes>
): string {
    const chosen: Readonly<Record<string, unknown>> = values ?? {};
    /** Whether every Variant that `when` names has one of its values. */
    const matches = (when: VariantMatchType): boolean =>
        Object.entries(when).every(([name, wanted]) =>
            [wanted].flat().includes(chosen[name] as string),
        );

    return cn(
        !classes.skipBaseClasses?.some(matches) && classes.base,
        Object.entries(classes.variants ?? {}).map(
            ([name, byValue]) => byValue[chosen[name] as string],
        ),
        classes.conditionals?.map(({ when, apply }) => matches(when) && apply),
    );
}
