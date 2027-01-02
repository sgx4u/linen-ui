import { expect, onTestFinished, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { act } from "react";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { SelectModule } from "../../../../modules/select-module/react/select-module.js";
import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteInput,
    AutoCompleteItem,
} from "../../../auto-complete/react/auto-complete.js";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectGroupLabel,
    SelectItem,
    SelectTrigger,
} from "../select.js";

const many = Array.from({ length: 2000 }, (_, index) => ({
    value: `v${String(index)}`,
    label: `Option ${String(index)}`,
}));

/** Gives the page the CSS of the classes that are drawn by now. */
function style(): void {
    const { innerHTML } = document.body;
    act(() => {
        draw(innerHTML);
        host.replaceChildren();
    });
}

const list = (): HTMLElement =>
    page.getByRole("listbox").element() as HTMLElement;
const drawn = (): HTMLElement[] => [
    ...list().querySelectorAll<HTMLElement>("[role=option]"),
];
/** The words of the option in the middle of the list. */
const middle = (): string | undefined => {
    const { top, height } = list().getBoundingClientRect();

    return drawn().find(
        (option) =>
            option.getBoundingClientRect().bottom >= top + height / 2 - 1,
    )?.textContent;
};

test("a list of thousands draws the options in view, and keeps the height of all", async () => {
    mount(<SelectModule label="Many" options={many} defaultValue="v1000" />);
    await userEvent.click(page.getByRole("combobox"));
    style();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(page.getByRole("combobox"));

    await expect.poll(middle).toMatch(/Option (999|1000|1001)/);
    expect(drawn().length).toBeLessThan(80);
    expect(list().scrollHeight).toBeGreaterThan(2000 * 32 - 100);
    const option = page.getByRole("option", {
        name: "Option 1000",
        exact: true,
    });
    expect(option.element().getAttribute("aria-setsize")).toBe("2000");
    expect(option.element().getAttribute("aria-posinset")).toBe("1001");

    list().scrollTop = 0;
    await expect.poll(() => drawn()[0]?.textContent).toBe("Option 0");

    await userEvent.keyboard("{End}");
    await expect
        .poll(() => list().querySelector("[data-active]")?.textContent)
        .toBe("Option 1999");
    await expect
        .poll(
            () =>
                drawn().filter((one) => /19\d\d/.test(one.textContent)).length,
        )
        .toBeGreaterThan(8);
    await userEvent.keyboard("{Enter}");
    expect(page.getByRole("combobox").element().textContent).toBe("Option 1999");
});

test("the groups of a long list keep their names, and the words of a search are found", async () => {
    mount(
        <Select>
            <SelectTrigger aria-label="Many" />
            <SelectContent>
                {[0, 1, 2].map((part) => (
                    <SelectGroup key={part}>
                        <SelectGroupLabel>Part {part}</SelectGroupLabel>
                        {many
                            .slice(part * 60, part * 60 + 60)
                            .map(({ value, label }) => (
                                <SelectItem key={value} value={value}>
                                    {label}
                                </SelectItem>
                            ))}
                    </SelectGroup>
                ))}
                <SelectItem value="last">The last one</SelectItem>
                words
            </SelectContent>
        </Select>,
    );
    await userEvent.click(page.getByRole("combobox"));

    expect(page.getByRole("group").elements()).toHaveLength(3);
    expect(drawn().length).toBeLessThan(80);

    await userEvent.keyboard("the");
    expect(list().querySelector("[data-active]")?.textContent).toBe("The last one");
});

test("the name of a group stays at the top while its options scroll, and the keys show an option under it", async () => {
    mount(
        <Select>
            <SelectTrigger aria-label="Few" />
            <SelectContent>
                <SelectGroup>
                    <SelectGroupLabel>Numbers</SelectGroupLabel>
                    {many.slice(0, 40).map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                            {label}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>,
    );
    await userEvent.click(page.getByRole("combobox"));
    style();
    await userEvent.keyboard("{End}");
    const name = page.getByText("Numbers").element();
    const top = (): number =>
        name.getBoundingClientRect().top - list().getBoundingClientRect().top;
    await expect.poll(() => list().scrollTop).toBeGreaterThan(300);
    // Once it has come in.
    await expect.poll(() => Math.abs(top())).toBeLessThan(1);

    for (let press = 0; press < 15; press += 1) {
        await userEvent.keyboard("{ArrowUp}");
    }
    const active = list().querySelector("[data-active]") as HTMLElement;
    expect(active.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        name.getBoundingClientRect().bottom - 1,
    );
});

test("a long list in one group draws the options in view, and a small scroll changes none", async () => {
    mount(
        <Select>
            <SelectTrigger aria-label="Many" />
            <SelectContent>
                <SelectGroup>
                    {many.map(({ value, label }) => (
                        <SelectItem key={value} value={value}>
                            {label}
                        </SelectItem>
                    ))}
                </SelectGroup>
            </SelectContent>
        </Select>,
    );
    await userEvent.click(page.getByRole("combobox"));
    style();
    expect(drawn().length).toBeLessThan(80);

    list().scrollTop = 5000;
    await expect.poll(middle).toMatch(/Option 1[56]\d$/);
    const before = drawn();
    list().scrollTop = 5001;
    await new Promise((resolve) => {
        setTimeout(resolve, 100);
    });
    expect(drawn()).toEqual(before);
});

test("a long list that a search leaves long has only the options that fit", async () => {
    mount(
        <AutoComplete>
            <AutoCompleteInput aria-label="Many" />
            <AutoCompleteContent>
                {many.map(({ value, label }) => (
                    <AutoCompleteItem key={value} value={value}>
                        {label}
                    </AutoCompleteItem>
                ))}
            </AutoCompleteContent>
        </AutoComplete>,
    );
    await userEvent.type(page.getByRole("combobox"), "Option 7");
    await expect
        .poll(() => drawn()[0]?.getAttribute("aria-setsize"))
        .toMatch(/^\d{3}$/);
    expect(drawn().length).toBeLessThan(80);
    expect(drawn()[0]?.textContent).toBe("Option 7");
    expect(drawn()[1]?.textContent).toBe("Option 17");
});

test("the pointer marks an option that is half out of view without scrolling the list, and the keys still scroll", async () => {
    mount(<SelectModule label="Some" options={many.slice(0, 40)} />);
    await userEvent.click(page.getByRole("combobox"));
    style();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(page.getByRole("combobox"));
    // Once the layer has its full size.
    await expect
        .poll(() => list().getBoundingClientRect().height)
        .toBe(list().offsetHeight);
    list().scrollTop = 16;
    const { bottom } = list().getBoundingClientRect();
    const half = drawn().find(
        (option) => option.getBoundingClientRect().bottom > bottom + 1,
    ) as HTMLElement;
    expect(half.getBoundingClientRect().top).toBeLessThan(bottom - 4);

    // `hover` would scroll the list by itself.
    act(() => {
        half.dispatchEvent(new PointerEvent("pointermove", { bubbles: true }));
    });
    await expect.poll(() => half.dataset["active"]).toBe("true");
    expect(list().scrollTop).toBe(16);

    await userEvent.keyboard("{ArrowDown}{ArrowUp}");
    await expect.poll(() => half.dataset["active"]).toBe("true");
    expect(list().scrollTop).toBeGreaterThan(16);
    expect(half.getBoundingClientRect().bottom).toBeLessThanOrEqual(bottom + 1);
});

test("on a phone the list scrolls and draws its options, not the layer around it", async () => {
    const { innerWidth, innerHeight } = window;
    onTestFinished(() => page.viewport(innerWidth, innerHeight));
    await page.viewport(400, 800);
    const options = Array.from({ length: 249 }, (_, at) => `Option ${at + 1}`);
    mount(
        <SelectModule
            label="One"
            options={options}
            defaultValue="Option 120"
        />,
    );
    await userEvent.click(page.getByRole("combobox", { name: "One" }));
    await stylePage({ phone: true });
    const list = document.querySelector("[role=listbox]") as HTMLElement;
    const layer = list.closest("[popover]") as HTMLElement;
    /** Whether an option can be seen in the layer. */
    const isSeen = (name: string): boolean => {
        const box = [...list.querySelectorAll("[role=option]")]
            .find((option) => option.textContent === name)
            ?.getBoundingClientRect();
        const view = layer.getBoundingClientRect();

        return (
            box !== undefined &&
            box.top >= view.top &&
            box.bottom <= view.bottom
        );
    };
    // The styles come after the layer has opened, and fade in.
    await expect.poll(() => layer.scrollHeight - layer.clientHeight).toBe(0);
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);

    list.scrollTop = list.scrollHeight;
    await expect.poll(() => isSeen("Option 249")).toBe(true);
});

test.each(["auto", "none"])(
    "a long list with tall options opens with the chosen one in the middle, with a scroll anchoring of %s",
    async (anchoring) => {
        const tall = many.map((option) => ({
            ...option,
            description: "More words",
        }));
        mount(
            <SelectModule label="Many" options={tall} defaultValue="v1000" />,
        );
        // Not every browser keeps what is in view when the space above it grows.
        const sheet = document.createElement("style");
        sheet.textContent = `[role=listbox] { overflow-anchor: ${anchoring}; }`;
        document.head.append(sheet);
        onTestFinished(() => {
            sheet.remove();
        });
        await userEvent.click(page.getByRole("combobox"));
        await stylePage();
        await userEvent.keyboard("{Escape}");
        await expect
            .poll(() => document.querySelector("[role=listbox]"))
            .toBeNull();
        await userEvent.click(page.getByRole("combobox"));

        // The height of the real options is known by then.
        await expect.poll(() => list().scrollHeight).toBeGreaterThan(80_000);
        await new Promise((resolve) => {
            setTimeout(resolve, 300);
        });
        expect(middle()).toMatch(/^Option (999|1000|1001)More words$/);
    },
);

test("a long list with no option to go to scrolls to where the user takes it", async () => {
    const off = many.map((option) => ({ ...option, disabled: true }));
    mount(<SelectModule label="Many" options={off} />);
    await userEvent.click(page.getByRole("combobox"));
    await stylePage();
    expect(list().querySelector("[data-active]")).toBeNull();

    list().scrollTop = 5000;
    await expect.poll(middle).toMatch(/^Option 1[56]\d$/);
    expect(list().scrollTop).toBe(5000);
});

test("a long list with options of two heights moves by what it is scrolled", async () => {
    const mixed = many.slice(0, 300).map((option, index) => ({
        ...option,
        ...(index % 3 === 0 && { description: "More words" }),
    }));
    mount(<SelectModule label="Many" options={mixed} defaultValue="v150" />);
    await userEvent.click(page.getByRole("combobox"));
    await stylePage();
    await userEvent.keyboard("{Escape}");
    await expect
        .poll(() => document.querySelector("[role=listbox]"))
        .toBeNull();
    await userEvent.click(page.getByRole("combobox"));
    await expect.poll(middle).toMatch(/^Option (149|150|151)/);
    const wait = (): Promise<void> =>
        new Promise((resolve) => {
            setTimeout(resolve, 60);
        });
    // Once the layer has its full size.
    await new Promise((resolve) => {
        setTimeout(resolve, 300);
    });

    /** How much more than the scroll an option in view moved, in each step. */
    const jumps: number[] = [];
    for (let step = 0; step < 25; step += 1) {
        const { top } = list().getBoundingClientRect();
        const seen = drawn().find(
            (option) => option.getBoundingClientRect().top >= top,
        ) as HTMLElement;
        const before = seen.getBoundingClientRect().top;
        list().scrollBy({ top: -100, behavior: "instant" });
        await wait();
        jumps.push(Math.round(seen.getBoundingClientRect().top - before - 100));
    }
    expect(jumps).toEqual(jumps.map(() => 0));
});
