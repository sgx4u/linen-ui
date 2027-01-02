import type { FormEvent, ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { autoCompleteDefinition } from "../../core/auto-complete-definition.js";
import { mount } from "../../../../tests/mount.js";
import { AutoCompleteModule } from "../../../../modules/auto-complete-module/react/auto-complete-module.js";
import {
    AutoCompleteContent,
    AutoCompleteGroup,
    AutoCompleteGroupLabel,
    AutoCompleteInput,
    AutoCompleteItem,
    AutoComplete,
} from "../auto-complete.js";

const cities = [
    { value: "ccu", label: "Kolkata" },
    { value: "bom", label: "Mumbai" },
    { value: "del", label: "Delhi", disabled: true },
    { value: "koc", label: "Kochi", keywords: ["kerala"] },
];

/** The words of the options on the page. */
function offered(): (string | null)[] {
    return page
        .getByRole("option")
        .elements()
        .map((option) => option.textContent);
}

test("typing offers what fits, the arrows and Enter take one, and Escape hides them", async () => {
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    const onSubmit = vi.fn((event: FormEvent) => {
        event.preventDefault();
    });
    const onKeyDown = vi.fn();
    const onClick = vi.fn();
    const { host } = mount(
        <form onSubmit={onSubmit}>
            <AutoCompleteModule
                aria-label="City"
                name="city"
                options={cities}
                onValueChange={onValueChange}
                onSelect={onSelect}
                onKeyDown={onKeyDown}
                onClick={onClick}
            />
        </form>,
    );
    const field = page.getByRole("combobox", { name: "City" });
    const input = field.element() as HTMLInputElement;
    const form = host.querySelector("form") as HTMLFormElement;
    expect(input.getAttribute("autocomplete")).toBe("off");

    await userEvent.click(field);
    await userEvent.type(field, "ko");

    expect(onValueChange).toHaveBeenLastCalledWith("ko");
    expect(offered()).toEqual(["Kolkata", "Kochi"]);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(input.getAttribute("aria-controls")).toBe(
        page.getByRole("listbox", { name: "City" }).element().id,
    );
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
    expect(onClick).toHaveBeenCalled();
    expect(conformanceOf(autoCompleteDefinition).run({ root: host })).toEqual(
        [],
    );

    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    const id = input.getAttribute("aria-activedescendant") as string;
    expect(document.getElementById(id)?.textContent).toBe("Kochi");
    // Home moves the caret, not the option.
    await userEvent.keyboard("{Home}");
    expect(input.selectionStart).toBe(0);
    expect(input.getAttribute("aria-activedescendant")).toBe(id);
    await userEvent.keyboard("{Enter}");

    expect(input.value).toBe("Kochi");
    expect(onSelect).toHaveBeenLastCalledWith(cities[3]);
    expect(onValueChange).toHaveBeenLastCalledWith("Kochi");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalled();
    expect(new FormData(form).get("city")).toBe("Kochi");

    // With the options hidden, Enter sends the form and the arrow shows them.
    await userEvent.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
    await userEvent.keyboard("{ArrowDown}");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => input.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("Kochi");

    // Enter on no option leaves the form to be sent.
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(2);
});

test("a press takes an option but not a disabled one, and text that fits none offers nothing", async () => {
    const onSelect = vi.fn();
    mount(<AutoCompleteModule options={cities} onSelect={onSelect} />);
    const field = page.getByRole("combobox");
    const input = field.element() as HTMLInputElement;

    await userEvent.click(field);
    expect(
        page.getByRole("listbox", { name: "Suggestions" }).all(),
    ).toHaveLength(1);
    (
        page.getByRole("option", { name: "Delhi" }).element() as HTMLElement
    ).click();
    expect(onSelect).not.toHaveBeenCalled();
    expect(input.value).toBe("");
    await userEvent.click(page.getByRole("option", { name: "Mumbai" }));

    expect(input.value).toBe("Mumbai");
    expect(document.activeElement).toBe(input);

    await userEvent.clear(field);
    await userEvent.type(field, "zz");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(input.hasAttribute("aria-controls")).toBe(false);
});

test("the text of the parent stays, and options that are already found are all offered", async () => {
    const onValueChange = vi.fn();
    mount(
        <AutoCompleteModule
            aria-label="City"
            value="zz"
            filtered
            options={cities}
            onValueChange={onValueChange}
        />,
    );
    const field = page.getByRole("combobox", { name: "City" });

    await userEvent.type(field, "a");

    expect(onValueChange).toHaveBeenLastCalledWith("zza");
    expect((field.element() as HTMLInputElement).value).toBe("zz");
    expect(offered()).toHaveLength(4);
});

test("Parts composed by hand search the items and take one", async () => {
    const onSelect = vi.fn();
    mount(
        <AutoComplete className="extra" data-kind="city" onSelect={onSelect}>
            <AutoCompleteInput aria-label="City" />
            <AutoCompleteContent aria-label="Cities">
                <AutoCompleteGroup>
                    <AutoCompleteGroupLabel>India</AutoCompleteGroupLabel>
                    <AutoCompleteItem value="kol" className="item-extra">
                        <strong>Kolkata</strong>
                    </AutoCompleteItem>
                </AutoCompleteGroup>
                <AutoCompleteItem value="osl">Oslo</AutoCompleteItem>
            </AutoCompleteContent>
        </AutoComplete>,
    );
    const field = page.getByRole("combobox", { name: "City" });
    expect(document.querySelector(".extra")?.getAttribute("data-kind")).toBe("city");

    await userEvent.type(field, "kol");
    expect(page.getByRole("option").all()).toHaveLength(1);
    expect(document.querySelector(".item-extra")).not.toBeNull();
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect.element(field).toHaveValue("Kolkata");
    expect(onSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: "kol", label: "Kolkata" }),
    );
});

test.each<[string, ReactElement]>([
    ["AutoCompleteInput", <AutoCompleteInput key="a" />],
    ["AutoCompleteContent", <AutoCompleteContent key="b" />],
    ["AutoCompleteGroup", <AutoCompleteGroup key="c" />],
    ["AutoCompleteItem", <AutoCompleteItem key="d" value="osl" />],
])("%s throws outside an AutoComplete", (part, element) => {
    expect(() => mount(element)).toThrow(
        `${part} must be inside an AutoComplete.`,
    );
});

test("preventDefault in your onKeyDown keeps the options closed", async () => {
    mount(
        <AutoComplete>
            <AutoCompleteInput
                aria-label="Town"
                onKeyDown={(event) => {
                    event.preventDefault();
                }}
            />
            <AutoCompleteContent>
                <AutoCompleteItem value="osl">Oslo</AutoCompleteItem>
            </AutoCompleteContent>
        </AutoComplete>,
    );
    (page.getByRole("combobox").element() as HTMLElement).focus();

    await userEvent.keyboard("{ArrowDown}");
    expect(page.getByRole("listbox").all()).toHaveLength(0);
});

test("a field that is only read offers nothing", async () => {
    mount(<AutoCompleteModule label="City" options={cities} readOnly />);
    const field = page.getByRole("combobox", { name: "City" });

    await userEvent.click(field);
    await userEvent.keyboard("{ArrowDown}");

    expect(offered()).toEqual([]);
    expect(field.element().getAttribute("aria-expanded")).toBe("false");
    expect((field.element() as HTMLInputElement).readOnly).toBe(true);
});

test("your onClick can keep the options closed, and a disabled field offers nothing", async () => {
    mount(
        <>
            <AutoCompleteModule
                label="City"
                options={cities}
                onClick={(event) => {
                    event.preventDefault();
                }}
            />
            <AutoCompleteModule label="Town" options={cities} disabled />
        </>,
    );

    await userEvent.click(page.getByRole("combobox", { name: "City" }));
    expect(offered()).toEqual([]);
    await userEvent.click(page.getByRole("combobox", { name: "Town" }), {
        force: true,
    });
    expect(offered()).toEqual([]);
});

test("the arrows pass over a disabled option and go round, and typing puts them on none", async () => {
    mount(<AutoCompleteModule label="City" options={cities} />);
    const field = page.getByRole("combobox", { name: "City" });
    /** The words of the option the keys are on. */
    const active = (): string | undefined =>
        page
            .getByRole("option", { selected: true })
            .elements()
            .map((option) => option.textContent)
            .join();

    await userEvent.click(field);
    expect(active()).toBe("");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(active()).toBe("Mumbai");
    await userEvent.keyboard("{ArrowDown}");
    expect(active()).toBe("Kochi");
    await userEvent.keyboard("{ArrowDown}");
    expect(active()).toBe("Kolkata");
    await userEvent.keyboard("{ArrowUp}");
    expect(active()).toBe("Kochi");

    await userEvent.keyboard("k");
    expect(offered()).toEqual(["Kolkata", "Kochi"]);
    expect(active()).toBe("");
});

test("the option under the pointer is the active one, but not a disabled one", async () => {
    mount(<AutoCompleteModule label="City" options={cities} />);
    const field = page.getByRole("combobox", { name: "City" });
    await userEvent.click(field);
    const mumbai = page.getByRole("option", { name: "Mumbai" });

    await userEvent.hover(mumbai);
    expect(mumbai.element().hasAttribute("data-active")).toBe(true);
    expect(field.element().getAttribute("aria-activedescendant")).toBe(
        mumbai.element().id,
    );
    await userEvent.hover(page.getByRole("option", { name: "Delhi" }), {
        force: true,
    });
    expect(mumbai.element().hasAttribute("data-active")).toBe(true);
});

test("a press outside hides the options and keeps the text", async () => {
    mount(
        <>
            <AutoCompleteModule
                label="City"
                options={cities}
                defaultValue="Ko"
            />
            <button type="button" style={{ marginTop: 400 }}>
                Away
            </button>
        </>,
    );
    const field = page.getByRole("combobox", { name: "City" });

    await userEvent.click(field);
    expect(offered()).toEqual(["Kolkata", "Kochi"]);
    await userEvent.click(page.getByRole("button", { name: "Away" }));

    await expect.poll(offered).toEqual([]);
    await expect.element(field).toHaveAttribute("aria-expanded", "false");
    await expect.element(field).toHaveValue("Ko");
});

test("an open list takes no choice once a fieldset around it is disabled", async () => {
    const onValueChange = vi.fn();
    const onSelect = vi.fn();
    const drawn = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <AutoCompleteModule
                aria-label="City"
                options={cities}
                onValueChange={onValueChange}
                onSelect={onSelect}
            />
        </fieldset>
    );
    const { redraw } = mount(drawn(false));
    await userEvent.type(page.getByRole("combobox", { name: "City" }), "ko");
    redraw(drawn(true));
    await userEvent.click(page.getByRole("option", { name: "Kochi" }));

    expect(onSelect).not.toHaveBeenCalled();
    expect(onValueChange).toHaveBeenLastCalledWith("ko");
});

test("Enter does not take an option that is disabled while the keys are on it", async () => {
    const onSelect = vi.fn();
    const drawn = (disabled: boolean) => (
        <AutoCompleteModule
            aria-label="City"
            options={[{ value: "ccu", label: "Kolkata", disabled }]}
            onSelect={onSelect}
        />
    );
    const { redraw } = mount(drawn(false));
    const field = page.getByRole("combobox", { name: "City" });
    await userEvent.click(field);
    await userEvent.keyboard("{ArrowDown}");
    redraw(drawn(true));
    await userEvent.keyboard("{Enter}");

    expect(onSelect).not.toHaveBeenCalled();
    await expect.element(field).toHaveValue("");
});

test("a group is named by its words, and is gone when none of its options fit", async () => {
    mount(
        <AutoComplete>
            <AutoCompleteInput aria-label="City" />
            <h2 id="places">Places</h2>
            <AutoCompleteContent aria-labelledby="places">
                <AutoCompleteGroup>
                    <AutoCompleteGroupLabel>India</AutoCompleteGroupLabel>
                    <AutoCompleteItem value="kol">Kolkata</AutoCompleteItem>
                </AutoCompleteGroup>
                <AutoCompleteGroup aria-label="Norway">
                    <AutoCompleteItem value="osl">Oslo</AutoCompleteItem>
                </AutoCompleteGroup>
            </AutoCompleteContent>
        </AutoComplete>,
    );
    const field = page.getByRole("combobox", { name: "City" });

    await userEvent.click(field);
    expect(page.getByRole("listbox", { name: "Places" }).all()).toHaveLength(1);
    expect(page.getByRole("group", { name: "India" }).all()).toHaveLength(1);
    expect(page.getByRole("group", { name: "Norway" }).all()).toHaveLength(1);

    await userEvent.type(field, "osl");
    expect(page.getByRole("group", { name: "India" }).all()).toHaveLength(0);
    expect(page.getByRole("group", { name: "Norway" }).all()).toHaveLength(1);
    expect(page.getByText("India").all()).toHaveLength(0);
});

test("the option that is in the field has a check mark, and the active one is the selected one", async () => {
    mount(
        <AutoCompleteModule
            aria-label="City"
            options={cities}
            defaultValue="Kochi"
        />,
    );
    await userEvent.click(page.getByRole("combobox"));
    const marks = (): (string | null)[] =>
        page
            .getByRole("option")
            .elements()
            .filter((option) => option.querySelector("svg") !== null)
            .map((option) => option.textContent);
    await expect.poll(marks).toEqual(["Kochi"]);
    expect(document.querySelector("[aria-selected=true]")).toBeNull();
});
