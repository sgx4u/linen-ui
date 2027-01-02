/**
 * The elements this package knows. Add a pattern here when a new
 * element folder arrives.
 */

import type { PatternNameType } from "../definition.type.js";
import { buttonPattern } from "./button/button-pattern.js";
import { dialogPattern } from "./dialog/dialog-pattern.js";
import { linkPattern } from "./link/link-pattern.js";
import type { ElementPatternType } from "./shared/element-pattern.type.js";
import { staticPattern } from "./static/static-pattern.js";

/** The element patterns by name. */
export const elementPatterns: Readonly<
    Record<PatternNameType, ElementPatternType>
> = {
    button: buttonPattern,
    dialog: dialogPattern,
    link: linkPattern,
    static: staticPattern,
};

/**
 * Whether a Node of the pattern `parent` cannot hold one of the pattern
 * `child`, directly or further down.
 */
export function rejectsNested(
    parent: PatternNameType,
    child: PatternNameType,
): boolean {
    return (
        elementPatterns[parent].rejectsInteractiveChildren &&
        elementPatterns[child].interactive
    );
}
