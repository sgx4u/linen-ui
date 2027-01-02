/**
 * The Part each pattern needs. Only `defineComponent` reads these, so they are
 * apart from `element-patterns.ts`, which every Page document loads.
 */

import type { PatternNameType } from "../definition.type.js";
import { buttonPartRule } from "./button/button-pattern.js";
import { dialogPartRule } from "./dialog/dialog-pattern.js";
import { linkPartRule } from "./link/link-pattern.js";
import type { PartRuleType } from "./shared/element-pattern.type.js";
import { staticPartRule } from "./static/static-pattern.js";

/** The Part rules by the name of the pattern. */
export const partRules: Readonly<Record<PatternNameType, PartRuleType>> = {
    button: buttonPartRule,
    dialog: dialogPartRule,
    link: linkPartRule,
    static: staticPartRule,
};
