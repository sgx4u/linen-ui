import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { selectDefinition } from "../../core/select-definition.js";
import { mount } from "../../../../tests/mount.js";
import { MultiSelectModule } from "../../../../modules/select-module/react/multi-select-module.js";
import { SelectModule } from "../../../../modules/select-module/react/select-module.js";
import {
    SelectContent,
    SelectEmpty,
    SelectGroup,
    SelectGroupLabel,
    SelectItem,
    Select,
    SelectTrigger,
    SelectValue,
} from "../select.js";
import { OptionList } from "../option-list.js";

const countries = [
    { value: "in", label: "India" },
    {
        value: "fr",
        label: "France",
        disabled: true,
        group: "Europe",
        description: "Paris",
    },
    { value: "it", label: "Italy", group: "Europe" },
    { value: "jp", label: "Japan", icon: <span>*</span>, hint: "J" },
];

/** The option the keys of the button are on. */
function activeText(button: Element): string | null | undefined {
    const id = button.getAttribute("aria-activedescendant");

    return id === null ? null : document.getElementById(id)?.textContent;
}

test("the keys open the list, move past a disabled option, choose and close, and focus stays on the button", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <SelectModule
                aria-label="Country"
                name="country"
                options={countries}
                onValueChange={onValueChange}
            />
            <button type="button">Next field</button>
        </form>,
    );
    const button = page.getByRole("combobox", { name: "Country" }).element();
    const form = host.querySelector("form") as HTMLFormElement;

    expect(button.textContent).toBe("Choose");
    expect(new FormData(form).has("country")).toBe(false);

    (button as HTMLElement).focus();
    // Home moves nothing while the list is closed.
    await userEvent.keyboard("{Home}");
    expect(button.getAttribute("aria-expanded")).toBe("false");

    await userEvent.keyboard("{ArrowDown}");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(activeText(button)).toBe("India");
    expect(conformanceOf(selectDefinition).run({ root: host })).toEqual([]);
    const list = page.getByRole("listbox", { name: "Country" }).element();
    expect(button.getAttribute("aria-controls")).toBe(list.id);
    expect(list.hasAttribute("aria-multiselectable")).toBe(false);
    expect(
        page.getByRole("group", { name: "Europe" }).element().textContent,
    ).toContain("Paris");

    await userEvent.keyboard("{ArrowDown}");
    expect(activeText(button)).toBe("Italy");
    await userEvent.keyboard("{End}");
    expect(activeText(button)).toBe("*JapanJ");
    await userEvent.keyboard("{Home}{ArrowUp}{ArrowUp}");
    expect(activeText(button)).toBe("Italy");
    await userEvent.keyboard("{Enter}");

    expect(onValueChange).toHaveBeenLastCalledWith("it");
    expect(button.textContent).toBe("Italy");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
    expect(new FormData(form).getAll("country")).toEqual(["it"]);

    // The list opens on the chosen option, and Escape closes it.
    await userEvent.keyboard("{ArrowUp}");
    expect(activeText(button)).toBe("Italy");
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);

    await userEvent.keyboard(" ");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("{ArrowDown} ");
    expect(onValueChange).toHaveBeenLastCalledWith("jp");
    expect(button.getAttribute("aria-expanded")).toBe("false");

    await userEvent.keyboard("{Enter}");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    await userEvent.tab();
    await expect.poll(() => button.getAttribute("aria-expanded")).toBe("false");
});

test("typed letters go to the option they name, and pass over a disabled one", async () => {
    const onValueChange = vi.fn();
    mount(
        <SelectModule
            aria-label="Country"
            options={countries}
            onValueChange={onValueChange}
        />,
    );
    const button = page.getByRole("combobox", { name: "Country" }).element();
    (button as HTMLElement).focus();

    await userEvent.keyboard("f");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    // Letters typed one after the other are one word, until a pause.
    await new Promise((resolve) => setTimeout(resolve, 600));
    await userEvent.keyboard("j");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(activeText(button)).toContain("Japan");
    expect(onValueChange).not.toHaveBeenCalled();
});

test("the pointer opens and closes the list, and a press on an option chooses it unless it is disabled", async () => {
    const onValueChange = vi.fn();
    mount(
        <>
            <SelectModule
                aria-label="Country"
                defaultValue="jp"
                options={countries}
                onValueChange={onValueChange}
            />
            <p>Outside</p>
        </>,
    );
    const button = page.getByRole("combobox", { name: "Country" });

    await userEvent.click(button);
    expect(activeText(button.element())).toBe("*JapanJ");
    await userEvent.click(button);
    expect(button.element().getAttribute("aria-expanded")).toBe("false");

    await userEvent.click(button);
    const france = page.getByRole("option", { name: /France/ }).element();
    await userEvent.hover(page.getByRole("option", { name: "Italy" }));
    await userEvent.hover(page.getByText("Italy", { exact: true }));
    page.getByRole("option", { name: "Italy" })
        .element()
        .dispatchEvent(new PointerEvent("pointermove", { bubbles: true }));
    expect(activeText(button.element())).toBe("Italy");
    // A screen reader may press what the style keeps the pointer from.
    (france as HTMLElement).dispatchEvent(
        new PointerEvent("pointermove", { bubbles: true }),
    );
    (france as HTMLElement).click();
    expect(activeText(button.element())).toBe("Italy");
    expect(onValueChange).not.toHaveBeenCalled();

    await userEvent.click(page.getByRole("option", { name: "India" }));
    expect(onValueChange).toHaveBeenLastCalledWith("in");
    expect(document.activeElement).toBe(button.element());

    await userEvent.click(button);
    await userEvent.click(page.getByText("Outside"));
    await expect
        .poll(() => button.element().getAttribute("aria-expanded"))
        .toBe("false");
});

test("the value of the parent is shown, and a disabled Select sends nothing", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <SelectModule
                aria-label="Country"
                value="jp"
                options={countries}
                onValueChange={onValueChange}
            />
            <SelectModule
                aria-label="Home"
                name="home"
                disabled
                state="danger"
                defaultValue="in"
                aria-describedby="why"
                options={countries}
            />
        </form>,
    );
    const button = page.getByRole("combobox", { name: "Country" });

    await userEvent.click(button);
    await userEvent.click(page.getByRole("option", { name: "Italy" }));

    expect(onValueChange).toHaveBeenLastCalledWith("it");
    expect(button.element().textContent).toBe("*JapanJ".slice(1, 6));
    const home = page.getByRole("combobox", { name: "Home" }).element();
    expect(home.matches(":disabled")).toBe(true);
    expect(home.getAttribute("aria-invalid")).toBe("true");
    expect(home.getAttribute("aria-describedby")).toBe("why");
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).has("home"),
    ).toBe(false);
});

test("a Select with nothing to choose opens an empty list on no option", async () => {
    const onValueChange = vi.fn();
    mount(
        <SelectModule
            placeholder="None yet"
            options={[]}
            onValueChange={onValueChange}
        />,
    );
    const button = page.getByRole("combobox");

    await userEvent.click(button);
    await userEvent.keyboard("{Enter}");

    // Without an option it is no listbox, which has to hold one.
    expect(page.getByRole("listbox").all()).toHaveLength(0);
    expect(button.element().getAttribute("aria-expanded")).toBe("true");
    expect(button.element().hasAttribute("aria-activedescendant")).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
});

test("a MultiSelect keeps its list open, adds and takes away, and sends one value for each", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <MultiSelectModule
                aria-label="Countries"
                name="countries"
                defaultValue={["in"]}
                options={countries}
                onValueChange={onValueChange}
            />
        </form>,
    );
    const button = page.getByRole("combobox", { name: "Countries" });
    const form = host.querySelector("form") as HTMLFormElement;

    await userEvent.click(button);
    const list = page.getByRole("listbox", { name: "Countries" }).element();
    expect(list.getAttribute("aria-multiselectable")).toBe("true");
    await userEvent.click(page.getByRole("option", { name: "Italy" }));

    expect(onValueChange).toHaveBeenLastCalledWith(["in", "it"]);
    expect(button.element().textContent).toBe("India, Italy");
    expect(button.element().getAttribute("aria-expanded")).toBe("true");
    expect(new FormData(form).getAll("countries")).toEqual(["in", "it"]);
    const india = page.getByRole("option", { name: "India" });
    expect(india.element().getAttribute("aria-selected")).toBe("true");

    await userEvent.click(india);

    expect(onValueChange).toHaveBeenLastCalledWith(["it"]);
    expect(india.element().getAttribute("aria-selected")).toBe("false");
});

test("a MultiSelect of the parent shows its values, and one with none shows the placeholder", async () => {
    const onValueChange = vi.fn();
    mount(
        <>
            <MultiSelectModule
                aria-label="Fixed"
                value={["jp"]}
                options={countries}
                onValueChange={onValueChange}
            />
            <MultiSelectModule aria-label="Empty" options={countries} />
        </>,
    );
    const fixed = page.getByRole("combobox", { name: "Fixed" });

    await userEvent.click(fixed);
    await userEvent.click(page.getByRole("option", { name: "India" }));

    expect(onValueChange).toHaveBeenLastCalledWith(["jp", "in"]);
    expect(fixed.element().textContent).toBe("Japan");
    expect(
        page.getByRole("combobox", { name: "Empty" }).element().textContent,
    ).toBe("Choose");
});

test("Parts composed by hand choose with the keyboard and typed letters", async () => {
    const onValueChange = vi.fn();
    mount(
        <Select name="country" onValueChange={onValueChange}>
            <SelectTrigger aria-label="Country" className="extra" data-kind="t">
                <SelectValue className="value-extra" />
            </SelectTrigger>
            <SelectContent aria-label="Countries" className="content-extra">
                <SelectEmpty>None</SelectEmpty>
                <SelectGroup>
                    <SelectGroupLabel>Asia</SelectGroupLabel>
                    <SelectItem value="in">India</SelectItem>
                    <SelectItem value="jp" className="item-extra">
                        <strong>Japan</strong>
                    </SelectItem>
                </SelectGroup>
                <SelectItem value="pe" textValue="Peru">
                    PE
                </SelectItem>
            </SelectContent>
        </Select>,
    );
    const trigger = page.getByRole("combobox", { name: "Country" });
    const element = trigger.element() as HTMLElement;
    expect(element.classList.contains("extra")).toBe(true);
    expect(element.getAttribute("data-kind")).toBe("t");

    element.focus();
    await userEvent.keyboard("j");
    await expect
        .element(page.getByRole("listbox", { name: "Countries" }))
        .toBeVisible();
    await expect
        .element(page.getByRole("group", { name: "Asia" }))
        .toBeVisible();
    expect(document.querySelector(".content-extra .item-extra")).not.toBeNull();
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("jp");
    await expect.element(trigger).toHaveTextContent("Japan");

    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("pe");
    await expect.element(trigger).toHaveTextContent("Peru");
});

test("a Part throws outside a Select", () => {
    expect(() => mount(<SelectItem value="a">A</SelectItem>)).toThrow("SelectItem must be inside a Select.");
});

test("your handlers can stop ours, and words are read from mixed children", async () => {
    mount(
        <Select>
            <SelectTrigger
                aria-label="Size"
                onClick={(event) => {
                    event.preventDefault();
                }}
                onKeyDown={(event) => {
                    if (event.key === "ArrowUp") event.preventDefault();
                }}
            />
            <SelectContent>
                <SelectGroup aria-label="Sizes">
                    <SelectItem value="4">Size {4}</SelectItem>
                </SelectGroup>
                <SelectGroup>
                    <SelectItem value="5">Size 5</SelectItem>
                </SelectGroup>
            </SelectContent>
        </Select>,
    );
    const trigger = page.getByRole("combobox", { name: "Size" });

    await userEvent.click(trigger);
    await userEvent.keyboard("{ArrowUp}");
    expect(page.getByRole("listbox").all()).toHaveLength(0);

    await userEvent.keyboard("{ArrowDown}{Enter}");
    await expect.element(trigger).toHaveTextContent("Size 4");
});

test("OptionList draws options in their groups", async () => {
    const onChoose = vi.fn();
    mount(
        <OptionList
            id="list"
            label="Places"
            options={[
                { value: "in", label: "India", group: "Asia" },
                { value: "pe", label: "Peru", description: "South" },
            ]}
            active={-1}
            onActiveChange={() => undefined}
            onChoose={onChoose}
        />,
    );

    await expect
        .element(page.getByRole("group", { name: "Asia" }))
        .toBeVisible();
    await userEvent.click(page.getByRole("option", { name: /Peru/ }));
    expect(onChoose).toHaveBeenCalledWith(
        expect.objectContaining({ value: "pe" }),
    );
});

test("a long list opens with the chosen option in the middle", async () => {
    const years = Array.from({ length: 100 }, (_, index) =>
        String(1950 + index),
    );
    mount(
        <Select defaultValue="2026">
            <SelectTrigger aria-label="Year" />
            <SelectContent>
                <div>
                    {years.map((year) => (
                        <SelectItem key={year} value={year}>
                            {year}
                        </SelectItem>
                    ))}
                </div>
            </SelectContent>
        </Select>,
    );
    const style = document.createElement("style");
    style.textContent = "[role=listbox] { height: 100px; overflow: auto; }";
    document.head.append(style);

    await userEvent.click(page.getByRole("combobox", { name: "Year" }));
    const list = page.getByRole("listbox").element().getBoundingClientRect();
    const option = page
        .getByRole("option", { name: "2026" })
        .element()
        .getBoundingClientRect();
    style.remove();

    expect(
        Math.abs(option.top + option.bottom - list.top - list.bottom) / 2,
    ).toBeLessThanOrEqual(1);
});

test("hideArrow leaves the arrow out", () => {
    const { host } = mount(
        <>
            <Select>
                <SelectTrigger aria-label="With" />
            </Select>
            <Select>
                <SelectTrigger aria-label="Without" hideArrow />
            </Select>
        </>,
    );
    const arrows = [...host.querySelectorAll("[data-slot=select-arrow]")];

    expect(
        arrows.map((arrow) =>
            arrow.closest("button")?.getAttribute("aria-label"),
        ),
    ).toEqual(["With"]);
});

test("a press gives the button focus where the browser does not, as in Safari", () => {
    mount(
        <Select>
            <SelectTrigger aria-label="Country" />
        </Select>,
    );
    const button = page.getByRole("combobox").element() as HTMLElement;

    // A click from a script moves no focus either.
    act(() => button.click());
    expect(document.activeElement).toBe(button);
});

test("Enter leaves a chosen option that is disabled as it is", async () => {
    const onValueChange = vi.fn();
    mount(
        <SelectModule
            aria-label="Country"
            options={countries}
            value="fr"
            onValueChange={onValueChange}
        />,
    );
    const button = page.getByRole("combobox", { name: "Country" }).element();
    (button as HTMLElement).focus();

    await userEvent.keyboard("{ArrowDown}");
    expect(activeText(button)).toContain("France");
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-expanded")).toBe("true");
});

test("an open list closes once the field is disabled, and stays closed after that", async () => {
    const onValueChange = vi.fn();
    const drawn = (disabled: boolean) => (
        <MultiSelectModule
            aria-label="Country"
            options={countries}
            disabled={disabled}
            onValueChange={onValueChange}
        />
    );
    const { redraw } = mount(drawn(false));
    const button = page.getByRole("combobox", { name: "Country" });
    await userEvent.click(button);
    await userEvent.click(page.getByRole("option", { name: /India/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["in"]);

    redraw(drawn(true));
    await expect.element(button).toHaveAttribute("aria-expanded", "false");
    await expect
        .poll(() => document.querySelector("[role=listbox]"))
        .toBeNull();
    redraw(drawn(false));
    await expect.element(button).toHaveAttribute("aria-expanded", "false");
    expect(onValueChange).toHaveBeenCalledOnce();
});

test("an open list takes no choice once a fieldset around it is disabled", async () => {
    const onValueChange = vi.fn();
    const drawn = (disabled: boolean) => (
        <fieldset disabled={disabled}>
            <MultiSelectModule
                aria-label="Country"
                options={countries}
                onValueChange={onValueChange}
            />
        </fieldset>
    );
    const { redraw } = mount(drawn(false));
    await userEvent.click(page.getByRole("combobox", { name: "Country" }));
    redraw(drawn(true));
    await userEvent.click(page.getByRole("option", { name: /India/ }));

    expect(onValueChange).not.toHaveBeenCalled();
});

test("the list of a trigger with no label is named by the placeholder, or by your aria-labelledby", async () => {
    /** Draws a Select whose list has these Props. */
    const drawn = (content: { readonly "aria-labelledby"?: string }) => (
        <>
            <h2 id="places">Places</h2>
            <Select>
                <SelectTrigger />
                <SelectContent {...content}>
                    <SelectItem value="in">India</SelectItem>
                </SelectContent>
            </Select>
        </>
    );
    const { host, redraw } = mount(drawn({}));
    await act(() =>
        userEvent.click(host.querySelector("[role=combobox]") as HTMLElement),
    );
    /** Gives the list of options. */
    const list = (): HTMLElement =>
        document.querySelector("[role=listbox]") as HTMLElement;

    expect(list().getAttribute("aria-label")).toBe("Choose");
    redraw(drawn({ "aria-labelledby": "places" }));
    expect(list().getAttribute("aria-labelledby")).toBe("places");
    expect(list().hasAttribute("aria-label")).toBe(false);
});

test("the keys stay on their option when others come before it, and leave one that goes away", async () => {
    const draw = (...names: string[]) => (
        <SelectModule aria-label="City" options={names} />
    );
    const { redraw } = mount(draw("Delhi", "Kolkata", "Mumbai"));
    const button = page.getByRole("combobox", { name: "City" });
    await userEvent.click(button);
    await userEvent.keyboard("{ArrowDown}");
    expect(activeText(button.element())).toBe("Kolkata");

    redraw(draw("Agra", "Delhi", "Kolkata", "Mumbai"));
    expect(activeText(button.element())).toBe("Kolkata");
    redraw(draw("Agra", "Delhi", "Mumbai"));
    expect(activeText(button.element())).toBeNull();
});
