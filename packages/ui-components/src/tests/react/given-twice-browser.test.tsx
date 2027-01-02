/** What the lists of words do with a word that an app or an agent gives twice. */

import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { ColorPickerSwatches } from "../../elements/color-picker/react/color-field-parts.js";
import { ColorPicker } from "../../elements/color-picker/react/color-picker.js";
import { RadioGroup } from "../../elements/radio-group/react/radio-group.js";
import { ToggleGroup } from "../../elements/toggle-group/react/toggle-group.js";
import { AutoCompleteModule } from "../../modules/auto-complete-module/react/auto-complete-module.js";
import { CommandModule } from "../../modules/command-module/react/command-module.js";
import { DualListboxModule } from "../../modules/dual-listbox-module/react/dual-listbox-module.js";
import { MentionModule } from "../../modules/mention-module/react/mention-module.js";
import { Questionnaire } from "../../modules/questionnaire/react/questionnaire.js";
import { QuestionnaireItemModule } from "../../modules/questionnaire/react/questionnaire-module.js";
import { SelectionAreaModule } from "../../modules/selection-area-module/react/selection-area-module.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { TabsModule } from "../../modules/tabs-module/react/tabs-module.js";
import { TagsInput } from "../../modules/tags-input/react/tags-input.js";
import { mount } from "../mount.js";

/** Draws a Component with these words as its choices. */
type DrawType = (words: readonly string[]) => ReactElement;

const lists: readonly (readonly [string, string, DrawType])[] = [
    [
        "RadioGroup",
        "[type=radio]",
        (words) => <RadioGroup label="Size" options={words} />,
    ],
    [
        "ToggleGroup",
        "button",
        (words) => <ToggleGroup label="Size" options={words} />,
    ],
    [
        "TabsModule",
        "[role=tab]",
        (words) => <TabsModule label="Size" tabs={words} />,
    ],
    [
        "QuestionnaireItemModule",
        "[type=radio]",
        (words) => (
            <Questionnaire>
                <QuestionnaireItemModule
                    name="size"
                    title="Size"
                    options={words}
                />
            </Questionnaire>
        ),
    ],
    [
        "CommandModule",
        "[role=option]",
        (words) => <CommandModule label="Size" options={words} />,
    ],
    [
        "SelectionAreaModule",
        "[role=option]",
        (words) => <SelectionAreaModule label="Size" options={words} />,
    ],
    [
        "DualListboxModule",
        "[role=option]",
        (words) => <DualListboxModule label="Size" options={words} />,
    ],
];

test.each(lists)(
    "%s draws a word that is given twice once, and takes it away with the list",
    (_, choice, draw) => {
        const { host, redraw } = mount(draw(["Small", "Small", "Large"]));
        const count = (): number => host.querySelectorAll(choice).length;

        expect(count()).toBe(2);
        redraw(draw(["Large"]));
        expect(count()).toBe(1);
    },
);

test.each([
    [
        "AutoCompleteModule",
        "S",
        <AutoCompleteModule
            key="auto-complete"
            label="Size"
            options={["Small", "Small", "Slim"]}
        />,
    ],
    [
        "MentionModule",
        "@S",
        <MentionModule
            key="mention"
            label="Size"
            options={["Small", "Small", "Slim"]}
        />,
    ],
    [
        "TagsInput",
        "S",
        <TagsInput
            key="tags"
            label="Size"
            options={["Small", "Small", "Slim"]}
        />,
    ],
])("%s offers a word that is given twice once", async (_, typed, node) => {
    mount(node);
    await userEvent.type(page.getByLabelText("Size").first(), typed);

    await expect.poll(() => page.getByRole("option").elements().length).toBe(2);
});

test("two swatches can have one color, and go away with the list", () => {
    const draw = (swatches: readonly { color: string; label: string }[]) => (
        <ColorPicker label="Color" swatches={swatches}>
            <ColorPickerSwatches />
        </ColorPicker>
    );
    const brand = { color: "#7c3aed", label: "Brand" };
    const link = { color: "#7c3aed", label: "Link" };
    const text = { color: "#111111", label: "Text" };
    const { host, redraw } = mount(draw([brand, link, text]));
    const names = (): (string | null)[] =>
        [...host.querySelectorAll("[data-slot=color-picker-swatch]")].map(
            (swatch) => swatch.getAttribute("aria-label"),
        );

    expect(names()).toEqual(["Brand", "Link", "Text"]);
    redraw(draw([text]));
    expect(names()).toEqual(["Text"]);
});

test("a Select draws an option that is given twice once, and takes it away with the list", async () => {
    const draw = (words: readonly string[]) => (
        <SelectModule label="Size" options={words} />
    );
    const { host, redraw } = mount(draw(["Small", "Small", "Large"]));
    const count = (): number => host.querySelectorAll("[role=option]").length;
    await userEvent.click(page.getByRole("combobox", { name: "Size" }));

    await expect.poll(count).toBe(2);
    redraw(draw(["Large"]));
    expect(count()).toBe(1);
});
