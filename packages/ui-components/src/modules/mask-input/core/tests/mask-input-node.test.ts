import { expect, test } from "vitest";
import { createPageDocument, pageCatalog } from "linen-ui";
import { editInside, endMask, getRawValue, maskPlaces } from "../mask.js";
import { maskInputDefinition } from "../mask-input-definition.js";
import fixture from "./mask-input.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(maskInputDefinition.schema).toEqual(fixture.schema);
});

test("a page takes a mask that has a slot, and no other", () => {
    const catalog = pageCatalog([maskInputDefinition]);
    const ends = ["", "#", "A", "*", "\\", "9", "-", "a"];
    const masks = ends.flatMap((first) =>
        ends.flatMap((second) => ends.map((third) => first + second + third)),
    );

    for (const mask of [...masks, "99/99/9999", "##/##/####"]) {
        const create = () =>
            createPageDocument({
                type: "MaskInput",
                props: { mask, label: "Birthday" },
                catalog,
            });
        if (maskPlaces(mask).some(({ isSlot }) => isSlot)) {
            expect(create, mask).not.toThrow();
        } else {
            expect(create, mask).toThrow('MaskInput.mask expects a mask, such as "##/##"');
        }
    }
});

test("a mask tells its slots from what is written", () => {
    expect(maskPlaces("\\#-#")).toEqual([
        { isSlot: false, character: "#" },
        { isSlot: false, character: "-" },
        { isSlot: true, character: "#" },
    ]);
    expect(getRawValue("12/34", "##/##")).toBe("1234");
    expect(getRawValue("AB-1", "AA-##")).toBe("AB1");
});

test("what a mask has after its last slot comes once every slot is filled", () => {
    expect(endMask("(1", "(##)")).toBe("(1");
    expect(endMask("(12", "(##)")).toBe("(12)");
    expect(endMask("(12)", "(##)")).toBe("(12)");
    expect(endMask("12/34", "##/##")).toBe("12/34");
    expect(
        editInside({ before: "(1", text: "(12", caret: 3, mask: "(##)" }),
    ).toEqual({ formatted: "(12)", caret: 3 });
});

test("a change inside the text knows the written characters by their place", () => {
    const mask = "+1 (###) ##";
    /** The result with `|` where the caret is. `text` has one too. */
    const edit = (before: string, text: string): string => {
        const caret = text.indexOf("|");
        const next = editInside({
            before,
            text: text.replace("|", ""),
            caret,
            mask,
        });

        return `${next.formatted.slice(0, next.caret)}|${next.formatted.slice(next.caret)}`;
    };
    expect(edit("+1 (23", "+1 (9|23")).toBe("+1 (9|23");
    expect(edit("+1 (234) 5", "+1 (29|34) 5")).toBe("+1 (29|3) 45");
    expect(edit("+1 (23", "7|+1 (23")).toBe("+1 (7|23");
    expect(edit("+1 (123", "+1 (|23")).toBe("+1 (|23");
    expect(edit("+1 (234) 5", "+1 (|) 5")).toBe("+1 (|5");
    expect(edit("+1 (23", "+1 (x|23")).toBe("+1 (|23");
    expect(
        editInside({ before: "(12)", text: "(1)", caret: 2, mask: "(##)" }),
    ).toEqual({ formatted: "(1", caret: 2 });
    expect(
        editInside({ before: "(12)", text: "(912)", caret: 2, mask: "(##)" }),
    ).toEqual({ formatted: "(91)", caret: 2 });
});
