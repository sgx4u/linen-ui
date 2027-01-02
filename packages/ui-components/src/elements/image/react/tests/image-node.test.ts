import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    createPageDocument,
    missingPartComponents,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../image.js";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { Image, type ImagePropsType } from "../image.js";
import {
    imageClassName,
    imageDefinition,
} from "../../core/image-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(imageDefinition, Object.keys(entry))).toEqual(
        [],
    );
});

test("the Definition requires a name for the picture, and the type requires alt", () => {
    expect(imageDefinition.schema.required).toEqual(["src", "alt"]);

    // @ts-expect-error an Image without alt is a type error
    const missing: ImagePropsType = { src: "/a.jpg" };
    expect(missing.alt).toBeUndefined();

    // @ts-expect-error an Image without src is a type error
    const noSource: ImagePropsType = { alt: "A harbour" };
    expect(noSource.src).toBeUndefined();
});

test("an Image is lazy by default and eager when asked", () => {
    expect(
        renderWithoutSlots(
            createElement(Image, { src: "/a.jpg", alt: "A harbour" }),
        ),
    ).toBe(
        `<img data-state="loading" class="${imageClassName("cover")}" src="/a.jpg" alt="A harbour" loading="lazy"/>`,
    );

    expect(
        renderWithoutSlots(
            createElement(Image, {
                src: "/a.jpg",
                alt: "A harbour",
                fit: "contain",
                loading: "eager",
            }),
        ),
    ).toBe(
        `<link rel="preload" as="image" href="/a.jpg"/>` +
            `<img data-state="loading" class="${imageClassName("contain")}" src="/a.jpg" alt="A harbour" loading="eager"/>`,
    );
});

test("an Image with a placeholder draws it under the full image until that loads", () => {
    const html = renderWithoutSlots(
        createElement(Image, {
            src: "/a.jpg",
            alt: "A harbour",
            placeholder: "/a-tiny.jpg",
        }),
    );

    expect(html).toContain("background-image:url(&quot;/a-tiny.jpg&quot;)");
    expect(html).toContain("opacity-0");
    expect(html).toContain('src="/a.jpg" alt="A harbour"');
});

test("an Image Node matches the hand-written JSX", () => {
    const catalog: PageCatalogType = {
        components: { Image: pageComponent(imageDefinition) },
        children: { Image: [] },
    };

    const registry: PageRegistryType = {
        Image(props) {
            return createElement(Image, props as ImagePropsType);
        },
    };

    const page = createPageDocument({
        type: "Image",
        props: { src: "/a.jpg", alt: "A harbour", fit: "contain" },
        catalog,
    });

    const rendered = renderWithoutSlots(
        renderPage({ document: page, registry }).element,
    );

    const written = renderWithoutSlots(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(Image, {
                src: "/a.jpg",
                alt: "A harbour",
                fit: "contain",
            }),
        ),
    );

    expect(rendered).toBe(written);

    const withoutAlt = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { alt: null } }],
        catalog,
    });

    expect(withoutAlt.result.ok).toBe(false);
});

test("an empty placeholder counts as none", () => {
    expect(
        renderWithoutSlots(
            createElement(Image, { alt: "", src: "/a.jpg", placeholder: "" }),
        ),
    ).toBe(
        renderWithoutSlots(createElement(Image, { alt: "", src: "/a.jpg" })),
    );
});

test("an Image whose address is refused has failed", () => {
    expect(
        renderToStaticMarkup(
            createElement(Image, { src: "javascript:alert(1)", alt: "A" }),
        ),
    ).toContain('data-state="failed"');
});
