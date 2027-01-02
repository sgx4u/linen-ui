import { expect, test } from "vitest";
import { typesetClassName } from "../elements/typeset/core/typeset-definition.js";

/** The names of the tags a Typeset gives a look, read from its classes. */
const styled = new Set(
    [
        ...typesetClassName({
            size: "md",
            leading: "normal",
            flow: "md",
        }).matchAll(
            /(?::is\(([a-z\d,]+)\)|([a-z][a-z\d]*)):not\(\[data-slot\]/g,
        ),
    ].flatMap(([, several, one]) => several?.split(",") ?? [one as string]),
);

/** The tags that get their `data-slot` from elsewhere. */
const given = new Set([
    // In the Props they spread.
    "../elements/dropdown-menu/react/dropdown-menu-item.tsx <a>",
    "../elements/event-calendar/react/event-calendar-event.tsx <a>",
    "../elements/file-input/react/image-input.tsx <img>",
    "../modules/sidebar/react/sidebar.tsx <a>",
    // From the Component around them, with `asChild`.
    "../elements/pagination/react/pagination.tsx <a>",
    "../modules/action-dial-module/react/action-dial-module.tsx <a>",
    // Never drawn: it gives an item its arrow.
    "../modules/json-viewer/react/json-viewer.tsx <li>",
]);

/** The opening tags of plain elements in some code, with their attributes. */
function tagsIn(code: string): { name: string; attributes: string }[] {
    const withoutComments = code
        .replaceAll(/\/\*[\s\S]*?\*\//g, "")
        .replaceAll(/^\s*\/\/.*$/gm, "");

    return [...withoutComments.matchAll(/<([a-z][a-z\d]*)(?=[\s/>])/g)].map(
        ({ 0: start, 1: name = "", index }) => {
            const from = index + start.length;
            let depth = 0;
            let to = from;
            // The `>` of an arrow function is inside braces.
            while (depth > 0 || withoutComments[to] !== ">") {
                if (withoutComments[to] === "{") depth += 1;
                if (withoutComments[to] === "}") depth -= 1;
                to += 1;
            }

            return { name, attributes: withoutComments.slice(from, to) };
        },
    );
}

test("it reads the tags a Typeset styles, and those in some code", () => {
    expect([...styled]).toEqual(
        expect.arrayContaining(["h1", "a", "pre", "ol", "li", "td", "hr"]),
    );
    expect(
        tagsIn(
            `/** <ul> */ <Link><a data-slot="x" onClick={() => {}}>b</a><hr /></Link>`,
        ),
    ).toEqual([
        { name: "a", attributes: ` data-slot="x" onClick={() => {}}` },
        { name: "hr", attributes: " /" },
    ]);
});

test("every such tag of a Component has a data-slot, so a Typeset leaves it alone", () => {
    const found = Object.entries(
        import.meta.glob("../{elements,modules}/*/react/*.tsx", {
            query: "?raw",
            import: "default",
            eager: true,
        }) as Record<string, string>,
    ).flatMap(([path, code]) =>
        tagsIn(code)
            .filter(
                ({ name, attributes }) =>
                    styled.has(name) && !attributes.includes("data-slot"),
            )
            .map(({ name }) => `${path} <${name}>`),
    );

    expect(found.filter((tag) => !given.has(tag))).toEqual([]);
});
