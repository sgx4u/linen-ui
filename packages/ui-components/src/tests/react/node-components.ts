/**
 * The React component that draws a Node of each type, for the tests over every
 * Component.
 */

/**
 * Gives every component that the React `files` export by its name, as the generated component map
 * of an app does: a type with a module is drawn by that one. ButtonModule is a
 * Node of its own, so a Button is not.
 *
 * @example
 * nodeComponents(import.meta.glob("../../elements/*\/react/*.tsx", { eager: true }))["Card"]
 * // CardModule
 */
export function nodeComponents(
    files: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
    const components = Object.assign({}, ...Object.values(files)) as Record<
        string,
        unknown
    >;
    for (const [name, component] of Object.entries(components)) {
        if (name.endsWith("Module") && name !== "ButtonModule") {
            components[name.slice(0, -"Module".length)] = component;
        }
    }

    return components;
}
