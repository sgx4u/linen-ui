/**
 * The conformance suite of a Definition. It is apart from `defineComponent`,
 * so an app that ships Definitions does not carry checks that only tests run.
 */

import type {
    ComponentDefinitionType,
    ConformanceSuiteType,
    PatternNameType,
} from "./definition.type.js";
import { checkButton } from "./elements/button/button-conformance.js";
import { checkDialog } from "./elements/dialog/dialog-conformance.js";
import { checkLink } from "./elements/link/link-conformance.js";
import { checkStatic } from "./elements/static/static-conformance.js";

/** The accessibility checks of each pattern. */
const patternChecks = {
    button: checkButton,
    dialog: checkDialog,
    link: checkLink,
    static: checkStatic,
} satisfies Record<PatternNameType, unknown>;

/**
 * Gives the conformance suite of a Component: the accessibility checks of its
 * pattern. Only the `static` pattern checks every Part; the others check the
 * button, the link or the dialog itself.
 *
 * It is for tests. Run it on the element as it is drawn in a browser.
 * The name checks read the markup and no styles: text that CSS hides counts as a
 * name, a `placeholder` does not, and a `title` names only an `iframe`.
 *
 * @decision The `button`, `link` and `dialog` suites leave the other Parts
 * unchecked, because another Part, such as the bar of a ButtonModule, is drawn
 * only in some states.
 * @decision An alert dialog that Escape or a press outside closes is a finding,
 * because it asks for an answer: only a button in it closes it.
 * @example
 * conformanceOf(buttonDefinition).run({ root: document.body }); // [] when clean
 * @see {@link defineComponent} Defines the Component.
 */
export function conformanceOf(
    definition: ComponentDefinitionType,
): ConformanceSuiteType {
    return {
        /** Runs the checks of the Definition's pattern. */
        run: (input) => patternChecks[definition.pattern](definition, input),
    };
}
