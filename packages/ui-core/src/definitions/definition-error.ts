/**
 * A Definition was rejected. `componentName` is the name from the input.
 *
 * @example
 * try {
 *     defineComponent(input);
 * } catch (error) {
 *     if (error instanceof DefinitionError) console.log(error.componentName);
 * }
 * @see {@link defineComponent} Throws this error.
 */
export class DefinitionError extends Error {
    /** The rejected Component's name. */
    readonly componentName: string;

    /** Builds the message `Component "<componentName>" <detail>`. */
    constructor(componentName: string, detail: string) {
        super(`Component "${componentName}" ${detail}`);
        this.name = "DefinitionError";
        this.componentName = componentName;
    }
}
