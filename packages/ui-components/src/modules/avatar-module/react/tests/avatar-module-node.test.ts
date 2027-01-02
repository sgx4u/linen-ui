import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    createPageDocument,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { AvatarModule, type AvatarModulePropsType } from "../avatar-module.js";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "../../../../elements/avatar/react/avatar.js";
import {
    avatarClassName,
    avatarDefinition,
    avatarFallbackClassName,
} from "../../../../elements/avatar/core/avatar-definition.js";

test("the module renders the same markup as the Parts", () => {
    const composed = renderWithoutSlots(
        createElement(
            Avatar,
            { size: "sm", label: "Ada Lovelace" },
            createElement(AvatarImage, {
                src: "/ada.jpg",
                alt: "Ada Lovelace",
            }),
            createElement(AvatarFallback, null, "Ada Lovelace"),
        ),
    );

    expect(
        renderWithoutSlots(
            createElement(AvatarModule, {
                name: "Ada Lovelace",
                src: "/ada.jpg",
                size: "sm",
            }),
        ),
    ).toBe(composed);

    expect(
        renderWithoutSlots(createElement(AvatarModule, { name: "Ada" })),
    ).toBe(
        `<span class="${avatarClassName({ size: "md", radius: "full" })}" role="img" aria-label="Ada"><span class="${avatarFallbackClassName({ name: "Ada" })}">AD</span></span>`,
    );
});

test("the color is that of the name, also around a fallback of your own", () => {
    /** The class of the fallback. */
    const classOf = (props: Partial<AvatarModulePropsType>) =>
        /<span class="([^"]*)">[^<]*<\/span><\/span>$/.exec(
            renderWithoutSlots(
                createElement(AvatarModule, { name: "Ada Lovelace", ...props }),
            ),
        )?.[1];
    const colors = ["bg-primary", "bg-secondary"];

    expect(classOf({})).toBe(avatarFallbackClassName({ name: "Ada Lovelace" }));
    expect(classOf({ fallback: "?" })).toBe(classOf({}));
    expect(classOf({ colors })).toBe(
        avatarFallbackClassName({ name: "Ada Lovelace", colors }),
    );
});

test("an Avatar Node renders through Avatar", () => {
    const catalog: PageCatalogType = {
        components: { Avatar: pageComponent(avatarDefinition) },
        children: { Avatar: [] },
    };

    const registry: PageRegistryType = {
        Avatar(props) {
            return createElement(AvatarModule, props as AvatarModulePropsType);
        },
    };

    const page = createPageDocument({
        type: "Avatar",
        props: { name: "Ada Lovelace", src: "/ada.jpg" },
        catalog,
    });

    const rendered = renderWithoutSlots(
        renderPage({ document: page, registry }).element,
    );

    const written = renderWithoutSlots(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(
                Avatar,
                { label: "Ada Lovelace" },
                createElement(AvatarImage, {
                    src: "/ada.jpg",
                    alt: "Ada Lovelace",
                }),
                createElement(AvatarFallback, null, "Ada Lovelace"),
            ),
        ),
    );

    expect(rendered).toBe(written);

    const bigger = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { size: "huge" } }],
        catalog,
    });

    expect(bigger.result.ok).toBe(false);
});

test("an empty src draws no picture", () => {
    expect(
        renderWithoutSlots(
            createElement(AvatarModule, { name: "Ada", src: "" }),
        ),
    ).not.toContain("<img");
});

test("a fallback of your own, and the Props of each Part", () => {
    const html = renderWithoutSlots(
        createElement(AvatarModule, {
            name: "Ada",
            src: "/ada.jpg",
            fallback: "?",
            imageProps: { loading: "lazy" },
            fallbackProps: { id: "mark" },
        }),
    );

    expect(html).toContain('loading="lazy"');
    expect(html).toMatch(/<span id="mark"[^>]*>\?<\/span>/);
});
