/**
 * The link pattern: a link Part with a required accessible name. A link goes
 * somewhere; a button does something.
 */

import type { PartType } from "../../definition.type.js";
import type {
    ElementPatternType,
    PartRuleType,
} from "../shared/element-pattern.type.js";

/**
 * The `link` pattern: an interactive Component whose required `label` Prop is
 * its accessible name.
 */
export const linkPattern: ElementPatternType = {
    nameProp: "label",
    interactive: true,
    rejectsInteractiveChildren: true,
};

/** The Part a `link` Component is built on. */
export const linkPartRule: PartRuleType = {
    message: 'the link pattern needs a Part with element "a" or role "link", and a required accessible name.',
    /** Accepts an `a` element or `link` role Part that requires a name. */
    matches(part: PartType): boolean {
        return (
            part.nameRequired === true &&
            (part.element === "a" || part.role === "link")
        );
    },
};
