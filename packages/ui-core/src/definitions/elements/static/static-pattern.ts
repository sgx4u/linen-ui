/**
 * The static pattern: a Component nobody operates, such as a badge, a
 * separator, or a card.
 */

import type {
    ElementPatternType,
    PartRuleType,
} from "../shared/element-pattern.type.js";

/**
 * The `static` pattern: a Component that is not interactive.
 */
export const staticPattern: ElementPatternType = {
    interactive: false,
    rejectsInteractiveChildren: false,
};

/** The Part a `static` Component is built on, which is any. */
export const staticPartRule: PartRuleType = {
    message: "the static pattern needs at least one Part.",
    /** Accepts every Part. */
    matches(): boolean {
        return true;
    },
};
