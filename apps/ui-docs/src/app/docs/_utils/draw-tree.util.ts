type NodeType = { name: string; children: Array<NodeType> };

/** Gives the lines under a node, each with its branch. */
function drawChildren(nodes: Array<NodeType>, before: string): Array<string> {
    return nodes.flatMap(({ name, children }, index) => {
        const isLast = index === nodes.length - 1;

        return [
            `${before}${isLast ? "└── " : "├── "}${name}`,
            ...drawChildren(children, `${before}${isLast ? "    " : "│   "}`),
        ];
    });
}

/**
 * Draws the branches of a tree that is written as lines, each set four spaces
 * further in than the one it is in. An empty line stays between two trees.
 *
 * @example
 * drawTree("Card\n    CardTitle"); // "Card\n└── CardTitle"
 */
export function drawTree(tree: string): string {
    return tree
        .trim()
        .split("\n\n")
        .map((part) => {
            const root: NodeType = { name: "", children: [] };
            const parents = [root];

            for (const line of part.split("\n")) {
                const name = line.trimStart();
                const depth = (line.length - name.length) / 4;
                const node: NodeType = { name, children: [] };
                parents[depth]?.children.push(node);
                parents[depth + 1] = node;
            }

            return root.children
                .flatMap(({ name, children }) => [
                    name,
                    ...drawChildren(children, ""),
                ])
                .join("\n");
        })
        .join("\n\n");
}
