/**
 * Renders a Page document with the same Components a developer writes
 * by hand. Each Node id is on a host element. An unknown type becomes
 * a visible placeholder and is reported. Nothing here touches the DOM
 * at load.
 */

import { createElement, type ReactElement } from "react";
import type { PageDocumentType, PageNodeType } from "@linen-ui/core";

/**
 * A Component as the renderer calls it: with the Props of a Node and, as
 * `children`, the elements of its child Nodes.
 */
export type PageViewType = (props: Record<string, unknown>) => ReactElement;

/** The Component that draws each Node type, keyed by the type. */
export type PageRegistryType = Readonly<Record<string, PageViewType>>;

/** The most levels a Page document may have, as in `linen-ui`. */
const maxDepth = 256;

/** A style key as the renderer draws it: letters, with single hyphens. */
const styleKey = /^[A-Za-z]+(-[A-Za-z]+)*$/;

/** A Token name: no character of it ends a CSS value. */
const tokenName = /^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*$/;

/** The style of an element that is not laid out, only what is inside it. */
const noBox = { display: "contents" } as const;

/** What `renderPage` returns. */
export type PageRenderType = {
    /** The drawn tree, each Node inside a `div` with its `data-ui-node`. */
    readonly element: ReactElement;
    /**
     * Node types with no Component and child ids with no Node, in tree order.
     * One met several times is listed each time.
     */
    readonly unknown: readonly string[];
};

/**
 * Builds a React element for a Page document.
 *
 * An unknown type becomes a visible placeholder that reads
 * `Unknown component:` and the type, around its drawn children. A child id
 * that is not in the document becomes one that reads the id. A type or an
 * id is looked up as an own key, so a name such as `constructor` is unknown
 * like any other.
 *
 * Nothing else is checked, and the Props reach the Components as they are. A
 * document from outside the program is checked with `pageDocumentProblem`
 * first.
 *
 * Each style key of a Node is drawn as the CSS property of that name, in
 * camel case or with hyphens, on the outermost elements of its Component,
 * over the Component's own classes. Its value is the CSS variable
 * the theme has for the Token, such as `--primary-dark` for
 * `color.primary-dark`, so it follows the light and dark
 * Theme. A font family Token has to be in the `font` group, where its
 * variable has the name of its path. A Token the app's theme does not have
 * gives the property no value, and a value that is not a Token name is not
 * drawn. The rule is in a `style` element beside the Component.
 *
 * A content security policy without inline styles blocks that rule. In server
 * markup it also blocks the `display: contents` of the `div` around each Node,
 * which then is a box of its own.
 *
 * @returns The element, and what could not be drawn.
 *
 * @throws An `Error` when the document is not a tree: children lead back to
 *   an ancestor, or a Node is listed under two parents or twice under one.
 *   Also when it is deeper than 256 levels, so a bad document cannot hang
 *   the page.
 *
 * @decision Every Node is inside a `div`, also between a List or Timeline and
 *   its items. HTML allows only an `li` there, but the `div` has no box and a
 *   browser still reads the list, and without it every Component would have to
 *   carry the id of its Node.
 *
 * @example
 * const registry: PageRegistryType = {
 *     Button: (props) => <Button {...(props as ButtonPropsType)} />,
 * };
 * const { element, unknown } = renderPage({ document: page, registry });
 */
export function renderPage(input: {
    /** The Page document to draw, from its `root`. */
    readonly document: PageDocumentType;
    /** The Components the document's types are drawn with. */
    readonly registry: PageRegistryType;
}): PageRenderType {
    const { document, registry } = input;
    const unknown: string[] = [];
    /** The Nodes from the root to the one being drawn. */
    const path = new Set<string>();
    /** Every Node drawn so far, to tell one that is listed twice. */
    const drawn = new Set<string>();

    /**
     * Draws the Node `id` and all below it, collecting what is unknown and
     * throwing when the document is not a tree.
     */
    const draw = (id: string): ReactElement => {
        const node = Object.hasOwn(document.nodes, id)
            ? document.nodes[id]
            : undefined;
        if (node === undefined) {
            unknown.push(id);
            return framed(id, placeholder(id, []), "");
        }

        if (path.has(id)) {
            throw new Error(`The Page document has a cycle at node "${id}".`);
        }

        if (drawn.has(id)) {
            throw new Error(`The Page document lists node "${id}" twice.`);
        }
        drawn.add(id);

        if (path.size >= maxDepth) {
            throw new Error(
                `The Page document is deeper than ${String(maxDepth)} levels.`,
            );
        }

        const { type } = node;
        const View = Object.hasOwn(registry, type) ? registry[type] : undefined;
        if (View === undefined) unknown.push(type);

        path.add(id);
        const children = node.children.map(draw);
        path.delete(id);

        return framed(
            id,
            View === undefined
                ? placeholder(type, children)
                : createElement(View, node.props, ...children),
            styleCss(node.style),
        );
    };

    return { element: draw(document.root), unknown };
}

/**
 * The CSS declarations of a Node's style, empty when it has none. The
 * text goes into a `style` element, where other text could add rules to the
 * page, so a pair that is not a key and a Token name is left out.
 */
function styleCss(style: PageNodeType["style"] = {}): string {
    return Object.entries(style)
        .filter(([key, token]) => styleKey.test(key) && tokenName.test(token))
        .map(([key, token]) => {
            const property = key.replace(/[A-Z]/g, "-$&").toLowerCase();
            // The variable the theme has for the Token.
            const variable = token.replace(/^color\./, "").replaceAll(".", "-");

            return `${property}:var(--${variable})`;
        })
        .join(";");
}

/**
 * `view` in the `div` that carries the id of its Node in `data-ui-node`. It
 * has no box of its own, so a Component is laid out by its parent as in JSX:
 * it can stick, and a full width is that of the parent. A style is written as
 * a rule for the elements directly inside it, because one on the `div` itself
 * would not reach the Component. The rule is outside every cascade layer, so
 * it wins over the Tailwind CSS classes. It selects by its own text and not by
 * the id, so two pages on one screen that share an id do not style each other.
 */
function framed(id: string, view: ReactElement, css: string): ReactElement {
    if (css === "") {
        return createElement(
            "div",
            { key: id, "data-ui-node": id, style: noBox },
            view,
        );
    }

    return createElement(
        "div",
        { key: id, "data-ui-node": id, style: noBox, "data-ui-style": css },
        view,
        createElement(
            "style",
            null,
            `[data-ui-style="${css}"] > :not(style) { ${css} }`,
        ),
    );
}

/** What is drawn for a type or id no Component draws, above its children. */
function placeholder(
    name: string,
    children: readonly ReactElement[],
): ReactElement {
    return createElement(
        "div",
        null,
        `Unknown component: ${name}`,
        ...children,
    );
}
