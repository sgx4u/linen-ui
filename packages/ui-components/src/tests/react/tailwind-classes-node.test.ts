import { expect, test } from "vitest";
import { parseAst } from "vitest/node";
import { unknownClasses } from "../tailwind.js";

/** A node of a parsed file. */
type NodeType = { readonly type: string; readonly [key: string]: unknown };

const files = import.meta.glob(
    ["../../{elements,modules}/*/react/*.{ts,tsx}"],
    {
        query: "?raw",
        import: "default",
        eager: true,
    },
);

/** Every node in `value`, which is a node, a list or anything a node holds. */
function nodesIn(value: unknown): NodeType[] {
    if (typeof value !== "object" || value === null) return [];
    const inside = Object.values(value).flatMap(nodesIn);

    return "type" in value ? [value as NodeType, ...inside] : inside;
}

/**
 * The classes a file writes itself in each `className`: an attribute, a key of
 * an object or a variable. An expression it cannot read is in `unread`, so a
 * new way to write a class is not passed over.
 */
function classesOf(text: string): { classes: string[]; unread: string[] } {
    const nodes = nodesIn(parseAst(text, { lang: "tsx" }));
    const classes: string[] = [];
    const unread: string[] = [];
    // The core has its own test of the classes these functions give.
    const fromCore = nodes
        .filter(
            ({ type, source }) =>
                type === "ImportDeclaration" &&
                /\/core\/[^/]+$/.test((source as NodeType).value as string),
        )
        .flatMap(({ specifiers }) => specifiers as NodeType[])
        .map(({ local }) => (local as NodeType).name);

    /** The text of a class list the file has in a constant, such as `rowClasses`. */
    const constantOf = (name: unknown): NodeType | undefined =>
        nodes.find(
            ({ type, id }) =>
                type === "VariableDeclarator" &&
                /Classes$/.test(String(name)) &&
                (id as NodeType).name === name,
        )?.init as NodeType | undefined;

    /** Adds the classes of `node`, one side of a `className`. */
    const read = (node: NodeType | null): void => {
        const all = (key: string): void => {
            (node?.[key] as NodeType[]).forEach(read);
        };
        const one = (key: string): void => {
            read(node?.[key] as NodeType);
        };
        const callee = node?.callee as NodeType | undefined;
        const method = (callee?.property as NodeType | undefined)?.name;

        if (node?.type === "Literal" && typeof node.value === "string") {
            classes.push(...node.value.split(/\s+/).filter(Boolean));
        } else if (node?.type === "Identifier" && constantOf(node.name)) {
            read(constantOf(node.name) as NodeType);
        } else if (node?.type === "TemplateLiteral") {
            for (const { value } of node.quasis as NodeType[]) {
                const { cooked } = value as { cooked: string };
                classes.push(...cooked.split(/\s+/).filter(Boolean));
            }
            all("expressions");
        } else if (
            node?.type === "JSXExpressionContainer" ||
            node?.type === "ChainExpression"
        ) {
            one("expression");
        } else if (node?.type === "ConditionalExpression") {
            one("consequent");
            one("alternate");
        } else if (node?.type === "LogicalExpression") {
            if (node.operator !== "&&") one("left");
            one("right");
        } else if (node?.type === "ArrayExpression") {
            all("elements");
        } else if (callee?.name === "cn") {
            all("arguments");
        } else if (method === "filter" || method === "join") {
            read(callee?.object as NodeType);
        } else if (
            // A `className` in the file is read where it is written, and one
            // from outside, such as one of the `colors`, belongs to the caller.
            !["className", "undefined", ...fromCore].includes(
                node?.name as string,
            ) &&
            // Those of the code themes are the `colors` of a JsonViewer.
            (node?.object as NodeType | undefined)?.name !== "colors" &&
            (node?.property as NodeType | undefined)?.name !== "className" &&
            // One of several lists the core gave.
            !nodes.some(({ type, id, init }) => {
                const made = init as NodeType | null;
                const given = (made?.consequent ?? made) as NodeType | null;
                const giver = (given?.callee ?? given?.object) as
                    NodeType | undefined;

                return (
                    type === "VariableDeclarator" &&
                    fromCore.includes(giver?.name) &&
                    (id as NodeType).name ===
                        (node?.object as NodeType | undefined)?.name
                );
            }) &&
            !fromCore.includes(callee?.name)
        ) {
            unread.push(text.slice(node?.start as number, node?.end as number));
        }
    };

    for (const { type, name, key, id, value, init } of nodes) {
        const written = {
            JSXAttribute: [name, value],
            Property: [key, value],
            VariableDeclarator: [id, init],
        }[type];
        const [owner, expression] = (written ?? []) as NodeType[];
        if (owner?.name === "className") read(expression ?? null);
    }

    return { classes, unread };
}

test.each([
    ['<a className="a b" />', ["a", "b"], []],
    ['<a className={"a"} />', ["a"], []],
    ['<a className={on ? "a" : undefined} />', ["a"], []],
    ['<a className={on && "a"} />', ["a"], []],
    [
        '<a className={["a", on && "b"].filter(Boolean).join(" ")} />',
        ["a", "b"],
        [],
    ],
    ['<a className={cn("a", on && "b", ["c"])} />', ["a", "b", "c"], []],
    ['<a className={cn("a", props?.className)} />', ["a"], []],
    ["const className = `a ${on ? 'b' : 'c'}`;", ["a", "b", "c"], []],
    ['createElement("a", { className: "a" });', ["a"], []],
    ['const look = "a"; <a className={look} />;', [], ["look"]],
    [
        'const rowClasses = "a b"; <a className={cn(rowClasses, "c")} />;',
        ["a", "b", "c"],
        [],
    ],
    ["<a className={lookClassName()} />", [], ["lookClassName()"]],
    [
        'import { cardClassName } from "../core/card-definition.js"; <a className={cardClassName()} />;',
        [],
        [],
    ],
])("the classes of %s are read, or it is reported", (text, classes, unread) => {
    expect(classesOf(text)).toEqual({ classes, unread });
});

test("Tailwind CSS knows every class a Component file writes", async () => {
    const written = new Map<string, string>();
    const missed: string[] = [];
    for (const [file, text] of Object.entries(files)) {
        const { classes, unread } = classesOf(text);
        missed.push(...unread.map((code) => `${file}: ${code}`));
        for (const name of classes) written.set(name, file);
    }

    expect(missed).toEqual([]);
    expect(
        (await unknownClasses([...written.keys()])).map(
            (name) => `${written.get(name)}: ${name}`,
        ),
    ).toEqual([]);
}, 30_000);
