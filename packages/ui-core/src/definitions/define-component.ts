/**
 * Defines a Component once. The schema is generated from that
 * Definition. Importing this module does not define anything.
 */

import { DefinitionError } from "./definition-error.js";
import { definitionProblem } from "./definition-problem.js";
import type {
    ClassesType,
    ComponentDefinitionType,
    ComponentSpecType,
    HeadingType,
    PropsSpecType,
    PropType,
} from "./definition.type.js";
import { elementPatterns } from "./elements/element-patterns.js";
import { propsSchema } from "./props-schema.js";

/**
 * Checks a Component spec and returns its Definition, with the JSON Schema
 * generated from it.
 *
 * It checks what the types cannot say, such as a name that is not well formed,
 * and that the Props, their defaults and the `classes` agree, which JavaScript
 * code has no types for.
 * Parts and Props keep the order of their keys. Leaving `children` out gives
 * `[]`, and `catalog: true` and `needsParent: false` are the same as leaving them
 * out.
 *
 * @throws {DefinitionError} When the name, the description, a Part, a Prop,
 * `nameProp`, `classes` or `children` is not valid. The error
 * names the Component.
 * @decision A Part that requires a name needs a required text Prop or a
 * `nameProp`, because a Page document could not see that its name is missing.
 * @example
 * const badge = defineComponent({
 *     name: "Badge",
 *     description: "Marks a state.",
 *     pattern: "static",
 *     parts: { root: { element: "span" } },
 *     props: { label: { type: "text", required: true } },
 *     classes: {},
 * });
 * badge.schema.required; // ["label"]
 * @see {@link conformanceOf} Gives the accessibility checks of a Definition.
 * @see {@link missingPartComponents} Lists the components a layer lacks for a
 * Definition.
 */
export function defineComponent<const Props extends PropsSpecType>(
    input: ComponentSpecType<Props>,
): ComponentDefinitionType<Props> {
    const { name, nameProp, heading } = input;
    const parts = Object.entries(input.parts).map(([key, part]) => ({
        ...part,
        name: key,
    }));
    const props = Object.entries<PropsSpecType[string]>(input.props).map(
        ([key, prop]) =>
            ({
                ...prop,
                name: key,
                required: prop.required === true,
            }) as PropType,
    );
    const definition: ComponentDefinitionType<Props> = {
        name,
        description: input.description,
        pattern: input.pattern,
        parts,
        props,
        classes: {
            ...(input.classes as ClassesType),
            base: input.classes.base ?? "",
            variants: (input.classes as ClassesType).variants ?? {},
            conditionals: (input.classes as ClassesType).conditionals ?? [],
            skipBaseClasses:
                (input.classes as ClassesType).skipBaseClasses ?? [],
        },
        ...(nameProp === undefined ? {} : { nameProp }),
        ...(heading === undefined ? {} : { heading: heading as HeadingType }),
        children: input.children ?? [],
        ...(input.needsParent === true ? { needsParent: true } : {}),
        ...(input.catalog === false ? { catalog: false } : {}),
        schema: propsSchema(props),
    };

    const problem = definitionProblem(
        definition,
        elementPatterns[input.pattern],
    );
    if (problem !== undefined) throw new DefinitionError(name, problem);

    return definition;
}
