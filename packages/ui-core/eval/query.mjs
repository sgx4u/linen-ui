// Read helpers over a Page document, for the checkers of the eval set.

/**
 * Whether a stored Prop value fits the expected one: a `RegExp` is tested,
 * a list compares as JSON, and anything else as text.
 *
 * @param {unknown} actual
 * @param {unknown} expected
 * @returns {boolean}
 */
function same(actual, expected) {
    if (expected instanceof RegExp) return expected.test(String(actual));
    if (Array.isArray(expected))
        return JSON.stringify(actual) === JSON.stringify(expected);
    return String(actual) === String(expected);
}

/**
 * The helpers a checker gets: `q.one("Card", { title: "A" })` and so on.
 *
 * @param {{ root: string, nodes: Record<string, object> }} document A Page
 * document.
 * @returns {Record<string, any>} The helpers.
 */
export function query(document) {
    const parentOf = new Map();
    for (const node of Object.values(document.nodes))
        for (const child of node.children) parentOf.set(child, node);
    const order = [];
    /** Lists the subtree at `id` into `order`, in page order. */
    const walk = (id) => {
        order.push(document.nodes[id]);
        for (const child of document.nodes[id].children) walk(child);
    };
    walk(document.root);
    /** Whether `node` has the type, when given, and every one of `props`. */
    const fits = (node, type, props = {}) =>
        (!type || node.type === type) &&
        Object.entries(props).every(([key, value]) =>
            same(node.props[key], value),
        );
    const q = {
        /** Every Node of the type with those Props, in page order. */
        all: (type, props) => order.filter((node) => fits(node, type, props)),
        /** Whether the page has a Node of the type with those Props. */
        has: (type, props) => q.all(type, props).length > 0,
        /** The only Node of the type with those Props; throws when there is not exactly one. */
        one: (type, props) => {
            const found = q.all(type, props);
            if (found.length !== 1)
                throw new Error(
                    `expected one ${type} ${JSON.stringify(props ?? {})}, found ${found.length}`,
                );
            return found[0];
        },
        /** The Node's children, in order. */
        kids: (node) => node.children.map((id) => document.nodes[id]),
        /** The Node's parent, `undefined` for the root. */
        up: (node) => parentOf.get(node.id),
        /** The Node's position among its parent's children. */
        at: (node) => parentOf.get(node.id).children.indexOf(node.id),
        /** The Node's position in page order. */
        pos: (node) => order.indexOf(node),
        /** Every Node under `node` of the type with those Props, in page order. */
        in: (node, type, props) => {
            const found = [];
            /** Collects the fitting Nodes under `current`. */
            const visit = (current) => {
                for (const child of q.kids(current)) {
                    if (fits(child, type, props)) found.push(child);
                    visit(child);
                }
            };
            visit(node);
            return found;
        },
        /** A Table's flat `rows` as rows of cells. */
        rows: (table) => {
            const width = table.props.columns.length;
            const cells = table.props.rows;
            return Array.from({ length: cells.length / width }, (_, row) =>
                cells.slice(row * width, (row + 1) * width),
            );
        },
    };
    return q;
}

/** The only Card with this title. */
export const card = (q, title) => q.one("Card", { title });

/** Whether two values are written as the same JSON. */
export const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** The parent of the one Text that reads `heading`. */
export const section = (q, heading) => q.up(q.one("Text", { text: heading }));
