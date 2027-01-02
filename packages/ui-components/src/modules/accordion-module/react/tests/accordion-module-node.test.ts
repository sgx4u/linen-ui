import { createElement } from "react";
import { expect, test } from "vitest";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { AccordionItemModule } from "../accordion-item-module.js";
import { AccordionModule } from "../accordion-module.js";

test("items are the sections, before the children, and defaultValue opens one", () => {
    const html = renderWithoutSlots(
        createElement(
            AccordionModule,
            {
                defaultValue: ["returns"],
                items: [
                    {
                        value: "shipping",
                        title: "Shipping",
                        content: "Two days.",
                    },
                    { value: "returns", title: "Returns", content: "A month." },
                ],
            },
            createElement(AccordionItemModule, { title: "Payment" }, "Card."),
        ),
    );

    expect(html).toMatch(
        /Shipping.*Two days\..*Returns.*A month\..*Payment.*Card\./,
    );
    expect(html.match(/aria-expanded="[a-z]+"/g)).toEqual([
        'aria-expanded="false"',
        'aria-expanded="true"',
        'aria-expanded="false"',
    ]);
});

test("a title of words is the value of its section, unless it has a value", () => {
    const html = (defaultValue: string) =>
        renderWithoutSlots(
            createElement(
                AccordionModule,
                { defaultValue: [defaultValue] },
                createElement(AccordionItemModule, { title: "Shipping" }),
                createElement(AccordionItemModule, {
                    title: "Returns",
                    value: "back",
                }),
                createElement(AccordionItemModule, {
                    title: createElement("em", null, "Payment"),
                }),
            ),
        );

    expect(html("Shipping")).toContain('aria-expanded="true"');
    expect(html("back")).toContain('aria-expanded="true"');
    // Neither the words of a title with a value nor those inside an element.
    expect(html("Payment")).not.toContain('aria-expanded="true"');
    expect(html("Returns")).not.toContain('aria-expanded="true"');
});

test("triggerProps and contentProps reach the title and the content", () => {
    const html = renderWithoutSlots(
        createElement(AccordionModule, {
            items: [
                {
                    value: "a",
                    title: createElement("em", null, "Shipping"),
                    content: "Two days.",
                    triggerProps: { id: "title", hideArrow: true },
                    contentProps: { id: "content", className: "p-9" },
                },
            ],
        }),
    );

    expect(html).toMatch(/<button [^>]*id="title"/);
    expect(html).toContain("<em>Shipping</em>");
    expect(html).not.toContain("<svg");
    expect(html).toMatch(/<div (?=[^>]*id="content")[^>]*class="p-9"/);
});
