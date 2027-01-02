/** The focus outline that the keys show and the pointer does not, with real CSS. */

import { afterEach, beforeEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { watchPointerFocus } from "linen-ui/behaviors";
import {
    fileInputClassName,
    imageInputClassName,
    inputClassName,
    inputGroupClassName,
    inputGroupFieldClassName,
    inputOtpSlotClassName,
    radioCardClassName,
    ratingClassName,
    type InputStateType,
} from "../../core.js";
import { draw, host } from "./draw.js";

let stop: () => void = () => undefined;

beforeEach(() => {
    stop = watchPointerFocus(document);
});

afterEach(() => stop());

const look = { variant: "outline", size: "md", state: "none" } as const;
const field = inputClassName(look);

/** A box that shows the focus of the field in it. */
const boxOf = (className: string): string =>
    `<div data-target class="${className}"><input class="${field} ${inputGroupFieldClassName()}"></div>`;

/** Each has a text field, whose focus a browser always shows. */
const drawn: Record<string, string> = {
    FileInput: boxOf(fileInputClassName("none")),
    ImageInput: boxOf(imageInputClassName({ shape: "square", state: "none" })),
    RadioCard: boxOf(radioCardClassName("md", "none")),
    Rating: boxOf(ratingClassName("md")),
};

test.each(Object.entries(drawn))(
    "%s has a focus outline for the Tab key and none for the mouse",
    async (_name, html) => {
        const target = draw(`<button>Before</button>${html}`);
        const control = host.querySelector("input") as HTMLElement;
        const outline = (): string => getComputedStyle(target).outlineStyle;

        await userEvent.click(control);
        await userEvent.keyboard("{Escape}");
        expect(control.matches(":focus-visible")).toBe(true);
        expect(outline()).toBe("none");

        host.querySelector("button")!.focus();
        await userEvent.tab();
        expect(document.activeElement).toBe(control);
        expect(outline()).toBe("solid");
    },
);

/** Each field, in one state. */
const fields = {
    Input: (state: InputStateType) =>
        `<input data-target class="${inputClassName({ ...look, state })}">`,
    InputGroup: (state: InputStateType) =>
        boxOf(inputGroupClassName({ ...look, state })),
    InputOtp: (state: InputStateType) =>
        `<input class="peer"><span data-target data-current class="${inputOtpSlotClassName(state)}">1</span>`,
};

test.each(Object.entries(fields))(
    "%s has a line and a soft ring for the mouse and the Tab key, in the color of its state",
    async (_name, htmlOf) => {
        for (const state of ["none", "success", "warn", "danger"] as const) {
            const target = draw(`<button>Before</button>${htmlOf(state)}`);
            const control = host.querySelector("input") as HTMLElement;
            target.style.transition = "none";
            const line = (): string => getComputedStyle(target).borderTopColor;
            const ring = (): string => getComputedStyle(target).boxShadow;
            const before = line();
            expect(ring()).toBe("none");

            await userEvent.click(control);
            const [clickedLine, clickedRing] = [line(), ring()];
            expect(clickedRing).toContain("3px");
            expect(clickedLine === before, state).toBe(state !== "none");

            host.querySelector("button")!.focus();
            expect(ring()).not.toContain("3px");
            await userEvent.tab();
            expect(document.activeElement).toBe(control);
            expect([line(), ring()]).toEqual([clickedLine, clickedRing]);
            expect(getComputedStyle(target).outlineStyle).toBe("none");
        }
    },
);

test("a field with an error has a red ring, and the border variant has no ring", async () => {
    const wrong = draw(fields.Input("none")) as HTMLInputElement;
    wrong.style.transition = "none";
    await userEvent.click(wrong);
    const plain = getComputedStyle(wrong).boxShadow;
    wrong.setAttribute("aria-invalid", "true");
    expect(getComputedStyle(wrong).boxShadow).toContain("3px");
    expect(getComputedStyle(wrong).boxShadow).not.toBe(plain);

    const thin = draw(
        `<input data-target class="${inputClassName({ ...look, variant: "border" })}">`,
    );
    thin.style.transition = "none";
    await userEvent.click(thin);
    expect(getComputedStyle(thin).boxShadow).toContain("1px inset");
    expect(getComputedStyle(thin).boxShadow).not.toContain("3px");
});
