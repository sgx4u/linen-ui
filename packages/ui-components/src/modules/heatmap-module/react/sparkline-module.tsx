/**
 * The module of the Sparkline: its numbers, from words. A Sparkline Node in a
 * Page document renders through it.
 */

import type { ReactElement } from "react";
import { numberIn } from "linen-ui/react";
import {
    Sparkline,
    type SparklinePropsType,
} from "../../../elements/chart/react/sparkline.js";

/** The Props of a `SparklineModule`: those of a `Sparkline`, with its numbers as words. */
export type SparklineModulePropsType = Omit<SparklinePropsType, "values"> & {
    /** The numbers, oldest first. Words with no number are left out. */
    readonly values: readonly string[];
};

/**
 * Renders a Sparkline from numbers written as words, such as `"1,200"`.
 *
 * @example
 * <SparklineModule label="Edits this week" values={["4", "9", "12"]} showLast />
 * @see {@link Sparkline} Takes the numbers as numbers.
 */
export function SparklineModule({
    values,
    ...props
}: SparklineModulePropsType): ReactElement {
    return (
        <Sparkline
            {...props}
            values={values.flatMap((value) => numberIn(value) ?? [])}
        />
    );
}
