import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
    existsSync,
    mkdirSync,
    readdirSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { catalogText, componentsText } from "../src/generated.mjs";
import {
    buildRegistry,
    exportedNames,
    repositorySources,
    rewriteImports,
    withJavaScript,
    writeRegistry,
} from "./build-registry.mjs";
import { otherNames } from "./other-names.mjs";
import { componentsPlaceholder } from "../src/registry.mjs";
import { registryComponent, temporaryFolder } from "../src/testing.mjs";

/**
 * Writes source folders into a temporary folder and returns them as
 * `Sources`.
 *
 * @param {Record<string, Record<string, string>>} react The React file texts by Component, then by file name.
 * @param {Record<string, Record<string, string>>} core The same for the `core` files.
 * @returns {import("./build-registry.mjs").SourcesType}
 */
function sourcesOf(react, core) {
    const parent = temporaryFolder("registry");

    for (const [folder, tree] of Object.entries({ react, core })) {
        for (const [name, files] of Object.entries(tree)) {
            mkdirSync(path.join(parent, name, folder, "tests"), {
                recursive: true,
            });
            for (const [file, text] of Object.entries(files)) {
                writeFileSync(path.join(parent, name, folder, file), text);
            }
        }
    }

    return {
        parents: [parent],
        framework: "react",
        version: "1.2.3",
        packageVersion: (name) => (name === "lucide-react" ? "0.5.1" : "9.9.9"),
    };
}

const buttonDefinition = `import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

export type ButtonSizeType = "sm" | "md";
export const buttonDefinition: ComponentDefinitionType = defineComponent({
    name: "Button",
});
export function buttonClassName(): string {
    return "";
}
`;

const buttonElement = `import { type ReactElement } from "react";
import { createChangePipeline } from "linen-ui";
import {
    buttonClassName,
    buttonDefinition,
    type ButtonSizeType,
} from "../core/button-definition.js";
import { usePress } from "linen-ui/react";

export function Button(): ReactElement {
    usePress();
    return <button className={buttonClassName()} />;
}
`;

const dialogElement = `import type { ReactElement } from "react";
import { X } from "lucide-react";
import { buttonClassName } from "../../button/core/button-definition.js";
import { dialogDefinition } from "../core/dialog-definition.js";
import type { ButtonSizeType } from "../../button/core/button-definition.js";
import { Button } from "../../button/react/button.js";
import { DialogTitle } from "./dialog-parts.js";
export * from "./dialog-parts.js";

export function Dialog(): ReactElement {
    return <div />;
}
`;

/** The sources of a Button and of a `dialog` helper that needs it. */
function twoComponents() {
    return sourcesOf(
        {
            button: { "button.tsx": buttonElement, "button.test.tsx": "x" },
            dialog: {
                "dialog.tsx": dialogElement,
                "dialog-parts.tsx": "export function DialogTitle() {\n    return <h2 />;\n}\n",
            },
        },
        {
            button: { "button-definition.ts": buttonDefinition },
            dialog: {
                "dialog-definition.ts": 'import { defineComponent } from "linen-ui";\nimport { glyph } from "./dialog-glyphs.js";\n\nexport const dialogDefinition = defineComponent({\n    name: "Dialog",\n        catalog: false,\n});\n',
                "dialog-glyphs.ts": 'export const glyph = "x";\n',
                "dialog.fixture.json": "{}",
            },
        },
    );
}

/** A React file that exports one component under each name. */
const views = (/** @type {string[]} */ ...names) =>
    names.map((name) => `export function ${name}() {}\n`).join("");

/** A Definition file that declares the Node type `type`. */
const declares = (
    /** @type {string} */ type,
    /** @type {boolean} */ catalog = true,
) =>
    `export const ${type.charAt(0).toLowerCase() + type.slice(1)}Definition = defineComponent({\n    name: "${type}",\n${catalog ? "" : "    catalog: false,\n"}});\n`;

/** The element `card` and the module that draws its Node. */
function cardAndModule(
    module = 'import { Card } from "../../card/react/card.js";\n' +
        views("CardModule"),
) {
    return sourcesOf(
        {
            card: { "card.tsx": views("Card") },
            "card-module": { "card-module.tsx": module },
        },
        { card: { "card-definition.ts": declares("Card") } },
    );
}

test("a module with no core folder draws the Node of the element it needs", () => {
    const [card, module] = buildRegistry(cardAndModule());

    assert.deepEqual(card?.nodes, []);
    assert.equal(card?.helper, true);
    assert.deepEqual(module?.nodes, [
        {
            type: "Card",
            component: "CardModule",
            definition: "cardDefinition",
            definitionFile: "card-definition",
            folder: "card",
        },
    ]);
    assert.equal(module?.helper, false);
    assert.deepEqual(module?.needs, ["card"]);
});

test("a Component is described by its own Definition, and a module without one by that of its element", () => {
    const sources = cardAndModule();
    const folder = path.join(
        /** @type {string} */ (sources.parents[0]),
        "card/core",
    );
    writeFileSync(
        path.join(folder, "card-definition.ts"),
        'export const cardDefinition = defineComponent({\n    name: "Card",\n    description: "A \\"box\\".",\n    props: { title: { description: "Its name." } },\n});\n',
    );

    assert.deepEqual(
        buildRegistry(sources).map(({ description }) => description),
        ['A "box".', 'A "box".'],
    );
});

test("a module with a Definition of its own leaves the Node to the element", () => {
    const [card, module] = buildRegistry(
        sourcesOf(
            {
                card: { "card.tsx": views("Card") },
                "card-module": { "card-module.tsx": views("CardModule") },
            },
            {
                card: { "card-definition.ts": declares("Card") },
                "card-module": {
                    "card-module-definition.ts": declares("CardModule", false),
                },
            },
        ),
    );

    assert.deepEqual(
        [card, module].map((entry) => entry?.nodes.map(({ type }) => type)),
        [["Card"], ["CardModule"]],
    );
});

test("a module that does not import from the folder of its Definition fails the build", () => {
    assert.throws(
        () => buildRegistry(cardAndModule(views("CardModule"))),
        /"card-module" draws the Node Card of "card", so it must import from "card"\./,
    );
});

test("two folders that export one module fail the build", () => {
    const sources = cardAndModule();
    const other = path.join(
        /** @type {string} */ (sources.parents[0]),
        "other/react",
    );
    mkdirSync(other, { recursive: true });
    writeFileSync(path.join(other, "other.tsx"), views("CardModule"));

    assert.throws(
        () => buildRegistry(sources),
        /"card-module" and "other" both export CardModule\./,
    );
});

test("a folder has a Node per Definition, that named after it first", () => {
    const [list] = buildRegistry(
        sourcesOf(
            { list: { "list.tsx": views("List", "Item") } },
            {
                list: {
                    "a-definition.ts": declares("Item"),
                    "list-definition.ts": declares("List"),
                },
            },
        ),
    );

    assert.deepEqual(
        list?.nodes.map((node) => [node.type, node.folder]),
        [
            ["List", undefined],
            ["Item", undefined],
        ],
    );
});

test("a folder with Nodes both in and out of the catalog fails the build", () => {
    assert.throws(
        () =>
            buildRegistry(
                sourcesOf(
                    { list: { "list.tsx": views("List", "Item") } },
                    {
                        list: {
                            "item-definition.ts": declares("Item", false),
                            "list-definition.ts": declares("List"),
                        },
                    },
                ),
            ),
        /"list" has Nodes both in and out of the catalog\./,
    );
});

test("a Component's files are rewritten for an app, with what it needs", () => {
    const [button, dialog] = buildRegistry(twoComponents());

    assert.deepEqual(
        { ...button, typescript: button.typescript.map((file) => file.path) },
        {
            name: "button",
            version: "1.2.3",
            nodes: [
                {
                    type: "Button",
                    definition: "buttonDefinition",
                    definitionFile: "button-definition",
                },
            ],
            helper: false,
            needs: [],
            packages: {},
            typescript: ["button-definition.ts", "button.tsx", "index.ts"],
        },
    );
    assert.equal(
        button.typescript[1].text,
        `"use client";

import { type ReactElement } from "react";
import { createChangePipeline } from "linen-ui";
import {
    buttonClassName,
    buttonDefinition,
    type ButtonSizeType,
} from "./button-definition";
import { usePress } from "linen-ui/react";

export function Button(): ReactElement {
    usePress();
    return <button className={buttonClassName()} />;
}
`,
    );
    assert.match(
        button.typescript[0].text,
        /^import \{ defineComponent \} from "linen-ui";\nimport type \{ ComponentDefinitionType \} from "linen-ui";/,
    );
    assert.equal(
        button.typescript[2].text,
        'export * from "./button-definition";\nexport * from "./button";\n',
    );

    assert.equal(dialog.helper, true);
    assert.deepEqual(
        dialog.nodes.map((node) => [node.type, node.definition]),
        [["Dialog", "dialogDefinition"]],
    );
    assert.deepEqual(dialog.needs, ["button"]);
    assert.deepEqual(dialog.packages, { "lucide-react": "0.5.1" });
    assert.deepEqual(
        dialog.typescript.map((file) => file.path),
        [
            "dialog-definition.ts",
            "dialog-glyphs.ts",
            "dialog-parts.tsx",
            "dialog.tsx",
            "index.ts",
        ],
    );

    const text = dialog.typescript[3].text;
    // No hook and no handler, so it can stay a Server Component.
    assert.ok(!text.startsWith('"use client"'));
    assert.match(text, /import \{ X \} from "lucide-react";/);
    assert.ok(
        text.includes(
            `import { buttonClassName } from "${componentsPlaceholder}/button";\nimport { dialogDefinition } from "./dialog-definition";`,
        ),
    );
    assert.ok(
        text.includes(
            `import type { ButtonSizeType } from "${componentsPlaceholder}/button";`,
        ),
    );
    assert.ok(
        text.includes(
            `import { Button } from "${componentsPlaceholder}/button";`,
        ),
    );
    assert.ok(text.includes('import { DialogTitle } from "./dialog-parts";'));
    assert.ok(text.includes('export * from "./dialog-parts";'));
    assert.match(
        dialog.typescript[0].text,
        /import \{ glyph \} from "\.\/dialog-glyphs";/,
    );
});

test("the registry is written as one file per Component and an index, the same bytes each time", () => {
    const sources = twoComponents();
    const folder = temporaryFolder("registry-out");
    writeFileSync(path.join(folder, "stale.json"), "{}");

    /** The name and text of each file of the registry folder. */
    const read = () =>
        readdirSync(folder)
            .sort()
            .map((file) => [
                file,
                readFileSync(path.join(folder, file), "utf8"),
            ]);

    assert.deepEqual(writeRegistry(buildRegistry(sources), folder), [
        "button.json",
        "dialog.json",
        "index.json",
    ]);
    const first = read();
    writeRegistry(buildRegistry(sources), folder);

    assert.deepEqual(read(), first);
    assert.deepEqual(JSON.parse(first[2][1]), {
        version: "1.2.3",
        components: [
            { name: "button", types: ["Button"], helper: false, needs: [] },
            {
                name: "dialog",
                otherNames: ["modal", "popup", "alert", "confirm", "lightbox"],
                types: ["Dialog"],
                helper: true,
                needs: ["button"],
            },
        ],
    });
    assert.equal(JSON.parse(first[0][1]).name, "button");
    assert.equal(writeRegistry([], folder).length, 1);
});

test("an import the registry does not know fails the build with the file and the import", () => {
    /** @type {[string, RegExp][]} */
    const cases = [
        [
            'import { x } from "../render-page.js";',
            /button\/button\.tsx: the import "\.\.\/render-page\.js" is not one the registry can rewrite\./,
        ],
        [
            'import { x } from "../../../outside.js";',
            /the import "\.\.\/\.\.\/\.\.\/outside\.js" is not one the registry can rewrite\./,
        ],
        [
            'import { x } from "../../dialog/svelte/dialog.js";',
            /the import "\.\.\/\.\.\/dialog\/svelte\/dialog\.js" is not one the registry can rewrite\./,
        ],
        [
            'import { x } from "../../missing/react/missing.js";',
            /"missing" is not a Component\./,
        ],
        [
            'import {\n    X, // the close icon\n} from "lucide-react";',
            /button\/button\.tsx: the import that starts with "import \{" could not be read\. Take any comment out of it\./,
        ],
        [
            'export {\n    a, // one\n    b,\n} from "../../button/react/button.js";',
            /the import that starts with "export \{" could not be read\./,
        ],
        [
            'export * from /* parts */ "./parts.js";',
            /the import that starts with "export \* from/,
        ],
    ];

    for (const [line, message] of cases) {
        assert.throws(
            () =>
                buildRegistry(
                    sourcesOf(
                        { button: { "button.tsx": `${line}\n` } },
                        {
                            button: {
                                "button-definition.ts": buttonDefinition,
                            },
                        },
                    ),
                ),
            message,
        );
    }

    assert.throws(
        () =>
            rewriteImports({
                text: 'import { a } from "../../other/core/other-definition.js";\nimport { b } from "../react/x.js";\n',
                file: "x/x-definition.ts",
                name: "x",
                folder: "core",
                components: new Set(["x", "other"]),
            }),
        /x\/x-definition\.ts: the import "\.\.\/react\/x\.js" is not one the registry can rewrite\./,
    );
});

test("a dynamic import, a list of own exports and a comment that says import are left as they are", () => {
    const text = '// import { a } from "../../old.js";\nconst lazy = () =>\n    import("left-pad");\nimport("left-pad");\nexport { lazy }; // from here\nexport type { Lazy };\nconst from = 1;\n';
    const rewritten = rewriteImports({
        text,
        file: "x/x.tsx",
        name: "x",
        folder: "react",
        components: new Set(["x"]),
    });

    assert.equal(rewritten.text, text);
    assert.deepEqual([...rewritten.packages], ["left-pad"]);
});

test("a Definition may use another Component's, and a file may import its own folder by name", () => {
    const rewritten = rewriteImports({
        text: 'import { a } from "../../other/core/other-definition.js";\nimport { b } from "../../x/core/x-parts.js";\nimport "./side.css";\n',
        file: "x/x-definition.ts",
        name: "x",
        folder: "core",
        components: new Set(["x", "other"]),
    });

    assert.equal(
        rewritten.text,
        `import { a } from "${componentsPlaceholder}/other/other-definition";\nimport { b } from ".";\nimport "./side.css";\n`,
    );
    assert.deepEqual([...rewritten.needs], ["other"]);
});

test("a Component needs its framework folder, and no two files of one name", () => {
    assert.throws(
        () =>
            buildRegistry(
                sourcesOf({}, { button: { "button-definition.ts": "" } }),
            ),
        /"button" has no react folder\./,
    );
    assert.throws(
        () =>
            buildRegistry(
                sourcesOf(
                    { button: { "same.ts": "" } },
                    { button: { "same.ts": "" } },
                ),
            ),
        /"button" has two files named same\.ts\./,
    );
    assert.throws(
        () =>
            buildRegistry(
                sourcesOf(
                    { button: { "index.ts": "export const Button = 1;\n" } },
                    { button: { "button-definition.ts": buttonDefinition } },
                ),
            ),
        /"button" already has an index\.ts\./,
    );
});

test("a file that makes a context runs in the browser, with or without its type", () => {
    for (const context of ["createContext(0)", "createContext<number>(0)"]) {
        const [button] = buildRegistry(
            sourcesOf(
                {
                    button: {
                        "button.tsx": `import { createContext } from "react";\nexport const Size = ${context};\nexport function Button() {}\n`,
                    },
                },
                { button: { "button-definition.ts": buttonDefinition } },
            ),
        );

        assert.ok(
            button.typescript[1].text.startsWith('"use client"'),
            context,
        );
    }
});

test("a file that takes code from the React layer runs in the browser, and one that takes only types need not", () => {
    for (const [line, client] of /** @type {const} */ ([
        ['import { usePress } from "linen-ui/react";', true],
        ['export { Slot } from "linen-ui/react";', true],
        ['import type { PartPropsType } from "linen-ui/react";', false],
    ])) {
        const [button] = buildButton({
            "button.tsx": `${line}\nexport function Button() {}\n`,
        });

        assert.equal(
            button?.typescript[1]?.text.startsWith('"use client"'),
            client,
            line,
        );
    }
});

test("a file that gives a function to a Component, or takes one from another React file, runs in the browser", () => {
    for (const [line, client] of /** @type {const} */ ([
        ["const a = <Plot draw={(width) => width} />;", true],
        ["const a = <Plot draw={async ({ x },\n y) => x} />;", true],
        ["const a = <Control>{(id) => <input id={id} />}</Control>;", true],
        ["const a = <Control>\n    {id => id}\n</Control>;", true],
        ['import { lastPlace } from "./place.js";', true],
        ['import { Place, lastPlace } from "./place.js";', true],
        ['import { Place, type placeType } from "./place.js";', false],
        ['import type { placeType } from "./place.js";', false],
        ["const a = <ul>{items.map((item) => item)}</ul>;", false],
    ])) {
        const [button] = buildButton({
            "button.tsx": `${line}\nexport function Button() {}\n`,
            "place.tsx": "export function Place() {}\n",
        });
        const file = button?.typescript.find(
            ({ path }) => path === "button.tsx",
        );

        assert.equal(file?.text.startsWith('"use client"'), client, line);
    }
});

test("a file that already says use client is not told twice, and a scoped package is named whole", () => {
    const [button] = buildRegistry(
        sourcesOf(
            {
                button: {
                    "button.tsx": '"use client";\nimport { useState } from "react";\nimport { a } from "@scope/pkg/deep";\nuseState();\nexport function Button() {}\n',
                    "helper.ts": "export const half = 0.5;\n",
                    "use-count.ts": 'import { useState } from "react";\nexport const useCount = () => useState<number>(0);\n',
                },
            },
            { button: { "button-definition.ts": buttonDefinition } },
        ),
    );

    assert.equal(button.typescript[1].text.match(/use client/g)?.length, 1);
    assert.ok(!button.typescript[2].text.includes("use client"));
    // A hook needs the mark in a .ts file too.
    const hook = button.typescript.find(({ path }) => path === "use-count.ts");
    assert.ok(hook?.text.startsWith('"use client";'));
    assert.deepEqual(button.packages, { "@scope/pkg": "9.9.9" });
});

test("exported names are read from declarations and from lists", () => {
    assert.deepEqual(
        exportedNames('export const a = 1;\nexport async function b() {}\nexport type C = string;\nexport class D {}\nexport declare const e: number;\nexport { f, g as h, type I } from "./x.js";\nexport type { J };\nexport {  };\nconst hidden = 1;\n'),
        ["a", "b", "C", "D", "e", "f", "h", "I", "J"],
    );
});

test("a Component holds the types of the library that its exported types name", () => {
    const library = new Map(
        ["Place", "Side", "Unused", "Inner", "PropsOf"].map((name) => [
            `${name}Type`,
            `/** One. */\nexport type ${name}Type = ${name === "Place" ? "SideType" : "string"};`,
        ]),
    );
    const text = `import { usePress, type InnerType } from "linen-ui/react";
import type { PlaceType, PropsOfType, UnusedType } from "linen-ui";

/** Its Props. */
export type ButtonPropsType = PlaceType & {
    /** What it holds. */
    readonly own: OwnType;
    /** One that is not imported. */
    readonly size: PropsOfType<typeof buttonDefinition>["size"];
};

/** Not exported, and named by one that is. */
type OwnType = InnerType;

/** Renders it. */
export function Button(props: ButtonPropsType) {
    usePress<UnusedType>();
}
`;
    const sources = sourcesOf(
        { button: { "button.tsx": text } },
        { button: { "button-definition.ts": buttonDefinition } },
    );

    const [button] = buildRegistry({ ...sources, libraryTypes: library });
    assert.deepEqual(
        [
            ...(button?.libraryTypes ?? "").matchAll(
                /\/\*\* One\. \*\/\nexport type (\w+) = /g,
            ),
        ].map(([, name]) => name),
        ["PlaceType", "SideType", "InnerType"],
    );

    const [plain] = buildRegistry(sources);
    assert.equal(plain && "libraryTypes" in plain, false);
});

test("a Component needs a named Definition and a React component of that name", () => {
    assert.throws(
        () => buildRegistry(sourcesOf({ button: { "button.tsx": "" } }, {})),
        /"button" needs a Definition with a name, and a component exported under that name\./,
    );
    assert.throws(
        () =>
            buildRegistry(
                sourcesOf(
                    {
                        button: {
                            "button.tsx": "export function Other() {}\n",
                        },
                    },
                    { button: { "button-definition.ts": buttonDefinition } },
                ),
            ),
        /"button" needs a Definition with a name, and a component exported under that name\./,
    );
    assert.throws(
        () =>
            buildRegistry(
                sourcesOf(
                    {
                        button: {
                            "button.tsx": "export function Button() {}\n",
                        },
                    },
                    {
                        button: {
                            "button-definition.ts": "export const x = 1;\n",
                        },
                    },
                ),
            ),
        /"button" needs a Definition with a name/,
    );
});

test("the type-free form keeps comments, empty lines and directives, and holds no type", async () => {
    const [button] = await withJavaScript([
        {
            name: "button",
            version: "1.2.3",
            nodes: [],
            helper: false,
            needs: [],
            packages: {},
            typescript: [
                {
                    path: "button.tsx",
                    text: `"use client";

/** A doc comment. */
import { useState, type ReactElement } from "react";
import type { Size } from "./button-definition";

export type ButtonPropsType = {
    readonly size?: Size;
};

// A line comment.
export function Button(props: ButtonPropsType): ReactElement {
    const [on] = useState<boolean>(false);
    const text = \`one

two\`;

    return <button data-on={on as boolean}>{text}{props.size!}</button>;
}
`,
                },
                { path: "index.ts", text: 'export * from "./button";\n' },
            ],
        },
    ]);

    assert.deepEqual(
        button.javascript.map((file) => file.path),
        ["button.jsx", "index.js"],
    );
    assert.equal(
        button.javascript[0].text,
        `"use client";

/** A doc comment. */
import { useState } from "react";

// A line comment.
export function Button(props) {
    const [on] = useState(false);
    const text = \`one

two\`;

    return (
        <button data-on={on}>
            {text}
            {props.size}
        </button>
    );
}
`,
    );
    assert.equal(button.javascript[1].text, 'export * from "./button";\n');
    // The typed files are untouched.
    assert.match(button.typescript[0].text, /ButtonPropsType/);
});

test("the type-free form keeps the comment a file starts with, above an import of types", async () => {
    const [button] = await withJavaScript([
        registryComponent("button", {
            typescript: [
                {
                    path: "button-definition.ts",
                    text: '/** The file. */\n\nimport type { A } from "./a";\n\nexport const buttonDefinition: A = 1;\n',
                },
                {
                    path: "button.tsx",
                    text: '"use client";\n\n/**\n * The file.\n */\n\nimport type { A } from "./a";\nimport { b } from "./b";\n\nexport const Button: A = b;\n',
                },
            ],
        }),
    ]);

    assert.deepEqual(
        button.javascript?.map((file) => file.text),
        [
            "/** The file. */\n\nexport const buttonDefinition = 1;\n",
            '"use client";\n\n/**\n * The file.\n */\n\nimport { b } from "./b";\n\nexport const Button = b;\n',
        ],
    );
});

test("the type-free form has no import that took only types", async () => {
    const [button] = await withJavaScript([
        registryComponent("button", {
            typescript: [
                {
                    path: "button.ts",
                    text: 'import { type A, type B } from "./a";\nimport { b, type C } from "./b";\nimport "./c";\n\nexport const Button: A | B | C = b;\n',
                },
            ],
        }),
    ]);

    assert.equal(
        button.javascript?.[0]?.text,
        'import { b } from "./b";\nimport "./c";\n\nexport const Button = b;\n',
    );
});

test("a file the compiler cannot read stops the build", async () => {
    await assert.rejects(
        withJavaScript([
            {
                name: "bad",
                version: "1.2.3",
                nodes: [],
                helper: false,
                needs: [],
                packages: {},
                typescript: [{ path: "bad.tsx", text: "export const = ;\n" }],
            },
        ]),
    );
});

const repositoryRoot = path.join(import.meta.dirname, "..", "..", "..");
const realSources = repositorySources(repositoryRoot);

test(
    "every Component of the repository builds, and type-checks as the files an app receives",
    // A checkout without the Components has nothing to build.
    {
        skip:
            !realSources.parents.every((folder) => existsSync(folder)) &&
            "the Components are not in this checkout",
    },
    async () => {
        const registry = await withJavaScript(buildRegistry(realSources));
        const names = registry.map((entry) => entry.name);

        assert.ok(names.includes("button") && names.includes("dialog"));
        assert.deepEqual(
            registry.find((entry) => entry.name === "dialog")?.needs,
            ["button"],
        );
        // A module, which is made of several elements.
        assert.deepEqual(
            registry.find((entry) => entry.name === "button-module")?.needs,
            ["button", "icon", "loader", "progress", "visually-hidden"],
        );
        // Every Node there is can be used by an Agent.
        assert.deepEqual(
            registry.filter((entry) => entry.helper && entry.nodes.length > 0),
            [],
        );
        // An element whose Node its module draws.
        const card = registry.find((entry) => entry.name === "card");
        assert.deepEqual([card?.nodes, card?.helper], [[], true]);
        assert.equal(
            registry.find((entry) => entry.name === "card-module")?.nodes[0]
                ?.folder,
            "card",
        );
        for (const entry of registry) {
            assert.ok(
                entry.nodes.every((node) =>
                    node.definition.endsWith("Definition"),
                ),
                entry.name,
            );
            // Every file has its type-free twin, which Prettier has parsed.
            assert.deepEqual(
                entry.javascript?.map((file) =>
                    file.path.replace(/\.jsx?$/, ""),
                ),
                entry.typescript.map((file) =>
                    file.path.replace(/\.tsx?$/, ""),
                ),
                entry.name,
            );
            for (const file of entry.javascript ?? []) {
                assert.ok(
                    !/\bimport type\b|^export type |^type \w+ = /m.test(
                        file.text,
                    ),
                    `${entry.name}/${file.path} still holds a type`,
                );
            }
            for (const file of entry.typescript) {
                assert.ok(
                    !/from "\.\.\//.test(file.text),
                    `${entry.name}/${file.path} still imports a folder above it`,
                );
            }
        }

        // The files as an app gets them, in a folder that finds this
        // package's own node_modules.
        const app = path.join(
            import.meta.dirname,
            "..",
            "node_modules",
            ".cache",
            "registry-check",
        );
        rmSync(app, { recursive: true, force: true });
        for (const entry of registry) {
            const folder = path.join(
                app,
                "src",
                "components",
                "ui",
                entry.name,
            );
            mkdirSync(folder, { recursive: true });
            for (const file of entry.typescript) {
                writeFileSync(
                    path.join(folder, file.path),
                    file.text.replaceAll(
                        componentsPlaceholder,
                        "@/components/ui",
                    ),
                );
            }
        }
        // The two generated files, as `add` writes them for all of these.
        const config = /** @type {import("../src/config.mjs").ConfigType} */ ({
            typescript: true,
            installed: Object.fromEntries(
                registry.map((entry) => [
                    entry.name,
                    {
                        version: entry.version,
                        hash: "",
                        nodes: [...entry.nodes],
                        needs: entry.needs,
                        helper: entry.helper,
                    },
                ]),
            ),
        });
        const generated = path.join(app, "src", "components", "ui");
        writeFileSync(path.join(generated, "catalog.ts"), catalogText(config));
        writeFileSync(
            path.join(generated, "components.ts"),
            componentsText(config),
        );
        assert.ok(catalogText(config).includes("portalDefinition"));

        writeFileSync(
            path.join(app, "tsconfig.json"),
            JSON.stringify({
                compilerOptions: {
                    strict: true,
                    jsx: "react-jsx",
                    module: "esnext",
                    moduleResolution: "bundler",
                    noEmit: true,
                    skipLibCheck: true,
                    lib: ["ES2022", "DOM", "DOM.Iterable"],
                    types: [],
                    paths: { "@/*": ["./src/*"] },
                },
                include: ["src"],
            }),
        );

        const require = createRequire(import.meta.url);
        const compiler = path.join(
            path.dirname(require.resolve("typescript/package.json")),
            "bin",
            "tsc",
        );
        const checked = spawnSync(process.execPath, [compiler, "-p", app], {
            encoding: "utf8",
        });

        assert.equal(checked.status, 0, checked.stdout + checked.stderr);
    },
);

/**
 * Builds one Component `button` from one React file and the usual Definition.
 *
 * @param {Record<string, string>} elementFiles File texts by file name.
 * @returns {import("./build-registry.mjs").RegistryComponentType[]}
 */
function buildButton(elementFiles) {
    return buildRegistry(
        sourcesOf(
            { button: elementFiles },
            { button: { "button-definition.ts": buttonDefinition } },
        ),
    );
}

const rewriteInput = {
    file: "x/x.tsx",
    name: "x",
    folder: "react",
    components: new Set(["x", "other"]),
};

test("single-quoted, side-effect and semicolon-free imports are rewritten like the others", () => {
    const rewritten = rewriteImports({
        ...rewriteInput,
        text: [
            "import { a } from '../../other/react/other.js'",
            "import '../../../elements/other/react/other.js'",
            "import { xDefinition } from '../core/x-definition.js'",
            "export * from './parts.js'",
            "import type { T } from 'lucide-react'",
            "import 'swiper/css'",
            "",
        ].join("\n"),
    });

    assert.equal(
        rewritten.text,
        [
            `import { a } from '${componentsPlaceholder}/other'`,
            `import '${componentsPlaceholder}/other'`,
            "import { xDefinition } from './x-definition'",
            "export * from './parts'",
            "import type { T } from 'lucide-react'",
            "import 'swiper/css'",
            "",
        ].join("\n"),
    );
    assert.deepEqual([...rewritten.needs], ["other"]);
    assert.deepEqual([...rewritten.packages].sort(), [
        "lucide-react",
        "swiper",
    ]);

    // A side-effect import that cannot be rewritten is refused, not passed through.
    assert.throws(
        () =>
            rewriteImports({
                ...rewriteInput,
                text: "import '../a.js'\n",
            }),
        /x\/x\.tsx: the import "\.\.\/a\.js" is not one the registry can rewrite\./,
    );
    assert.throws(
        () =>
            rewriteImports({
                ...rewriteInput,
                text: "const m = await import('./late.js');\n",
            }),
        /the dynamic import of "\.\/late\.js" is not one the registry can rewrite\./,
    );
    assert.deepEqual(
        [
            ...rewriteImports({
                ...rewriteInput,
                text: "const m = import('chart.js');\n",
            }).packages,
        ],
        ["chart.js"],
    );
});

test("subpaths of the provided packages are not packages to install, and a Node built-in fails the build", () => {
    const [button] = buildButton({
        "button.tsx": [
            'import { jsx } from "react/jsx-runtime";',
            'import { createRoot } from "react-dom/client";',
            'import { behaviors } from "linen-ui/behaviors";',
            'import { X } from "lucide-react/icons";',
            "export function Button() {}",
            "",
        ].join("\n"),
    });
    assert.deepEqual(button?.packages, { "lucide-react": "0.5.1" });

    for (const specifier of ["node:fs", "fs", "fs/promises", "node:path"]) {
        assert.throws(
            () =>
                buildButton({
                    "button.tsx": `import x from "${specifier}";\n`,
                }),
            new RegExp(
                `button/button\\.tsx: "${specifier}" is a Node built-in, which a Component cannot import\\.`,
            ),
        );
    }
    assert.throws(
        () =>
            buildButton({
                "button.tsx": 'import x from "https://cdn.example/x.js";\n',
            }),
        /button\/button\.tsx: "https:\/\/cdn\.example\/x\.js" is not a package name\./,
    );
});

test("an import of a file the registry would not copy fails the build, and so does an unusable file name", () => {
    for (const [file, line, message] of [
        [
            "button.tsx",
            'import { a } from "./sub/a.js";',
            /button\/button\.tsx: imports "\.\/sub\/a", which is not a file the registry copies\./,
        ],
        [
            "button.tsx",
            'import "./button.css";',
            /imports "\.\/button\.css", which is not a file the registry copies\./,
        ],
        [
            "button.tsx",
            "import { a } from './missing.js'",
            /imports "\.\/missing"/,
        ],
        [
            "button.tsx",
            'export * from "./tests/x.js";',
            /imports "\.\/tests\/x"/,
        ],
    ]) {
        assert.throws(
            () =>
                buildButton({
                    [file]: `${line}\nexport function Button() {}\n`,
                }),
            message,
        );
    }

    // A file that is there and not imported is left out, as a test is.
    assert.equal(
        buildButton({
            "button.tsx": "export function Button() {}\n",
            "notes.md": "x",
        })[0]?.typescript.length,
        3,
    );

    for (const file of [
        "Btn.tsx",
        "btn_helpers.ts",
        "con.ts",
        "nul.tsx",
        "a..ts",
    ]) {
        assert.throws(
            () =>
                buildButton({
                    "button.tsx": "export function Button() {}\n",
                    [file]: "export const x = 1;\n",
                }),
            new RegExp(
                `button/${file.replace(/\./g, "\\.")}: a file name must be lowercase`,
            ),
            file,
        );
    }
});

test("a directive after code is not one, so the real one is added", () => {
    const [button] = buildButton({
        "button.tsx": '/** A. */\nimport { useState } from "react";\n/** B. */\n"use client";\nuseState();\nexport function Button() {}\n',
    });

    assert.ok(button?.typescript[1]?.text.startsWith('"use client";\n\n'));
});

test("use client in single quotes or without a semicolon is not added a second time", () => {
    for (const first of [
        "'use client';",
        '"use client"',
        "'use client'",
        '// head\n"use client";',
    ]) {
        const [button] = buildButton({
            "button.tsx": `${first}\nimport { useState } from "react";\nuseState();\nexport function Button() {}\n`,
        });
        assert.equal(
            button?.typescript[1]?.text.match(/use client/g)?.length,
            1,
            first,
        );
    }

    // Without one, a hook still gets it.
    const [plain] = buildButton({
        "button.tsx": 'import { useState } from "react";\nuseState();\nexport function Button() {}\n',
    });
    assert.ok(plain?.typescript[1]?.text.startsWith('"use client";\n\n'));
});

test("two Components with one Node type or Definition fail the build", () => {
    /** A Definition file for `name` that declares the Button Definition. */
    const twin = (/** @type {string} */ name) => ({
        [`${name}-definition.ts`]: buttonDefinition,
    });

    assert.throws(
        () =>
            buildRegistry(
                sourcesOf(
                    {
                        button: {
                            "button.tsx": "export function Button() {}\n",
                        },
                        other: { "other.tsx": "export function Button() {}\n" },
                    },
                    { button: twin("button"), other: twin("other") },
                ),
            ),
        /"button" and "other" both have the Node type Button/,
    );
    assert.throws(
        () =>
            buildRegistry(
                sourcesOf(
                    {
                        button: {
                            "button.tsx": "export function Button() {}\n",
                        },
                        other: { "other.tsx": "export function Other() {}\n" },
                    },
                    {
                        button: twin("button"),
                        other: {
                            "other-definition.ts": buttonDefinition.replace(
                                '"Button"',
                                '"Other"',
                            ),
                        },
                    },
                ),
            ),
        /"button" and "other" both have the Definition buttonDefinition/,
    );
});

test("what the command would refuse is never written", () => {
    const folder = temporaryFolder("registry-out");
    writeFileSync(path.join(folder, "keep.json"), "{}");
    const [button] = buildButton({
        "button.tsx": "export function Button() {}\n",
    });
    if (button === undefined) throw new Error("no Component");

    for (const broken of [
        {
            ...button,
            nodes: button.nodes.map((node) => ({
                ...node,
                definition: "class",
            })),
        },
        { ...button, needs: ["other"] },
        { ...button, packages: { x: "^1.0.0" } },
        { ...button, version: "9.9.9", packages: {} },
    ]) {
        assert.throws(
            () =>
                writeRegistry(
                    [
                        button,
                        {
                            ...broken,
                            name: "other",
                            nodes: broken.nodes.map((node) => ({
                                ...node,
                                type: "Other",
                            })),
                        },
                    ],
                    folder,
                ),
            /would not pass the checks of the command/,
        );
    }
    assert.throws(
        () => writeRegistry([button, { ...button, name: "other" }], folder),
        /index would not pass the checks/,
    );
    // The folder was not touched by any of them.
    assert.deepEqual(readdirSync(folder), ["keep.json"]);
});

test("a package that the Components do not have installed has no version to name", () => {
    assert.throws(
        () => realSources.packageVersion("not-installed"),
        /^Error: not-installed is imported by a Component but is not installed in packages\/ui-components\.$/,
    );
});

test("every element of the repository holds its <folder>-definition.ts", () => {
    const [elements] = realSources.parents;
    if (elements === undefined || !existsSync(elements)) return;
    const folders = readdirSync(elements, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name);

    assert.ok(folders.length > 0);
    for (const folder of folders) {
        assert.equal(
            existsSync(
                path.join(elements, folder, "core", `${folder}-definition.ts`),
            ),
            true,
            `${folder} has no ${folder}-definition.ts`,
        );
    }
});

test("no Definition loads React, also through the Definitions it imports", () => {
    const registry = buildRegistry(realSources);
    const files = new Map(
        registry.flatMap(({ name, typescript }) =>
            typescript.map((file) => [
                `${componentsPlaceholder}/${name}/${file.path.replace(/\.tsx?$/, "")}`,
                file,
            ]),
        ),
    );
    /**
     * The files that load when `id` does, each after the one that imports it.
     *
     * @param {string} id The path of a file, without its extension.
     * @param {Set<string>} [loaded] Filled in.
     * @returns {Set<string>}
     */
    const load = (id, loaded = new Set()) => {
        if (loaded.has(id)) return loaded;
        loaded.add(id);
        const text = files.get(id)?.text ?? "";
        for (const [, from = ""] of text.matchAll(
            /^(?:import|export) (?!type\b)[^;]*?"([^"]+)"/gm,
        )) {
            const target = from.startsWith(".")
                ? path.posix.join(path.posix.dirname(id), from)
                : from;
            load(
                files.has(`${target}/index`) ? `${target}/index` : target,
                loaded,
            );
        }

        return loaded;
    };
    const definitions = registry.flatMap(({ name, nodes }) =>
        nodes.map(
            (node) =>
                `${componentsPlaceholder}/${node.folder ?? name}/${node.definitionFile}`,
        ),
    );

    assert.ok(definitions.length > 100);
    assert.deepEqual(
        definitions.filter((id) =>
            [...load(id)].some(
                (file) =>
                    /^react|^linen-ui\/react$/.test(file) ||
                    files.get(file)?.path.endsWith(".tsx") ||
                    (file.startsWith(componentsPlaceholder) &&
                        !files.has(file)),
            ),
        ),
        [],
    );
});

test("a module and an element of one name are refused", () => {
    const sources = sourcesOf({ button: {} }, { button: {} });

    assert.throws(
        () =>
            buildRegistry({
                ...sources,
                parents: [...sources.parents, ...sources.parents],
            }),
        /"button" is in two folders/,
    );
});

test("each element with other names is in the library", () => {
    const names = new Set(
        buildRegistry(
            repositorySources(path.join(import.meta.dirname, "../../..")),
        ).map(({ name }) => name),
    );

    assert.deepEqual(
        Object.keys(otherNames).filter((name) => !names.has(name)),
        [],
    );
});
