import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { textareaDefinition } from "../../core/textarea-definition.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import { Textarea } from "../textarea.js";

test("several lines are typed and sent, and the field takes the attributes of a textarea", async () => {
    const { host } = mount(
        <form>
            <Textarea name="notes" aria-label="Notes" rows={4} />
            <Textarea name="off" aria-label="Off" disabled defaultValue="x" />
        </form>,
    );
    const field = page.getByRole("textbox", { name: "Notes" });

    await userEvent.type(field, "one{Enter}two");

    const form = host.querySelector("form") as HTMLFormElement;
    expect([...new FormData(form)]).toEqual([["notes", "one\ntwo"]]);
    expect(field.element().getAttribute("rows")).toBe("4");
    expect(field.element().classList.contains("field-sizing-content")).toBe(
        true,
    );
    expect(field.element().hasAttribute("aria-invalid")).toBe(false);
    expect(conformanceOf(textareaDefinition).run({ root: host })).toEqual([]);
});

test("resize and the danger state show on the field", () => {
    mount(
        <Textarea
            aria-label="Handle"
            resize="vertical"
            state="danger"
            className="extra"
        />,
    );
    const field = page.getByRole("textbox", { name: "Handle" }).element();

    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect([...field.classList]).toEqual(
        expect.arrayContaining(["resize-y", "extra"]),
    );
});

test("the field grows with its text, from the lines of rows on", async () => {
    const style = document.createElement("style");
    const compiler = await createCompiler();
    document.head.append(style);
    mount(
        <>
            <Textarea aria-label="Plain" />
            <Textarea aria-label="Tall" rows={6} />
        </>,
    );
    const fields = [...document.querySelectorAll("textarea")];
    style.textContent = compiler.build(
        fields.flatMap((field) => [...field.classList]),
    );
    const [plain, tall] = fields as [HTMLTextAreaElement, HTMLTextAreaElement];

    expect(getComputedStyle(plain).resize).toBe("none");
    expect(plain.offsetHeight).toBe(80);
    expect(tall.offsetHeight).toBe(6 * 20 + 18);
    await userEvent.fill(plain, "one\ntwo\nthree\nfour\nfive");
    expect(plain.offsetHeight).toBe(5 * 20 + 18);
    style.remove();
});

test.each(["xs", "sm", "md", "lg", "xl"] as const)(
    "rows is the number of lines an empty field of size %s shows",
    async (size) => {
        mount(<Textarea aria-label="Notes" rows={6} size={size} />);
        await stylePage();
        const field = document.querySelector("textarea") as HTMLTextAreaElement;
        const { lineHeight, paddingTop, paddingBottom } =
            getComputedStyle(field);

        expect(
            field.clientHeight -
                Number.parseFloat(paddingTop) -
                Number.parseFloat(paddingBottom),
        ).toBeCloseTo(6 * Number.parseFloat(lineHeight), 0);
    },
);

test.each(["none", "vertical", "auto"] as const)(
    "with resize %s, two rows are two lines high, and no rows keep the least height",
    async (resize) => {
        mount(
            <>
                <Textarea aria-label="Two" rows={2} resize={resize} />
                <Textarea aria-label="Plain" resize={resize} />
            </>,
        );
        await stylePage();

        expect(
            [...document.querySelectorAll("textarea")].map(
                ({ offsetHeight }) => offsetHeight,
            ),
        ).toEqual([2 * 20 + 18, 80]);
    },
);
