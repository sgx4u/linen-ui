import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { missingPartComponents } from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../card.js";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardTitle,
} from "../card.js";
import {
    cardClassName,
    cardDefinition,
    cardPartClassName,
} from "../../core/card-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(cardDefinition, Object.keys(entry))).toEqual(
        [],
    );
});

test("the Parts compose in JSX with their classes", () => {
    const html = renderWithoutSlots(
        createElement(
            Card,
            { variant: "outline" },
            createElement(CardTitle, null, "Pro"),
            createElement(CardDescription, null, "For small teams."),
            createElement(CardContent, null, "Ten seats"),
            createElement(CardFooter, null, "Billed monthly"),
        ),
    );

    expect(html).toBe(
        `<div class="${cardClassName({ variant: "outline", size: "md", radius: "xl" })}">` +
            `<h3 class="${cardPartClassName("title")}">Pro</h3>` +
            `<p class="${cardPartClassName("description").replace("&", "&amp;").replace(">", "&gt;")}">For small teams.</p>` +
            `<div class="${cardPartClassName("content")}">Ten seats</div>` +
            `<div class="${cardPartClassName("footer")}">Billed monthly</div>` +
            "</div>",
    );
    expect(
        cardClassName({ variant: "raised", size: "md", radius: "xl" }),
    ).toContain("shadow-md");
});

test("a Part takes a class and a native Prop", () => {
    const html = renderWithoutSlots(
        createElement(
            Card,
            { id: "plan", className: "w-80" },
            createElement(
                CardTitle,
                { id: "name", className: "italic" },
                "Pro",
            ),
            createElement(CardDescription, { id: "who" }, "Teams"),
            createElement(CardContent, { id: "what" }, "Ten seats"),
            createElement(CardFooter, { className: "justify-end" }, "Choose"),
        ),
    );

    expect(html).toMatch(/^<div id="plan" class="[^"]* w-80">/);
    expect(html).toContain('<h3 id="name" class="text-lg leading-6 font-semibold italic">');
    expect(html).toContain('<p id="who"');
    expect(html).toContain('<div id="what"');
    expect(html).toContain("justify-end");
});
