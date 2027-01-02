import { act, useState, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { page } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { InputOtp } from "../../../input-otp/react/input-otp.js";
import { Input } from "../../../input/react/input.js";
import { RadioGroup } from "../../../radio-group/react/radio-group.js";
import { Rating } from "../../../rating/react/rating.js";
import {
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
    Field,
} from "../field.js";
import { Checkbox } from "../../../checkbox/react/checkbox.js";
import { Radio } from "../../../radio/react/radio.js";
import { Switch } from "../../../switch/react/switch.js";
import { RequiredValue } from "../required-value.js";

/** A Field composed by hand, whose messages stand inside an element. */
function Composed(): ReactElement {
    const [wrong, setWrong] = useState(false);

    return (
        <Field id="mail" required className="extra" data-kind="mail">
            <FieldLabel className="label-extra">Email</FieldLabel>
            <FieldControl>
                {({ state, ...control }) => (
                    <input {...control} data-state={state} />
                )}
            </FieldControl>
            <div>
                {wrong && <FieldHint className="hint-extra">Why</FieldHint>}
                <FieldError>{wrong ? "Enter it" : null}</FieldError>
            </div>
            <button
                type="button"
                onClick={() => {
                    setWrong(!wrong);
                }}
            >
                Check
            </button>
        </Field>
    );
}

test("Parts composed by hand are wired to the control as they come and go", () => {
    const { host } = mount(<Composed />);
    const input = page.getByRole("textbox").element() as HTMLInputElement;
    const check = page.getByRole("button").element() as HTMLButtonElement;

    expect(input.id).toBe("mail");
    expect(input.labels?.[0]?.textContent).toBe("Email *");
    expect(input.labels?.[0]?.classList.contains("label-extra")).toBe(true);
    expect(host.querySelector(".extra")?.getAttribute("data-kind")).toBe("mail");
    expect(input.getAttribute("aria-describedby")).toBeNull();

    act(() => {
        check.click();
    });
    expect(input).toHaveAccessibleDescription("Why Enter it");
    expect(input.dataset["state"]).toBe("danger");

    act(() => {
        check.click();
    });
    expect(input.getAttribute("aria-describedby")).toBeNull();
    expect(input.dataset["state"]).toBe("none");
});

test("a Part throws outside a Field", () => {
    expect(() => mount(<FieldLabel>Email</FieldLabel>)).toThrow("FieldLabel must be inside a Field.");
});

test("an element in a FieldControl is wired as its messages come and go", () => {
    const draw = (hint?: string, error?: string): ReactElement => (
        <Field id="mail" required>
            <FieldLabel>Email</FieldLabel>
            <FieldControl>
                <Input id="own" aria-describedby="note" state="success" />
            </FieldControl>
            {hint !== undefined && <FieldHint>{hint}</FieldHint>}
            <FieldError>{error}</FieldError>
            <p id="note">Note</p>
        </Field>
    );
    const { redraw } = mount(draw());
    const input = page.getByRole("textbox").element() as HTMLInputElement;

    expect(input.id).toBe("mail");
    expect(input.labels?.[0]?.textContent).toBe("Email *");
    expect(input.getAttribute("aria-required")).toBe("true");
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(input).toHaveAccessibleDescription("Note");
    expect(input.dataset["status"]).toBe("success");

    redraw(draw("Why", "Enter it"));
    expect(input).toHaveAccessibleDescription("Note Why Enter it");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.dataset["status"]).toBe("danger");

    redraw(draw());
    expect(input).toHaveAccessibleDescription("Note");
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(input.dataset["status"]).toBe("success");
});

test.each([
    ["an empty list", []],
    ["conditions that are all false", [false, null]],
])(
    "a FieldError with %s draws nothing and the value is right",
    (_, messages) => {
        const field = (
            <Field>
                <FieldLabel>Email</FieldLabel>
                <FieldControl>
                    <Input />
                </FieldControl>
                <FieldError>{messages}</FieldError>
            </Field>
        );
        const { host } = mount(field);
        const input = page.getByRole("textbox").element();

        expect(host.querySelector("[role=alert]")).toBeNull();
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        // The server HTML says the same.
        expect(renderToStaticMarkup(field)).not.toContain("aria-describedby");
    },
);

test("the server HTML names a hint and an error that are direct children", () => {
    const html = renderToStaticMarkup(
        <Field id="mail">
            <FieldLabel>Email</FieldLabel>
            <FieldControl>
                <Input />
            </FieldControl>
            <FieldHint>Why</FieldHint>
            <FieldError>Enter it</FieldError>
        </Field>,
    );

    expect(html).toContain('aria-describedby="mail-hint mail-error"');
    expect(html).toContain('aria-invalid="true"');
});

test("an HTML element in a FieldControl gets aria-invalid and no state", () => {
    const draw = (error?: string): ReactElement => (
        <Field>
            <FieldLabel>Email</FieldLabel>
            <FieldControl>
                <input />
            </FieldControl>
            <FieldError>{error}</FieldError>
        </Field>
    );
    const { redraw } = mount(draw("Enter it"));
    const input = page.getByRole("textbox").element();

    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("state")).toBe(false);
    expect(input).toHaveAccessibleDescription("Enter it");

    redraw(draw());
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(input.hasAttribute("aria-describedby")).toBe(false);
});

test("a value that the browser fills in is not taken", () => {
    const { host } = mount(<RequiredValue value="" onFocus={() => {}} />);
    const input = host.querySelector("input") as HTMLInputElement;
    // As a password manager writes it: past React, then an input event.
    const write = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
    )?.set;

    act(() => {
        write?.call(input, "filled");
        input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(input.value).toBe("");
    expect(input.validity.valueMissing).toBe(true);
});

test("a required group shows the star an Input shows, and its name stays as it is", () => {
    const { host } = mount(
        <>
            <Input label="Email" required />
            <RadioGroup label="Plan" options={["Free"]} required />
            <InputOtp label="Code" required />
            <Rating label="Stars" required />
            <RadioGroup label="Size" options={["Small"]} />
            <Rating label="Hidden" labelHidden required />
            <Rating label="Read" readOnly required />
        </>,
    );
    const labels = [...host.querySelectorAll("[data-slot=field-label]")];
    const stars = [...host.querySelectorAll("[data-slot=field-required]")];

    expect(labels.map(({ textContent }) => textContent)).toEqual([
        "Email *",
        "Plan *",
        "Code *",
        "Stars *",
        "Size",
    ]);
    expect(new Set(stars.map(({ outerHTML }) => outerHTML)).size).toBe(1);
    for (const name of ["Plan", "Stars"])
        expect(
            page.getByRole("radiogroup", { name, exact: true }).elements(),
        ).toHaveLength(1);
});

test("a required Checkbox and Switch show the star after their words, and a lone Radio does not", () => {
    const { host } = mount(
        <>
            <Checkbox label="I accept the license" required />
            <Switch label="Two-step sign-in" required />
            <Checkbox label="News" />
            <Radio label="Free" name="plan" value="free" required />
        </>,
    );

    expect(
        [...host.querySelectorAll("[data-slot=field-required]")].map(
            (star) => star.parentElement?.textContent,
        ),
    ).toEqual(["I accept the license *", "Two-step sign-in *"]);
    expect(host.querySelector("[data-slot=checkbox]")).toHaveAccessibleName("I accept the license");
});
