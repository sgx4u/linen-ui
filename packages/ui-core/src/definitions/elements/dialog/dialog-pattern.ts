/**
 * The dialog pattern: a dialog Part with a title. A dialog is interactive, and
 * it may hold buttons and links.
 */

import type { PartType } from "../../definition.type.js";
import type {
    ElementPatternType,
    PartRuleType,
} from "../shared/element-pattern.type.js";

/**
 * The `dialog` pattern: an interactive Component whose required `title` Prop is
 * its accessible name.
 */
export const dialogPattern: ElementPatternType = {
    nameProp: "title",
    interactive: true,
    rejectsInteractiveChildren: false,
};

/** The Part a `dialog` Component is built on. */
export const dialogPartRule: PartRuleType = {
    message: 'the dialog pattern needs a Part with role "dialog" or "alertdialog" and a required title.',
    /** Accepts a `dialog` or `alertdialog` Part that requires a name. */
    matches(part: PartType): boolean {
        return (
            (part.role === "dialog" || part.role === "alertdialog") &&
            part.nameRequired === true
        );
    },
};
