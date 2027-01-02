import {
    applyBatch,
    createPageDocument,
    pageCatalog,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import { cardDefinition } from "../../../card/core/card-definition.js";
import { textDefinition } from "../../../text/core/text-definition.js";
import {
    buttonClassName,
    buttonDefinition,
} from "../../../button/core/button-definition.js";
import {
    linkClassName,
    linkDefinition,
    linkProps,
} from "../link-definition.js";
import fixture from "./link.fixture.json" with { type: "json" };

/** What a Link that is not drawn as a Button gives beside its look. */
const linkRest = {
    markSide: "bottom",
    button: "none",
    size: "md",
} as const;

const catalog: PageCatalogType = {
    components: {
        Button: pageComponent(buttonDefinition),
        Link: pageComponent(linkDefinition),
    },
    children: { Button: ["Link"], Link: ["Button"] },
};

test("the generated schema matches the Definition", () => {
    expect(linkDefinition.schema).toEqual(fixture.schema);
});

test("a Link Node and a Button Node cannot hold each other", () => {
    for (const [parent, parentProps, child, childProps] of [
        ["Button", { label: "Save" }, "Link", { label: "Docs", href: "/docs" }],
        ["Link", { label: "Docs", href: "/docs" }, "Button", { label: "Save" }],
    ] as const) {
        const page = createPageDocument({
            type: parent,
            props: parentProps,
            catalog,
        });

        const added = applyBatch({
            document: page,
            batch: [
                {
                    op: "add",
                    parent: page.root,
                    index: 0,
                    type: child,
                    props: childProps,
                },
            ],
            catalog,
        });

        expect(added.result.ok).toBe(false);
        expect(JSON.stringify(added.result)).toContain("interactive Nodes cannot be nested");
        expect(added.document).toEqual(page);
    }
});

test("a Link holds text and small marks, and not a Component with controls", () => {
    const real = pageCatalog([linkDefinition, textDefinition, cardDefinition]);
    const page = createPageDocument({
        type: "Link",
        props: { label: "Docs", href: "/docs" },
        catalog: real,
    });
    /** Adds a Node to the Link root and returns the result. */
    const add = (type: string, props: Record<string, unknown>) =>
        applyBatch({
            document: page,
            batch: [{ op: "add", parent: page.root, index: 0, type, props }],
            catalog: real,
        }).result;

    expect(add("Text", { text: "More" }).ok).toBe(true);

    const refused = add("Card", {});
    expect(refused.ok).toBe(false);
    expect(JSON.stringify(refused)).toContain("Link cannot contain Card");
});

test("the class-name helpers return the classes", () => {
    expect(
        linkClassName({ variant: "muted", mark: "underline", ...linkRest }),
    ).toBe("rounded-md wrap-anywhere underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary in-[td,th]:wrap-break-word aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-[current=page]:font-semibold [&:has(>:is(div:not([data-ui-node]),p,h1,h2,h3,h4,h5,h6),>[data-ui-node]>:is(div,p,h1,h2,h3,h4,h5,h6))]:block [&:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:inline-block text-muted-foreground hover:underline aria-[current=page]:underline");
    expect(
        linkClassName({ variant: "inline", mark: "underline", ...linkRest }),
    ).toBe("rounded-md wrap-anywhere underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary in-[td,th]:wrap-break-word aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-[current=page]:font-semibold [&:has(>:is(div:not([data-ui-node]),p,h1,h2,h3,h4,h5,h6),>[data-ui-node]>:is(div,p,h1,h2,h3,h4,h5,h6))]:block [&:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:inline-block text-secondary-dark underline aria-[current=page]:underline");
    expect(
        linkClassName({
            variant: "hover-underline",
            mark: "underline",
            ...linkRest,
        }),
    ).toBe("rounded-md wrap-anywhere underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary in-[td,th]:wrap-break-word aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-[current=page]:font-semibold [&:has(>:is(div:not([data-ui-node]),p,h1,h2,h3,h4,h5,h6),>[data-ui-node]>:is(div,p,h1,h2,h3,h4,h5,h6))]:block [&:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:inline-block text-foreground hover:underline aria-[current=page]:underline");
    expect(
        linkClassName({ variant: "plain", mark: "underline", ...linkRest }),
    ).toBe("rounded-md wrap-anywhere underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary in-[td,th]:wrap-break-word aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-[current=page]:font-semibold [&:has(>:is(div:not([data-ui-node]),p,h1,h2,h3,h4,h5,h6),>[data-ui-node]>:is(div,p,h1,h2,h3,h4,h5,h6))]:block [&:has(>img,>[data-slot=image-frame],>[data-ui-node]>img)]:inline-block text-foreground aria-[current=page]:underline");
});

test.each(["dot", "bar", "fill"] as const)(
    "a %s marks only the Link of the current page",
    (mark) => {
        const plain = linkClassName({
            variant: "plain",
            mark: "underline",
            ...linkRest,
        });
        const added = linkClassName({ variant: "plain", mark, ...linkRest })
            .split(" ")
            .filter((name) => !plain.split(" ").includes(name));

        expect(added.length).toBeGreaterThan(0);
        for (const name of added) {
            expect(name).toMatch(/^aria-\[current=page\]:/);
        }
    },
);

test.each(["bottom", "top", "start", "end"] as const)(
    "a dot and a bar are at the %s of the Link",
    (markSide) => {
        const place = {
            bottom: "-bottom-",
            top: "-top-",
            start: "-inset-s-",
            end: "-inset-e-",
        };
        for (const mark of ["dot", "bar"] as const) {
            const classes = linkClassName({
                ...linkRest,
                variant: "plain",
                mark,
                markSide,
            });
            expect(classes).toContain(`after:${place[markSide]}`);
        }
    },
);

test("a Link drawn as a Button has the classes of that Button", () => {
    const button = { variant: "danger-outline", size: "lg" } as const;
    const classes = linkClassName({
        ...button,
        variant: "inline",
        mark: "dot",
        markSide: "top",
        button: "danger-outline",
    });

    expect(classes).toBe(buttonClassName(button));
});

test("a Link has no underline, under the pointer either, unless a variant gives it", () => {
    expect(linkProps.variant.default).toBe("plain");
    expect(
        linkProps.variant.values.filter((variant) =>
            /(^| )(hover:)?underline( |$)/.test(
                linkClassName({ ...linkRest, variant, mark: "dot" }),
            ),
        ),
    ).toEqual(["hover-underline", "inline", "muted"]);
});
