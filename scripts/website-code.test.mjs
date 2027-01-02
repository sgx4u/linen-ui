/**
 * Checks what the website makes of its own files: the code it shows of a demo,
 * the Markdown of a guide, what the search finds, and where a step in the history
 * goes. Node.js reads its `.ts` files as they are. The hooks below find them by the alias of the website, and
 * put the name of a component in place of the component.
 */

import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const website = path.join(import.meta.dirname, "..", "apps", "ui-docs", "src");
const { createElement } = createRequire(path.join(website, "index.js"))("react");

// Read by the constants of the website when they load.
Object.assign(process.env, { NEXT_PUBLIC_BASE_URL: "https://linen-ui.com" });

/**
 * Lists what a file imports by name from another one, but not the types.
 *
 * @param {string} url The address of the file.
 * @param {string} specifier The other file, as it is written.
 * @returns {string[]}
 */
function namesOf(url, specifier) {
    const text = readFileSync(fileURLToPath(url), "utf8");
    const end = text.indexOf(`} from "${specifier}"`);

    return text
        .slice(text.lastIndexOf("{", end) + 1, end)
        .split(",")
        .map((name) => name.trim())
        .filter((name) => name !== "" && !name.startsWith("type "));
}

/** The hooks of React and Next.js for `usePagePlace`, which runs here without a page. */
const hooksOfPage = {
    react: `
        const kept = [];
        let next = 0;
        const keep = (make) => (kept[next++] ??= make());
        export const useRef = (current) => keep(() => ({ current }));
        export const useState = () => {};
        export const useEffect = (run, inputs) => {
            const effect = keep(() => ({ inputs: [] }));
            if (inputs.every((input, index) => input === effect.inputs[index]))
                return;
            effect.stop?.();
            effect.inputs = inputs;
            effect.stop = run();
        };
        export const useLayoutEffect = useEffect;
        globalThis.startRender = () => { next = 0; };
    `,
    "next/navigation": "export const usePathname = () => location.pathname;",
};

/**
 * The same for `useSearchDialog`, open and with a deferred value that is still
 * empty, as while React makes the results of what was typed.
 */
const hooksOfSearch = {
    react: `
        const states = [];
        let next = 0;
        export const useRef = (current) => ({ current });
        export const useState = (first) => {
            const place = next++;
            if (!(place in states))
                states[place] = typeof first === "function" ? first() : first;
            return [states[place], (value) => { states[place] = value; }];
        };
        export const useDeferredValue = () => "";
        let hasRun = false;
        export const useEffect = (run) => { if (!hasRun) run(); };
        globalThis.startSearchRender = () => { next = 0; };
        globalThis.endSearchRender = () => { hasRun = true; };
    `,
    "next/navigation": "export const useRouter = () => globalThis.router;",
    "@/app/_store/dialog.store": `
        const store = { isDialogOpen: () => true, closeDialog: () => {} };
        export const useDialogStore = (select) => select(store);
        useDialogStore.getState = () => store;
    `,
};

registerHooks({
    resolve(specifier, context, nextResolve) {
        const { parentURL = "" } = context;
        for (const [user, hooks] of /** @type {const} */ ([
            [/\/usePage\w+\.hook\.ts$/, hooksOfPage],
            [/\/useSearchDialog\.hook\.ts$/, hooksOfSearch],
        ])) {
            const code = Object.entries(hooks).find(
                ([name]) => name === specifier,
            )?.[1];
            if (code !== undefined && user.test(parentURL))
                return {
                    url: `data:text/javascript,${encodeURIComponent(code)}`,
                    shortCircuit: true,
                };
        }

        const isOwn =
            specifier.startsWith("@/") ||
            (specifier.startsWith(".") &&
                parentURL.startsWith(pathToFileURL(website).href));
        if (!isOwn && specifier !== "server-only")
            return nextResolve(specifier, context);

        // What is generated of the library is not there before a build.
        if (specifier.startsWith("@/generated/"))
            return {
                url: "data:text/javascript,export default {};",
                shortCircuit: true,
            };

        // The data of an element has its demos in it, which are not drawn here.
        if (specifier.endsWith("/load-docs-element.util"))
            return {
                url: `data:text/javascript,${encodeURIComponent(
                    `export const loadDocsElement = async () => ({
                        demo: { file: "../accessibility.data.ts" },
                        examples: [], modules: [], api: [],
                    });`,
                )}`,
                shortCircuit: true,
            };

        // A component is only told apart from the others, so its name does.
        const isComponent =
            specifier.startsWith("@/components/ui/") ||
            /\/[A-Z]\w+$/.test(specifier);
        if (isComponent || specifier === "server-only") {
            const code = (isComponent ? namesOf(parentURL, specifier) : [])
                .map((name) => `export const ${name} = "${name}";`)
                .join("");
            return {
                url: `data:text/javascript,${encodeURIComponent(code)}`,
                shortCircuit: true,
            };
        }

        const file = specifier.startsWith("@/")
            ? path.join(website, specifier.slice(2))
            : fileURLToPath(new URL(specifier, parentURL));
        return { url: pathToFileURL(`${file}.ts`).href, shortCircuit: true };
    },
});

/**
 * Loads a file of the website.
 *
 * @param {string} file Its path from `src/app`.
 * @returns {Promise<any>}
 */
function load(file) {
    return import(pathToFileURL(path.join(website, "app", file)).href);
}

test("the code shown of a demo needs no file that only the website has", async () => {
    const { loadCode } = await load("docs/_utils/load-code.util.ts");
    const folder = path.join(website, "app", "docs", "elements", "_data");
    const demos = globSync("*/*Demo.tsx", { cwd: folder });
    assert.notEqual(demos.length, 0);

    for (const demo of demos) {
        // The website reads a file by its path from the folder it runs in.
        const code = loadCode(
            path.relative(process.cwd(), path.join(folder, demo)),
        );
        assert.doesNotMatch(code, /@\/constants\/|\b(?:URLS|IMAGES)\b/, demo);
        assert.doesNotMatch(code, /["`]\/assets\//, demo);
        assert.doesNotMatch(
            code,
            /^(?:import\b.*|\}) from "@\/(?!components\/ui\/)/m,
            demo,
        );
    }
});

test("the addresses in the code of a demo are written out", async () => {
    const { writeAddresses } = await load("docs/_utils/plain-addresses.util.ts");
    const code = `import { useState } from "react";

import { IMAGES } from "@/constants/image.constant";
import { URLS } from "@/constants/url.constant";

import { Image } from "@/components/ui/image";

const issue =
    URLS.PACKAGE_URLS
        .GITHUB_ISSUES_BUG_REPORT;
const own = \`/assets/\${id}\`;
<Image src={\`\${URLS.IMAGE_URLS.NATURE}/23.webp\`} />;
<Image src={\`\${URLS.IMAGE_URLS.NATURE}/\${id}.webp\`} />;
<Image src={IMAGES.LOGO} />;
<Image src={IMAGES.USER[1]} />;
<Image src={hasPicture ? IMAGES.USER[index] : undefined} />;
`;

    assert.equal(
        writeAddresses(code),
        `import { useState } from "react";

import { Image } from "@/components/ui/image";

const issue =
    "https://github.com/sgx4u/linen-ui/issues/new?template=bug-report.yml";
const own = \`/assets/\${id}\`;
<Image src="https://linen-ui.com/assets/images/nature/23.webp" />;
<Image src={\`https://linen-ui.com/assets/images/nature/\${id}.webp\`} />;
<Image src="https://linen-ui.com/assets/images/logo/logoLight.svg" />;
<Image src="https://linen-ui.com/assets/images/user/user2.png" />;
<Image src={hasPicture ? \`https://linen-ui.com/assets/images/user/user\${index + 1}.png\` : undefined} />;
`,
    );
    assert.throws(
        () => writeAddresses(code.replace("IMAGES.LOGO", "IMAGES.ICON")),
        /"IMAGES\.ICON" in a demo is not an address/,
    );
});

test("the Markdown of a page has the files and answers it shows", async () => {
    const { readPageBlocks, toMarkdown } = await load("docs/_utils/page-blocks.util.ts");
    const { MCP_FILES } = await load("docs/ai-tools/_data/ai-tools.data.ts");
    const { ANSWERS } = await load("docs/agent-pages/_data/agent-answers.data.ts");
    const files = [
        { path: "components/ui/button/button.tsx", code: "one" },
        { path: "components/ui/button/index.ts", code: "two" },
    ];
    const markdown = toMarkdown(
        await readPageBlocks(() =>
            createElement(
                "div",
                {},
                createElement("CodeBlockModule", { files: MCP_FILES }),
                createElement("ManualFiles", { files }),
                createElement("AgentPageDemo", { answers: ANSWERS }),
            ),
        ),
    );
    /** @param {string} title @param {string} language @param {string} code */
    const has = (title, language, code) =>
        assert.ok(
            `\n\n${markdown}\n\n`.includes(
                `\n\n${title}:\n\n\`\`\`${language}\n${code}\n\`\`\`\n\n`,
            ),
            title,
        );

    assert.notEqual(MCP_FILES.length, 0);
    for (const { name, language, code } of MCP_FILES) {
        has(name, language, code);
        // The button copies the code as it is, and JSON takes no comment.
        if (language === "json") JSON.parse(code);
    }
    for (const file of files) has(file.path, "tsx", file.code);
    assert.notEqual(ANSWERS.length, 0);
    for (const { request, script } of ANSWERS) has(request, "text", script);
});

test("the Markdown of a page numbers its steps and gives whole links", async () => {
    const { readPageBlocks, toMarkdown } = await load("docs/_utils/page-blocks.util.ts");
    const link = (/** @type {string} */ href) =>
        createElement("SiteLink", { href }, "Field");
    const page = createElement(
        "div",
        {},
        createElement(
            "List",
            { as: "ol" },
            createElement("ListItem", {}, "Read ", link("/docs/field"), "."),
            createElement(
                "ListItem",
                {},
                "Choose.",
                createElement(
                    "List",
                    {},
                    createElement("ListItem", {}, "One of them."),
                ),
            ),
            createElement("ListItem", {}, "Write."),
        ),
        createElement(
            "List",
            {},
            createElement("ListItem", {}, link("https://react.dev")),
        ),
    );

    assert.equal(
        toMarkdown(await readPageBlocks(() => page)),
        `1. Read [Field](https://linen-ui.com/docs/field).
2. Choose.
    - One of them.
3. Write.
- [Field](https://react.dev)`,
    );
});

test("the Markdown of a page has an example at its heading level", async () => {
    const { readPageBlocks, toMarkdown } = await load("docs/_utils/page-blocks.util.ts");
    const page = createElement(
        "div",
        {},
        createElement(
            "div",
            { id: "checks" },
            createElement("Example", { title: "Checks", level: 2, code: "a" }),
        ),
        createElement("Example", { title: "Sizes", code: "b" }),
    );

    const blocks = await readPageBlocks(() => page);
    assert.deepEqual(blocks[0], {
        type: "heading",
        level: 2,
        id: "checks",
        text: "Checks",
    });
    assert.equal(
        toMarkdown(blocks),
        "## Checks\n\n```tsx\na\n```\n\n### Sizes\n\n```tsx\nb\n```",
    );
});

test("every element has a tree of parts that exist", async () => {
    const { ELEMENTS } = await load("docs/_data/elements.data.ts");
    const { COMPOSITION } = await load("docs/elements/_data/composition.data.ts");
    const library = path.join(website, "../../../packages/ui-components/src");
    const source = globSync("*/*/react/*.tsx", { cwd: library })
        .map((file) => readFileSync(path.join(library, file), "utf8"))
        .join("\n");
    // The Slot is an element of the page, and a part of the React layer.
    const parts = new Set(
        [
            ["", "Slot"],
            ...source.matchAll(
                /^export (?:async )?(?:function|const) ([A-Z]\w+)/gm,
            ),
        ].map(([, name]) => name),
    );

    assert.deepEqual(
        Object.keys(COMPOSITION).toSorted(),
        ELEMENTS.map(
            (/** @type {{ slug: string }} */ { slug }) => slug,
        ).toSorted(),
    );
    for (const [slug, { tree }] of Object.entries(COMPOSITION)) {
        let depth = -1;
        for (const line of tree.trim().split("\n")) {
            const name = line.trim();
            const indent = (line.length - line.trimStart().length) / 4;
            assert.ok(
                Number.isInteger(indent) && indent <= depth + 1,
                `${slug}: "${name}" is too far in`,
            );
            depth = name === "" ? -1 : indent;
            if (/^[A-Z]/.test(name))
                assert.ok(parts.has(name), `${slug}: no part "${name}"`);
        }
    }
});

test("a tree of parts is drawn with its branches", async () => {
    const { drawTree } = await load("docs/_utils/draw-tree.util.ts");

    assert.equal(
        drawTree("\nA\n    B\n        C\n    D\nE\n\nF\n    G\n"),
        "A\n├── B\n│   └── C\n└── D\nE\n\nF\n└── G",
    );
});

test("the API table gives the whole default of a Prop", async () => {
    const { describeComponents } = await import(
        pathToFileURL(path.join(website, "../scripts/api-reference.mjs")).href
    );
    /** The defaults as a comment writes them, and as the table shows them. */
    const defaults = [
        ['`"md"`', "md"],
        ["`3`", "3"],
        ['`""`', '""'],
        [
            "`true`, and `false` when it is off",
            "true, and false when it is off",
        ],
        [
            '`"icon-sm"`, and `"sm"` with words\n     * of your own',
            "icon-sm, and sm with words of your own",
        ],
        ['`"Zoom"` or `"Rotation"`', "Zoom or Rotation"],
        ["The earliest of `days`.", "The earliest of days."],
        ["`(at) => `Move ${at}``", "(at) => `Move ${at}`"],
        ["`` (at) => `Move ${at}` ``", "(at) => `Move ${at}`"],
        [
            "`(at) => `${at} items``, with `item` for one",
            "(at) => `${at} items`, with item for one",
        ],
    ];
    const props = defaults.map(
        ([written], index) => `
    /**
     * What it is.
     * @defaultValue ${written}
     * @see Other
     */
    readonly prop${index}?: string;`,
    );
    const text = `export type BoxPropsType = {${props.join("")}
    /** One without a default. */
    readonly last?: string;
};
/** Renders a box. */
export function Box(props: BoxPropsType) {}
`;
    const { box } = describeComponents([
        {
            name: "box",
            needs: [],
            packages: {},
            typescript: [{ path: "box.tsx", text }],
        },
    ]);

    assert.deepEqual(
        box?.api[0]?.props.map(({ defaultValue }) => defaultValue),
        [...defaults.map(([, shown]) => shown), undefined],
    );
});

test("the API table has the Props that come from a type of the library", async () => {
    const { describeComponents } = await import(
        pathToFileURL(path.join(website, "../scripts/api-reference.mjs")).href
    );
    const { box } = describeComponents([
        {
            name: "box",
            needs: [],
            packages: {},
            typescript: [
                {
                    path: "box.tsx",
                    text: `import type { PlaceType } from "linen-ui";
export type BoxPropsType = Omit<PlaceType, "gap"> & {
    /** Of its own. */
    readonly align?: NonNullable<PlaceType["align"]>;
};
/** Renders a box. */
export function Box(props: BoxPropsType) {}
`,
                },
            ],
            libraryTypes: `/** The sides. */
export type SideType = "top" | "bottom";
/** Where it goes. */
export type PlaceType = {
    /**
     * The side.
     * @defaultValue \`"bottom"\`
     */
    readonly side?: SideType | "start" | undefined;
    readonly align?: "start" | "end" | undefined;
    readonly gap?: number;
};`,
        },
    ]);

    assert.deepEqual(box?.api[0]?.props, [
        {
            key: "side",
            required: false,
            description: "The side.",
            type: "string",
            typeDescription: "top, bottom, start",
            defaultValue: "bottom",
        },
        {
            key: "align",
            required: false,
            description: "Of its own.",
            type: "string",
            typeDescription: "start, end",
        },
    ]);
});

test("the Markdown of an element lists the fields of each type once", async () => {
    const { describeComponents } = await import(
        pathToFileURL(path.join(website, "../scripts/api-reference.mjs")).href
    );
    const { toApiMarkdown } = await load("docs/_utils/api-markdown.util.ts");
    const text = `/** One entry. */
export type BoxItemType = {
    /** Tells it from the others. */
    readonly value: string;
    /**
     * How large it is.
     * @defaultValue \`"md"\`
     */
    readonly size?: "sm" | "md";
    /**
     * Names it.
     * @defaultValue \`(at) => \`Move \${at}\`\`
     */
    readonly label?: (at: number) => string;
    /** Where it stands. */
    readonly place?: BoxPlaceType;
};
/** A place. */
export type BoxPlaceType = {
    readonly row: number;
};
/** A way to go. */
export type BoxWayType = "in" | "out" | (string & {});
export type BoxPropsType = {
    /** The entries. */
    readonly items: readonly BoxItemType[];
    /** The way. */
    readonly way?: BoxWayType[];
};
/** Renders a box. */
export function Box(props: BoxPropsType) {}
export type BoxListPropsType = {
    /** More entries. */
    readonly items?: readonly BoxItemType[];
};
/** Renders a list. */
export function BoxList(props: BoxListPropsType) {}
`;
    const { box } = describeComponents([
        {
            name: "box",
            needs: [],
            packages: {},
            typescript: [{ path: "box.tsx", text }],
        },
    ]);
    const tables = box?.api.map(({ name, description, props }) => ({
        name,
        description,
        rows: props.map((prop) => ({
            ...prop,
            keyDescription: prop.description,
            isRequired: prop.required,
            defaultValue: prop.defaultValue ?? "---",
        })),
    }));

    assert.deepEqual(toApiMarkdown(tables), [
        `### Box

Renders a box.

- \`items\` (required): \`BoxItemType[]\`. The entries.
- \`way\`: \`BoxWayType[]\`. The way. \`BoxWayType\` is \`"in" | "out" | (string & {})\`.

\`BoxItemType\`: One entry.

- \`value\` (required): \`string\`. Tells it from the others.
- \`size\`: \`sm, md\`, default \`md\`. How large it is.
- \`label\`: \`(at: number) => string\`, default \`\` (at) => \`Move \${at}\` \`\`. Names it.
- \`place\`: \`BoxPlaceType\`. Where it stands.

\`BoxPlaceType\`: A place.

- \`row\` (required): \`number\`.`,
        `### BoxList

Renders a list.

- \`items\`: \`BoxItemType[]\`. More entries.`,
    ]);

    const [list] = toApiMarkdown([
        {
            name: "Box",
            description: "",
            rows: [
                {
                    key: "one",
                    keyDescription: "One.",
                    isRequired: false,
                    type: "OneType",
                    defaultValue: "---",
                    types: [
                        {
                            name: "OneType",
                            description: "",
                            fields: [
                                {
                                    key: "a",
                                    required: true,
                                    description: "A.",
                                    type: "string",
                                },
                            ],
                            others: ["Button", "Link"],
                        },
                    ],
                },
            ],
        },
    ]);
    assert.ok(
        list.endsWith("`OneType`, with the props of `Button`, `Link` too:\n\n- `a` (required): `string`. A."),
        list,
    );
});

test("the Markdown of an element has its keys and notes", async (context) => {
    const { getElementMarkdown } = await load("docs/_utils/element-markdown.util.ts");
    const { ACCESSIBILITY } = await load("docs/elements/_data/accessibility.data.ts");
    // The website reads the code of a demo from its own folder.
    context.mock.method(process, "cwd", () => path.dirname(website));
    /** @param {string} name @returns {Promise<string>} */
    const sectionOf = async (name) =>
        (await getElementMarkdown(name)).split("\n\n## Accessibility\n\n")[1];

    const { keys, notes } = ACCESSIBILITY.accordion;
    assert.equal(
        await sectionOf("accordion"),
        `- \`Enter\`, \`Space\`: ${keys[0].does}
- \`ArrowDown\`, \`ArrowUp\`: ${keys[1].does}
- \`Home\`, \`End\`: ${keys[2].does}
${notes.map((/** @type {string} */ note) => `- ${note}\n`).join("")}`,
    );

    for (const [name, { keys, notes }] of Object.entries(ACCESSIBILITY)) {
        const section = await sectionOf(name);
        for (const text of [
            ...keys.map((/** @type {{ does: string }} */ { does }) => does),
            ...notes,
        ])
            assert.ok(section.includes(text), `${name}: ${text}`);
        assert.doesNotMatch(section, /\bMod\b/, name);
    }
});

test("the search finds a word with a sign in it", async () => {
    const { searchEntries } = await load("_components/search/search.util.ts");
    /** @param {string} title @param {string} words */
    const entry = (title, words) => ({
        badge: "Page",
        title,
        context: "",
        href: "",
        words,
    });
    const entries = [
        entry("Configuration", 'The file "linen.config.json" of an app.'),
        entry("Commands", 'Add takes "--overwrite" and "--dry-run".'),
        entry("From shadcn/ui", "The colors of globals.css, light/dark."),
        entry("Get Started", "What linen-ui is, with next.js and llms.txt."),
        entry("Styling", "Each part has a data-slot."),
        entry("Next.js", "Set an app up."),
    ];

    for (const [query, title] of [
        ["linen.config.json", "Configuration"],
        ["linen config json", "Configuration"],
        ["--overwrite", "Commands"],
        ["--dry-run", "Commands"],
        ["shadcn/ui", "From shadcn/ui"],
        ["globals.css", "From shadcn/ui"],
        ["light/dark", "From shadcn/ui"],
        ["linen-ui", "Get Started"],
        ["next.js", "Next.js"],
        ["nextjs", "Next.js"],
        ["shadcnui", "From shadcn/ui"],
        ["llms.txt", "Get Started"],
        ["data-slot", "Styling"],
    ])
        assert.equal(searchEntries(query, entries)[0]?.title, title, query);

    assert.deepEqual(searchEntries("ui.missing.json", entries), []);
    assert.deepEqual(searchEntries("--", entries), []);
});

test("the search allows a wrong letter only in a word that nothing has", async () => {
    const { searchEntries } = await load("_components/search/search.util.ts");
    /** @param {string} title @param {string} words */
    const entry = (title, words) => ({
        badge: "Page",
        title,
        context: "",
        href: "",
        words,
    });
    const entries = [
        entry("Date Picker", "Picks a day."),
        entry("Chart", "Draws data."),
        entry("Data Table", "Sorts rows."),
        entry("Next.js", "Set an app up."),
        entry("Texts", "Words of a page."),
    ];
    /** @param {string} query @returns {string[]} */
    const find = (query) =>
        searchEntries(query, entries)
            .map((/** @type {{ title: string }} */ { title }) => title)
            .toSorted();

    assert.deepEqual(find("date"), ["Date Picker"]);
    assert.deepEqual(find("data"), ["Chart", "Data Table"]);
    assert.deepEqual(find("dats"), ["Chart", "Data Table", "Date Picker"]);
    // Each word on its own: "date" is there as typed, and "pikcer" is not.
    assert.deepEqual(find("date pikcer"), ["Date Picker"]);
    assert.deepEqual(find("data tabel"), ["Data Table"]);
    // A title without its signs and spaces is there as typed too.
    assert.deepEqual(find("nextjs"), ["Next.js"]);
});

test("the filter of the Components page finds a component by its words", async () => {
    const { findComponents } = await load("_components/search/search.util.ts");
    const { ELEMENTS } = await load("docs/_data/elements.data.ts");
    /** @param {string} query @returns {string[]} */
    const find = (query) =>
        findComponents(ELEMENTS, query).map(
            (/** @type {any} */ { title }) => title,
        );

    for (const [query, title] of [
        ["date picker", "Date Time Picker"],
        ["file upload", "File Input"],
        ["tool tip", "Tooltip"],
        ["drop down", "Dropdown Menu"],
        ["progress bar", "Progress"],
        ["radio button", "Radio"],
        ["text area", "Textarea"],
        ["combo box", "Auto Complete"],
        ["side bar", "Sidebar"],
        ["data grid", "Data Table"],
        ["avatar group", "Avatar"],
    ])
        assert.ok(find(query).includes(title), `${query}: ${find(query)}`);

    // "data" is another word, and "date" is there as it is typed.
    assert.ok(find("date").includes("Date Time Picker"));
    for (const title of ["Chart", "Data Table"])
        assert.ok(!find("date").includes(title), title);
    assert.ok(find("acordion").includes("Accordion"));
    assert.ok(find("date pikcer").includes("Date Time Picker"));

    assert.equal(find("  ").length, ELEMENTS.length);
    assert.deepEqual(find("zzzz"), []);
});

test("Back and Forward go to the place of each address", async () => {
    const window = Object.assign(new EventTarget(), {
        location: { pathname: "/docs/styling", hash: "" },
        setTimeout,
        clearTimeout,
    });
    /** @type {Record<string, number>} */
    const sections = { variables: 552, design: 1168, "a b": 90 };
    const box = Object.assign(new EventTarget(), {
        scrollTop: 0,
        /** @param {number} _left @param {number} top */
        scrollTo(_left, top) {
            box.scrollTop = top;
            box.dispatchEvent(new Event("scroll"));
        },
        /** @param {string} selector */
        querySelectorAll: (selector) =>
            Object.entries(sections)
                .filter(([id]) => selector === `[id="${id}"]`)
                .map(([, top]) => ({
                    checkVisibility: () => true,
                    scrollIntoView: () => box.scrollTo(0, top),
                })),
    });
    Object.assign(globalThis, {
        window,
        location: window.location,
        CSS: { escape: String },
    });
    const { usePagePlace } = await load("docs/_utils/usePagePlace.hook.ts");
    const current = { current: box };
    /** Draws the page of the address, and waits until it is no new one. */
    const draw = async () => {
        Reflect.get(globalThis, "startRender")();
        usePagePlace(current);
        await new Promise((resolve) => setTimeout(resolve, 5));
    };
    /** @param {string} pathname @param {string} hash */
    const step = (pathname, hash) => {
        Object.assign(window.location, { pathname, hash });
        window.dispatchEvent(new Event("popstate"));
    };

    await draw();
    box.scrollTo(0, 1168);
    for (const [hash, top] of /** @type {const} */ ([
        ["#variables", 552],
        ["#design", 1168],
        ["#a%20b", 90],
        ["", 0],
    ])) {
        step("/docs/styling", hash);
        assert.equal(box.scrollTop, top, hash);
    }

    // Another page opens at its section, and Back is where this one was left.
    box.scrollTo(0, 700);
    Object.assign(window.location, { pathname: "/docs/faq", hash: "#design" });
    await draw();
    assert.equal(box.scrollTop, 1168);
    step("/docs/styling", "#variables");
    await draw();
    assert.equal(box.scrollTop, 700);
});

test("Enter opens the result of what is typed, before the results are drawn", async () => {
    /** @type {string[]} */
    const opened = [];
    Object.assign(globalThis, {
        window: { location: { pathname: "/docs", search: "", hash: "" } },
        document: { addEventListener() {} },
        router: {
            /** @param {string} href */
            push: (href) => opened.push(href),
        },
        fetch: async () =>
            Response.json({
                pages: [],
                elements: [
                    {
                        slug: "button",
                        title: "Button",
                        category: "Primitives",
                        description: "",
                        examples: [],
                        api: [],
                    },
                ],
            }),
    });
    const { useSearchDialog } = await load("_components/search/useSearchDialog.hook.ts");
    const draw = () => {
        Reflect.get(globalThis, "startSearchRender")();
        const search = useSearchDialog();
        Reflect.get(globalThis, "endSearchRender")();
        return search;
    };
    /** @param {string} value */
    const typeAndEnter = (value) => {
        draw().handleQueryChange({ target: { value } });
        draw().handleInputKeyDown({
            key: "Enter",
            nativeEvent: { isComposing: false },
            preventDefault() {},
        });
    };

    draw();
    // The search empties its field a moment after it opens.
    await new Promise((resolve) => setTimeout(resolve, 80));

    typeAndEnter("zzzz");
    assert.deepEqual(opened, []);
    typeAndEnter("button");
    assert.deepEqual(opened, ["https://linen-ui.com/docs/elements/button"]);
});
