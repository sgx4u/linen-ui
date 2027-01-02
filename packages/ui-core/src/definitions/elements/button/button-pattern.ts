/**
 * The button pattern: a button Part with a required label.
 */

import type { PartType } from "../../definition.type.js";
import type {
    ElementPatternType,
    PartRuleType,
} from "../shared/element-pattern.type.js";

/**
 * The `button` pattern: an interactive Component whose required `label` Prop is
 * its accessible name.
 */
export const buttonPattern: ElementPatternType = {
    nameProp: "label",
    interactive: true,
    rejectsInteractiveChildren: true,
};

/** The Part a `button` Component is built on. */
export const buttonPartRule: PartRuleType = {
    message: 'the button pattern needs a Part with element "button", role "button", and a required accessible name.',
    /**
     * Accepts a `button` element with the role `button` and a required name.
     */
    matches(part: PartType): boolean {
        return (
            part.role === "button" &&
            part.nameRequired === true &&
            part.element === "button"
        );
    },
};
