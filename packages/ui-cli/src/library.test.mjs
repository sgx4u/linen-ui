import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
    buildRegistry,
    repositorySources,
    writeRegistry,
} from "../scripts/build-registry.mjs";
import { runCli } from "./cli.mjs";
import { componentDocs, namedTypes, pageOf } from "./library.mjs";
import { createAnswer } from "./mcp.mjs";
import {
    appWithRegistry,
    registryComponent,
    runCliWithoutNote,
    temporaryFolder,
    testEnvironment,
} from "./testing.mjs";

const picker = registryComponent("date-picker", {
    description: "Chooses a day.",
    typescript: [
        {
            path: "date-picker.tsx",
            text: `/** The Props. */
export type DatePickerPropsType = {
    /** Not over yet; } is only text. */
    readonly label: string;
};

/** Internal. */
function helper() {}

/**
 * Renders a field with a calendar.
 *
 * @param {object} props
 * @see {@link Other}
 * @example
 * <DatePicker label="Day" />
 */
export function DatePicker(props: DatePickerPropsType) {}
`,
        },
        { path: "date-picker-definition.ts", text: "export {};\n" },
        { path: "index.ts", text: 'export * from "./date-picker";\n' },
    ],
    nodes: [],
});
const menu = registryComponent("menu", { description: "Opens for a date." });

test("search needs every word and puts a name before a description", async () => {
    const root = appWithRegistry([menu, picker]);
    const search = async (/** @type {string[]} */ ...words) =>
        JSON.parse(
            (
                await runCli(
                    ["search", "--json", "--", ...words],
                    testEnvironment(),
                    root,
                )
            ).output,
        );

    assert.deepEqual((await search("DATE")).components, [
        { name: "date-picker", description: "Chooses a day." },
        { name: "menu", description: "Opens for a date." },
    ]);
    assert.deepEqual(
        (await search("date", "opens")).components.map(({ name }) => name),
        ["menu"],
    );
    assert.deepEqual((await search("nothing")).components, []);
    assert.equal((await search()).ok, false);
});

test("docs has the import, the parts, an example and the Props", () => {
    assert.equal(
        componentDocs(picker, [], "@/ui"),
        `# date-picker

Chooses a day.

- Add it: \`npx linen-ui add date-picker\`
- Import it: \`import { DatePicker } from "@/ui/date-picker";\`
- Page: https://linen-ui.com/docs/elements/date-picker

## DatePicker

Renders a field with a calendar.

\`\`\`tsx
<DatePicker label="Day" />
\`\`\`

## Props

\`\`\`ts
/** The Props. */
export type DatePickerPropsType = {
    /** Not over yet; } is only text. */
    readonly label: string;
};
\`\`\`
`,
    );
});

test("docs tells the types of other files that the Props name, and what those name", async () => {
    const root = appWithRegistry([
        registryComponent("list", {
            needs: ["button"],
            typescript: [
                {
                    path: "list.tsx",
                    text: `import type { ButtonSizeType, ButtonPropsType } from "@@linen-components/button";
import { listProps, type ListLookType } from "./list-definition";
import type { ListItemType } from "./list-items";

/** Kept by the files of the list. */
type ListSharedType = { readonly open: ListOpenType };

/** What every list takes. */
type ListOwnPropsType = { readonly order?: ListOrderType };

/** The Props of a List. */
export type ListPropsType = ListOwnPropsType & {
    /** Not a "ListWordType", which is only text. */
    readonly items: readonly ListItemType[];
    readonly look?: ListLookType;
    readonly size?: ButtonSizeType;
    readonly button?: ButtonPropsType;
    readonly kind?: ListKindType;
    readonly outside?: ReactListType;
};
`,
                },
                {
                    path: "list-items.ts",
                    text: `/** One item. */
export type ListItemType = {
    /** Its words; more than one; each ends. */
    readonly label: string;
    readonly labels: ListLabelsType;
    /** Items in it. */
    readonly items?: readonly ListItemType[];
};

export type ListLabelsType = Record<keyof typeof listLabels, string>;

const listLabels = { open: "Open, or close", "no-items": "None" };

export type ListOpenType = boolean;

/** Not written out. */
export type ListKindType = ReturnType<typeof makeKind>;
`,
                },
                {
                    path: "list-definition.ts",
                    text: `/** How it looks. */
export type ListLookType = (typeof listProps.look.values)[number];

export type ListOrderType = PropsOfType<typeof listDefinition>["order"];

export const listProps = {
    /* Its look. */
    look: { type: "enum", values: ["plain", "boxed"], default: "plain" },
    order: { type: "enum", values: ["up", "down"] },
} as const;
`,
                },
                { path: "index.ts", text: 'export * from "./list";\n' },
            ],
        }),
        registryComponent("button", {
            typescript: [
                {
                    path: "button.tsx",
                    text: `/** The Props of a Button. */
export type ButtonPropsType = { readonly size?: ButtonSizeType };
`,
                },
                {
                    path: "button-definition.ts",
                    text: `/** How large it is. */
export type ButtonSizeType = keyof typeof sizeClasses;

const sizeClasses = {
    // The small one.
    sm: "h-8, w-8",
    "icon-sm": "size-8",
} as const;
`,
                },
            ],
        }),
    ]);
    const { output } = await runCliWithoutNote(
        ["docs", "list"],
        testEnvironment(),
        root,
    );

    assert.equal(
        output.slice(output.indexOf("## Types the Props name")).trimEnd(),
        `## Types the Props name

\`\`\`ts
/** One item. */
export type ListItemType = {
    /** Its words; more than one; each ends. */
    readonly label: string;
    readonly labels: ListLabelsType;
    /** Items in it. */
    readonly items?: readonly ListItemType[];
};

/** How it looks. */
export type ListLookType = "plain" | "boxed";

/** How large it is. */
export type ButtonSizeType = "sm" | "icon-sm";

export type ListOrderType = "up" | "down";

export type ListLabelsType = Record<"open" | "no-items", string>;
\`\`\``,
    );
});

test("docs of the library leaves out no type that the Props name", async () => {
    const library = new Map(
        buildRegistry(
            repositorySources(path.join(import.meta.dirname, "../../..")),
        ).map((component) => [component.name, component]),
    );
    const declared = new Set(
        [...library.values()].flatMap(({ typescript, libraryTypes }) =>
            [...typescript, { text: libraryTypes ?? "" }].flatMap(({ text }) =>
                [...text.matchAll(/^(?:export )?type (\w+)/gm)].map(
                    ([, name]) => name,
                ),
            ),
        ),
    );
    /** @type {string[]} */
    const missing = [];

    for (const component of library.values()) {
        const types = await namedTypes(
            component,
            async (name) =>
                library.get(name) ?? assert.fail(`No Component "${name}".`),
        );
        const docs = componentDocs(component, [], "@/ui", types);
        for (const [name] of types
            .join("\n")
            .replaceAll(/\/\*[\s\S]*?\*\//g, "")
            .matchAll(/\b[A-Z]\w*Type\b/g)) {
            if (
                declared.has(name) &&
                !name.endsWith("PropsType") &&
                !docs.includes(`type ${name}`)
            )
                missing.push(`${component.name}: ${name}`);
        }
        assert.doesNotMatch(types.join("\n"), /\btypeof\b/, component.name);
    }

    // What a function of the picker gives back, which no source writes out.
    assert.deepEqual([...new Set(missing)], ["emoji-picker: ListedEmojiType"]);

    const table =
        /** @type {import("./registry.mjs").RegistryComponentType} */ (
            library.get("data-table")
        );
    assert.match(
        (
            await namedTypes(
                table,
                async (name) => /** @type {any} */ (library.get(name)),
            )
        ).join("\n"),
        /export type DataTableColumnType<Row> = \{[\s\S]*readonly header: string;/,
    );

    // The place of a layer is a type of `linen-ui`.
    const popover =
        /** @type {import("./registry.mjs").RegistryComponentType} */ (
            library.get("popover")
        );
    const layer = (
        await namedTypes(
            popover,
            async (name) => /** @type {any} */ (library.get(name)),
        )
    ).join("\n");
    assert.match(
        layer,
        /export type LayerPositionType = \{[\s\S]*@defaultValue `"bottom"`[\s\S]*side\?:[\s\S]*align\?:[\s\S]*@defaultValue `6`[\s\S]*gap\?: number/,
    );
    assert.match(layer, /export type LayerAlignType = "start" \| "center"/);
});

test("docs lists what the needs of a Component need too, as add copies them", async () => {
    const root = appWithRegistry([
        registryComponent("toolbar", { needs: ["menu"] }),
        registryComponent("menu", { needs: ["popover", "icon"] }),
        // A need of a need may lead back.
        registryComponent("popover", { needs: ["menu"] }),
        registryComponent("icon"),
    ]);
    const { output } = await runCli(
        ["docs", "toolbar", "icon"],
        testEnvironment(),
        root,
    );

    assert.deepEqual(output.match(/^- Adds these too: .*$/gm), [
        "- Adds these too: icon, menu, popover",
    ]);
});

test("docs refuses a name the registry does not have", async () => {
    const root = appWithRegistry([menu]);
    const outcome = await runCliWithoutNote(
        ["docs", "menus"],
        testEnvironment(),
        root,
    );

    assert.equal(outcome.code, 1);
    assert.match(outcome.output, /no Component "menus"/);
});

test("search and docs read the official registry before an app is set up", async () => {
    /** @type {string[]} */
    const asked = [];
    const outcome = await runCli(
        ["search", "menu"],
        {
            ...testEnvironment(),
            fetcher: async (url) => {
                asked.push(url);
                return Response.json({ version: "1.2.3", components: [] });
            },
        },
        temporaryFolder("bare"),
    );

    assert.equal(outcome.code, 0);
    assert.deepEqual(asked, ["https://registry.linen-ui.com/1.2.3/index.json"]);
});

test("search and docs give the sentence of the registry when it cannot be read", async () => {
    const root = temporaryFolder("bare");
    const index = {
        version: "1.2.3",
        components: [{ name: "menu", helper: false, needs: [] }],
    };
    /**
     * Runs a command against a registry that answers as the function does.
     *
     * @param {string[]} argv
     * @param {(url: string) => Promise<Response>} fetcher
     */
    const run = (argv, fetcher) =>
        runCli(argv, { ...testEnvironment(), fetcher }, root);
    const unreachable = async () => {
        throw new TypeError("fetch failed");
    };

    for (const argv of [
        ["search", "menu"],
        ["docs", "menu"],
    ]) {
        assert.deepEqual(await run(argv, unreachable), {
            code: 1,
            output: "The registry could not be reached at https://registry.linen-ui.com/1.2.3/index.json. Check your connection and run the command again.\n",
        });
    }

    // The index is there, and the file of the Component is not.
    assert.deepEqual(
        await run(["docs", "menu"], async (url) =>
            url.endsWith("/index.json")
                ? Response.json(index)
                : new Response("", { status: 404 }),
        ),
        {
            code: 1,
            output: 'The registry file of "menu" for version 1.2.3 is missing or not valid.\n',
        },
    );
});

test("docs imports a Part that the Component gives out from another one", () => {
    const dial = registryComponent("dial-module", {
        typescript: [
            {
                path: "dial-module.tsx",
                text: `export { DialItem } from "../dial";
export {
    DialItem,
    DialRing,
} from "../dial/ring";
export type { DialItemPropsType } from "../dial";
export { type DialSizeType, dialSizes } from "../dial/sizes";

/** Renders a dial. */
export function DialModule() {}
`,
            },
        ],
    });

    assert.ok(
        componentDocs(dial, [], "@/ui").includes('import { DialModule, DialItem, DialRing, dialSizes } from "@/ui/dial-module";'),
    );
});

test("docs tells components, hooks and objects as parts, and leaves out a helper function", () => {
    const showMore = registryComponent("show-more", {
        packages: { "some-icons": "1.0.0" },
        typescript: [
            {
                path: "show-more.tsx",
                text: `/** Splits words. */
export function splitWords() {}

/**
 * Opens one.
 *
 * @decision It stays open.
 */
export function useShowMore() {}

/** Every one. */
export const all = {};

/** What starts it. */
type KeyType = { readonly key: "{" | "};" };
`,
            },
        ],
    });

    assert.equal(
        componentDocs(showMore, ["icon"], "@/ui"),
        `# show-more

- Add it: \`npx linen-ui add show-more\`
- Import it: \`import { useShowMore, all } from "@/ui/show-more";\`
- Page: https://linen-ui.com/docs/elements/collapsible
- Adds these too: icon
- Installs: some-icons

## useShowMore

Opens one.

It stays open.

## all

Every one.

## Props

\`\`\`ts
/** What starts it. */
type KeyType = { readonly key: "{" | "};" };
\`\`\`
`,
    );
});

test("docs leaves out a tag whole, also one that goes on over more lines", () => {
    const day = registryComponent("day", {
        typescript: [
            {
                path: "day.tsx",
                text: `/**
 * Renders a day.
 *
 * @returns The day, or nothing when the month
 * has none.
 * @throws {Error} When it is not inside a \`Calendar\` or a
 * \`RangeCalendar\`.
 * @decision It keeps the focus, because
 * the grid moves it.
 * @example
 * <Day />
 * @see {@link Calendar} and
 * {@link RangeCalendar}
 */
export function Day() {}
`,
            },
        ],
    });

    assert.equal(
        componentDocs(day, [], "@/ui").split("## Day\n\n")[1],
        `Renders a day.

It keeps the focus, because
the grid moves it.

\`\`\`tsx
<Day />
\`\`\`
`,
    );
});

test("search and docs stop for a linen.config.json that is not valid", async () => {
    const root = appWithRegistry([menu]);
    writeFileSync(path.join(root, "linen.config.json"), "{");

    for (const command of ["search", "docs"]) {
        assert.deepEqual(
            await runCli([command, "menu"], testEnvironment(), root),
            {
                code: 1,
                output: "linen.config.json is not valid JSON. Fix it, then run the command again.\n",
            },
        );
    }
});

test("the page of each Component is one the website has", () => {
    const pages = path.join(
        import.meta.dirname,
        "../../../apps/ui-docs/src/app/docs/elements/_data",
    );
    const components = path.join(
        import.meta.dirname,
        "../../ui-components/src",
    );
    const missing = ["elements", "modules"]
        .flatMap((folder) => readdirSync(path.join(components, folder)))
        .filter((name) => {
            const page = pageOf[name] ?? name.replace(/-module$/, "");

            return !existsSync(path.join(pages, page));
        });

    assert.deepEqual(missing, []);
});

test("each example word of a tool or a message finds something in the library", async () => {
    const sources = repositorySources(
        path.join(import.meta.dirname, "../../.."),
    );
    const folder = temporaryFolder("registry");
    writeRegistry(buildRegistry(sources), folder);
    const root = temporaryFolder("bare");
    const environment = {
        ...testEnvironment(),
        version: sources.version,
        fetcher: async (/** @type {string} */ url) =>
            new Response(
                readFileSync(path.join(folder, path.basename(url)), "utf8"),
            ),
    };
    /**
     * Runs a command, and gives what it printed as JSON.
     *
     * @param {string[]} argv
     */
    const run = async (...argv) =>
        JSON.parse(
            (await runCli([...argv, "--json"], environment, root)).output,
        );
    /**
     * The examples of a text: the words of "such as date, menu or upload", or
     * the word after the command in 'such as "search date"'.
     *
     * @param {string} text
     */
    const examples = (text) =>
        (/such as (?:"\w+ )?([^."]+)/.exec(text)?.[1] ?? "").split(
            /, | and | or /,
        );

    const answer = createAnswer({
        version: "",
        run: async () => assert.fail(),
    });
    const { tools } = /** @type {any} */ (
        await answer({ id: 1, method: "tools/list" })
    ).result;
    const [search, componentDocsTool, addTool] = [
        "search_components",
        "component_docs",
        "add_components",
    ].map((name) => {
        const { description, inputSchema } = tools.find(
            (/** @type {any} */ tool) => tool.name === name,
        );

        return {
            description: examples(description),
            names: examples(inputSchema.properties.names.description),
        };
    });

    const searches = [
        ...search.description.map((word) => [word]),
        // The words of one call have to fit together.
        search.names,
        examples((await run("search")).problems[0]),
    ];
    assert.equal(searches.length, 5);
    for (const words of searches) {
        const { components } = await run("search", ...words);
        assert.notDeepEqual(components, [], words.join(" "));
    }

    for (const [word, name] of [
        ["modal", "dialog"],
        ["spinner", "loader"],
        ["notification", "toast"],
        ["combobox", "select"],
        ["dropdown", "dropdown-menu"],
    ]) {
        const { components } = await run("search", word);
        assert.equal(components[0]?.name, name, word);
    }

    const names = [
        ...componentDocsTool.names,
        ...addTool.names,
        ...examples((await run("docs")).problems[0]),
    ];
    assert.equal(names.length, 5);
    assert.equal((await run("docs", ...names)).ok, true, names.join(" "));
});
