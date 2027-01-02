/**
 * The components a Framework layer exports for one Definition: the
 * Component itself and one per Part. A layer passes the names it
 * exports and gets back the ones it lacks. This module takes names
 * only, so it imports nothing from a layer.
 */

import type { ComponentDefinitionType } from "./definition.type.js";

/**
 * Returns the component names a layer must export for a Definition and does
 * not. The result is empty when none is missing.
 *
 * A Definition with one Part is one component, under the Component's own name,
 * such as `Button`. A Definition with more than one Part needs that name for the
 * root the Parts sit in, such as `Dialog`, and the name followed by each other
 * Part's name with a capital first letter, such as `DialogTrigger`.
 *
 * @returns The missing names: the Component's name, then the other Parts in
 * Definition order.
 * @example
 * missingPartComponents(
 *     {
 *         name: "Dialog",
 *         parts: [
 *             { name: "root", element: "div" },
 *             { name: "trigger", element: "button" },
 *         ],
 *     },
 *     ["Dialog"],
 * ); // ["DialogTrigger"]
 * @see {@link defineComponent} Makes the Definition this reads.
 */
export function missingPartComponents(
    definition: Pick<ComponentDefinitionType, "name" | "parts">,
    exportedNames: Iterable<string>,
): readonly string[] {
    const exported = new Set(exportedNames);
    const expected = new Set([definition.name]);

    // A lone Part is the Component itself, whatever its name is.
    if (definition.parts.length > 1) {
        for (const part of definition.parts) {
            if (part.name === "root") continue;
            expected.add(partComponentName(definition.name, part.name));
        }
    }

    return [...expected].filter((name) => !exported.has(name));
}

/**
 * Builds a Part's component name: the Component's name, then the Part's name
 * with a capital first letter.
 */
function partComponentName(componentName: string, partName: string): string {
    return componentName + partName.charAt(0).toUpperCase() + partName.slice(1);
}
