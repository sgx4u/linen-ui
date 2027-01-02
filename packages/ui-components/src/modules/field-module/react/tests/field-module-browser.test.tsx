import { type ReactElement } from "react";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { mountPage } from "../../../../tests/react/mount-page.js";
import { type FieldControlType } from "../../../../elements/field/react/field.js";
import { Input } from "../../../../elements/input/react/input.js";
import { FieldModule } from "../field-module.js";

test("a Field wires its control to the Label, the hint and the error", () => {
    const draw = (control: FieldControlType): ReactElement => (
        <Input {...control} />
    );
    const { host, redraw } = mount(
        <FieldModule label="Email" hint="We never share it." required>
            {draw}
        </FieldModule>,
    );
    const input = page.getByRole("textbox").element() as HTMLInputElement;

    expect(input.labels?.[0]?.textContent).toBe("Email *");
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(input).toHaveAccessibleDescription("We never share it.");

    redraw(
        <FieldModule label="Email" hint="We never share it." error="Enter it">
            {draw}
        </FieldModule>,
    );
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input).toHaveAccessibleDescription("We never share it. Enter it");
    expect(page.getByRole("alert").element().textContent).toBe("Enter it");

    redraw(<FieldModule label="Email">{draw}</FieldModule>);
    expect(input.getAttribute("aria-describedby")).toBeNull();
    expect(host.querySelectorAll("p")).toHaveLength(0);
});

test("labelProps, hintProps and errorProps go to their Parts", () => {
    const { host } = mount(
        <FieldModule
            label="Email"
            hint="We never share it."
            error="Enter it"
            labelProps={{ className: "of-label" }}
            hintProps={{ className: "of-hint" }}
            errorProps={{ className: "of-error" }}
        >
            {(control) => <Input {...control} />}
        </FieldModule>,
    );

    expect(host.querySelector("label.of-label")?.textContent).toBe("Email");
    expect(host.querySelector("p.of-hint")?.textContent).toBe("We never share it.");
    expect(host.querySelector("p.of-error")?.textContent).toBe("Enter it");
});

test("an element is wired as the control", () => {
    mount(
        <FieldModule label="Email" hint="We never share it." error="Enter it">
            <Input />
        </FieldModule>,
    );
    const input = page.getByRole("textbox").element() as HTMLInputElement;

    expect(input.labels?.[0]?.textContent).toBe("Email");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input).toHaveAccessibleDescription("We never share it. Enter it");
});

test("the first of several Nodes is the control, and the rest come after it", () => {
    const host = mountPage([
        "Field",
        { label: "Email", hint: "We never share it." },
        ["Input", { label: "Email", name: "email" }],
        ["Text", { text: "Or call us" }],
    ]);
    const input = page.getByRole("textbox", { name: "Email" }).element();

    expect(input).toHaveAccessibleDescription("We never share it.");
    expect(host.querySelectorAll("label")).toHaveLength(1);
    expect(
        input.compareDocumentPosition(page.getByText("Or call us").element()),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

test.each([
    ["RadioGroup", { options: ["One"] }, "radiogroup", "Plan"],
    ["Rating", {}, "radiogroup", "Plan"],
    ["Rating", { readOnly: true, defaultValue: 3 }, "img", "Plan: 3 of 5"],
    ["Slider", {}, "slider", "Plan"],
    ["Slider", { defaultValue: [2, 8] }, "slider", "Plan, minimum"],
    ["InputOtp", {}, "textbox", "Plan"],
    ["ToggleGroup", { options: ["One"] }, "group", "Plan"],
    ["SelectionArea", { options: ["One"] }, "listbox", "Plan"],
    ["DualListbox", { options: ["One"] }, "group", "Plan"],
    ["CompareSlider", {}, "slider", "Plan"],
    ["Sortable", { options: ["One"] }, "list", "Plan"],
    ["SignaturePad", {}, "application", "Plan, Empty"],
    ["PromptInput", {}, "textbox", "Plan"],
    ["SearchExpand", { defaultOpen: true }, "searchbox", "Plan"],
    ["SearchExpand", {}, "button", "Plan"],
] as const)(
    "a %s Node with the words of its Field keeps them as its name: %o",
    (type, props, role, name) => {
        const host = mountPage([
            "Field",
            { label: "Plan" },
            [type, { label: "Plan", ...props }],
        ]);

        expect(
            page.getByRole(role, { name, exact: true }).elements(),
        ).toHaveLength(1);
        // The words show once, with no empty line for a second Label.
        expect(
            host.querySelectorAll("[data-slot$=field-label], [data-slot=signature-pad-label]"),
        ).toHaveLength(1);
    },
);

test.each([
    ["ToggleGroup", null],
    ["DualListbox", null],
    ["RadioGroup", "true"],
])(
    "in a required Field a %s has aria-required=%s, which a group may not have",
    (type, required) => {
        mountPage([
            "Field",
            { label: "Plan", required: true },
            [type, { label: "Plan", options: ["One"] }],
        ]);
        const group = page
            .getByRole(type === "RadioGroup" ? "radiogroup" : "group", {
                name: "Plan",
            })
            .element();

        expect(group.getAttribute("aria-required")).toBe(required);
    },
);

test("a Node with other words than its Field keeps its own Label", () => {
    const host = mountPage([
        "Field",
        { label: "Contact" },
        ["Input", { label: "Email" }],
    ]);

    expect(
        [...host.querySelectorAll("label")].map(
            ({ textContent }) => textContent,
        ),
    ).toEqual(["Contact", "Email"]);
    expect(
        page
            .getByRole("textbox", { name: "Contact Email", exact: true })
            .elements(),
    ).toHaveLength(1);
});
