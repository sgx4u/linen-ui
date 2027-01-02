/** The built-in name of a Button that shows an icon until it is given words. */

import {
    isValidElement,
    type ComponentPropsWithRef,
    type ReactNode,
} from "react";
import { fromServer } from "linen-ui/react";

/** What can name an element inside a control. */
type NamedPropsType = ComponentPropsWithRef<"span"> & {
    /** The words of an Icon, or of another component that takes them so. */
    readonly label?: ReactNode;
    /** The words of an image. */
    readonly alt?: string;
};

/**
 * Whether there are words in `content`, at any depth of its elements, or in the
 * `aria-label`, the `label` or the `alt` of one, as an Icon or an image has. Text with no letter, such as a number, is none, and
 * neither is what a screen reader skips.
 */
function hasWords(content: ReactNode): boolean {
    const node = fromServer(content);
    if (typeof node === "string") return /\p{L}/u.test(node);
    if (Array.isArray(node)) return node.some(hasWords);

    return (
        isValidElement<NamedPropsType>(node) &&
        String(node.props["aria-hidden"]) !== "true" &&
        (hasWords(node.props["aria-label"]) ||
            hasWords(node.props.label) ||
            hasWords(node.props.alt) ||
            hasWords(node.props.children))
    );
}

/**
 * Gives the `aria-label` of a control: `label`, or `undefined` when its content
 * has words or an icon with a name of its own. The name of a control has to have
 * the words it shows, or a person who speaks to the browser cannot ask for it.
 * The words that a component of the app draws by itself are not seen, so such a
 * control keeps `label`. Around an icon, `own` comes before `label`: the words the
 * app gave the control as its own `label`.
 * @example
 * nameFor(<b>Menu</b>, "Toggle sidebar"); // undefined
 * nameFor(<svg aria-hidden="true" />, "Toggle sidebar"); // "Toggle sidebar"
 * nameFor(<svg aria-hidden="true" />, "Toggle sidebar", "Menu"); // "Menu"
 */
export function nameFor(
    content: ReactNode,
    label: string,
    own?: string,
): string | undefined {
    if (hasWords(content)) return undefined;

    return own !== undefined && hasWords(own) ? own : label;
}
