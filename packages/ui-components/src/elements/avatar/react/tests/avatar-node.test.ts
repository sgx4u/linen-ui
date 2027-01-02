import { createElement, type ReactNode } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { missingPartComponents } from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../avatar.js";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
    type AvatarFallbackPropsType,
} from "../avatar.js";
import {
    avatarClassName,
    avatarDefinition,
    avatarFallbackClassName,
    avatarImageClassName,
} from "../../core/avatar-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(avatarDefinition, Object.keys(entry))).toEqual(
        [],
    );
});

test("the Parts compose in JSX, with the picture clear and the fallback shown", () => {
    const html = renderWithoutSlots(
        createElement(
            Avatar,
            { size: "lg" },
            createElement(AvatarImage, { src: "/ada.jpg", alt: "Ada" }),
            createElement(AvatarFallback, null, "AL"),
        ),
    );

    expect(html).toBe(
        `<link rel="preload" as="image" href="/ada.jpg"/>` +
            `<span class="${avatarClassName({ size: "lg", radius: "full" })}">` +
            `<img data-state="loading" class="${avatarImageClassName(false)}" src="/ada.jpg" alt="Ada"/>` +
            `<span class="${avatarFallbackClassName({ name: "AL" })}">AL</span>` +
            "</span>",
    );

    expect(avatarImageClassName(false)).toContain("opacity-0");
    expect(avatarImageClassName(true)).not.toContain("opacity-0");
});

test("a Part drawn outside an Avatar says so", () => {
    expect(() =>
        renderWithoutSlots(createElement(AvatarImage, { alt: "Ada" })),
    ).toThrow("AvatarImage must be inside an Avatar.");
    expect(() => renderWithoutSlots(createElement(AvatarFallback))).toThrow("AvatarFallback must be inside an Avatar.");
});

test("a Part takes a class and a native Prop", () => {
    const html = renderWithoutSlots(
        createElement(
            Avatar,
            { id: "ada", label: "Ada", className: "ring-2" },
            createElement(AvatarImage, {
                alt: "Ada",
                src: "/ada.png",
                className: "object-top",
                loading: "lazy",
            }),
            createElement(AvatarFallback, { className: "italic" }, "A"),
        ),
    );

    expect(html).toMatch(
        /<span class="[^"]* ring-2" role="img" aria-label="Ada" id="ada">/,
    );
    expect(html).toMatch(/<img[^>]*loading="lazy"[^>]*object-top/);
    expect(html).toContain(
        `<span class="${avatarFallbackClassName({ name: "Ada" })} italic">A</span>`,
    );
});

/** The HTML of an Avatar with only a fallback. */
const fallbackOf = (
    children: ReactNode,
    props?: AvatarFallbackPropsType,
    label?: string,
) =>
    renderWithoutSlots(
        createElement(
            Avatar,
            { label },
            createElement(AvatarFallback, props, children),
        ),
    );

test("a fallback in words is drawn as its initials, anything else as it is", () => {
    expect(fallbackOf("Ada Lovelace")).toContain(">AL</span>");
    expect(fallbackOf(createElement("b", null, "Ada Lovelace"))).toContain("<b>Ada Lovelace</b>");
});

test("the label picks the color before the words do, from the colors when there are some", () => {
    const colors = ["bg-primary", "bg-secondary"];

    expect(fallbackOf("Ada Lovelace")).toContain(
        avatarFallbackClassName({ name: "Ada Lovelace" }),
    );
    expect(fallbackOf("?", {}, "Grace Hopper")).toContain(
        avatarFallbackClassName({ name: "Grace Hopper" }),
    );
    expect(fallbackOf("Ada", { colors })).toContain(
        avatarFallbackClassName({ name: "Ada", colors }),
    );
    // A class of the caller wins over the color.
    expect(fallbackOf("Ada", { className: "bg-dark" })).not.toContain("bg-tone");
});
