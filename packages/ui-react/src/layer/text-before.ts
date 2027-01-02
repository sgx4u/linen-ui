/** The content of an element that takes both a text Prop and children. */

import { Children, createElement, Fragment, type ReactNode } from "react";

/**
 * Gives a text and the children after it, with a space between.
 *
 * A Node in a Page document may have both, such as a ListItem with a `text`
 * and a Badge inside, and neither may be lost. With one of the two, that one
 * is given alone; `null`, a boolean and an empty list count as no children, and
 * an empty text as no text. The children keep their state when the text comes
 * or goes.
 *
 * @example
 * <li>{textBefore(props.text, props.children)}</li>
 */
export function textBefore(
    text: string | undefined,
    children: ReactNode,
): ReactNode {
    if (Children.toArray(children).length === 0) return text;

    // One shape with and without a text, or React would draw the children anew
    // when a text comes or goes, and a field in them would lose what was typed.
    return createElement(Fragment, null, text, text ? " " : null, children);
}
