import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteGroup,
    AutoCompleteInput,
    AutoCompleteItem,
} from "../../../auto-complete/react/auto-complete.js";
import { OptionList } from "../option-list.js";

test("each group of options but the first has space above it", () => {
    draw(
        renderToStaticMarkup(
            <OptionList
                id="food"
                label="Food"
                options={[
                    { value: "apple", label: "Apple", group: "Fruits" },
                    { value: "carrot", label: "Carrot", group: "Vegetables" },
                    { value: "rice", label: "Rice", group: "Grains" },
                ]}
                active={-1}
                onActiveChange={() => undefined}
                onChoose={() => undefined}
            />,
        ),
    );
    const list = host.querySelector("[role=listbox]")!;
    const boxes = [...list.querySelectorAll("[role=group]")].map((group) =>
        group.getBoundingClientRect(),
    );

    expect(boxes).toHaveLength(3);
    // The padding of the list, and nothing more.
    expect(boxes[0]!.top - list.getBoundingClientRect().top).toBe(4);
    expect(boxes[1]!.top - boxes[0]!.bottom).toBe(8);
    expect(boxes[2]!.top - boxes[1]!.bottom).toBe(8);
    // The space of the name of a group is that of a menu.
    const words = getComputedStyle(
        list.querySelector("[role=group] > :first-child")!,
    );
    expect(words.paddingBottom).toBe("4px");
});

test("a class of the caller wins over the space of a group", async () => {
    mount(
        <AutoComplete>
            <AutoCompleteInput aria-label="Food" />
            <AutoCompleteContent aria-label="Food">
                <AutoCompleteGroup
                    aria-label="Fruits"
                    className="not-first:mt-6"
                >
                    <AutoCompleteItem value="apple">Apple</AutoCompleteItem>
                </AutoCompleteGroup>
            </AutoCompleteContent>
        </AutoComplete>,
    );
    await userEvent.click(page.getByRole("combobox"));
    await userEvent.keyboard("{ArrowDown}");
    const group = document.querySelector("[aria-label=Fruits][role=group]")!;

    expect([...group.classList]).toEqual(["not-first:mt-6"]);
});
