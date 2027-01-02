import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { SearchExpand } from "../search-expand.js";

/** The icon on the page. */
const icon = page.getByRole("button", { name: "Search" });
/** The field, or `null` while it is closed. */
const field = (): HTMLInputElement | null => document.querySelector("input");

test("a press opens it with focus in the field, and Escape goes back", async () => {
    const onOpenChange = vi.fn();
    const onValueChange = vi.fn();
    const onOuterKey = vi.fn();
    mount(
        <div onKeyDown={onOuterKey}>
            <SearchExpand
                onOpenChange={onOpenChange}
                onValueChange={onValueChange}
                name="query"
            />
        </div>,
    );
    expect(field()).toBeNull();
    expect(icon.element().getAttribute("aria-expanded")).toBe("false");

    await userEvent.click(icon);
    expect(document.activeElement).toBe(field());
    expect(field()?.name).toBe("query");
    expect(icon.element().getAttribute("aria-expanded")).toBe("true");
    await userEvent.keyboard("tea");
    expect(onValueChange).toHaveBeenLastCalledWith("tea");

    onOuterKey.mockClear();
    await userEvent.keyboard("{Escape}");
    expect(field()?.value).toBe("");
    await userEvent.keyboard("{Escape}");
    expect(field()).toBeNull();
    expect(document.activeElement).toBe(icon.element());
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    expect(onOuterKey).not.toHaveBeenCalled();
});

test("an empty one closes when focus leaves it, and one with words stays", async () => {
    mount(
        <>
            <SearchExpand />
            <button type="button">Other</button>
        </>,
    );
    const other = page.getByRole("button", { name: "Other" });
    await userEvent.click(icon);
    // To the icon beside the field, and back.
    await userEvent.tab({ shift: true });
    expect(field()).not.toBeNull();
    await userEvent.tab();
    await userEvent.click(other);
    expect(field()).toBeNull();

    await userEvent.click(icon);
    await userEvent.keyboard("tea");
    await userEvent.click(other);
    expect(field()?.value).toBe("tea");

    // The icon then gives focus back to the field, and closes an empty one.
    await userEvent.click(icon);
    expect(document.activeElement).toBe(field());
    await userEvent.clear(page.getByRole("searchbox"));
    await userEvent.click(icon);
    expect(field()).toBeNull();
});

test("the keys open it from anywhere, and show in the open field", async () => {
    mount(<SearchExpand shortcut="ctrl+j" />);
    const keys = (): HTMLElement =>
        document.querySelector("[data-slot=keyboard-shortcut]") as HTMLElement;
    expect(keys().hidden).toBe(true);

    await userEvent.keyboard("{Control>}j{/Control}");
    expect(document.activeElement).toBe(field());
    expect(keys().hidden).toBe(false);
});

test("one that starts open leaves focus, and a disabled one has no keys", () => {
    const { host, redraw } = mount(<SearchExpand defaultOpen />);
    expect(field()).not.toBeNull();
    expect(host.contains(document.activeElement)).toBe(false);

    redraw(<SearchExpand key="off" disabled shortcut="mod+j" />);
    expect(icon.element().getAttribute("aria-disabled")).toBe("true");
    expect(host.querySelector("[data-slot=keyboard-shortcut]")).toBeNull();
});

test("an onKeyDown that prevents Escape keeps the words", async () => {
    mount(
        <SearchExpand
            defaultOpen
            defaultValue="tea"
            onKeyDown={(event) => {
                event.preventDefault();
            }}
        />,
    );
    field()?.focus();
    await userEvent.keyboard("{Escape}");

    expect(field()?.value).toBe("tea");
});

test("Escape keeps the words of a read-only field and goes to the icon", async () => {
    const onValueChange = vi.fn();
    mount(
        <SearchExpand
            readOnly
            defaultValue="tea"
            onValueChange={onValueChange}
        />,
    );
    await userEvent.click(page.getByRole("searchbox"));
    await userEvent.keyboard("{Escape}");

    expect(field()?.value).toBe("tea");
    expect(document.activeElement).toBe(icon.element());
    expect(onValueChange).not.toHaveBeenCalled();
});

test("an empty one stays open when the user goes to another window", async () => {
    mount(<SearchExpand />);
    await userEvent.click(icon);
    const hasFocus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
    act(() => {
        field()?.blur();
    });

    expect(field()).not.toBeNull();
    hasFocus.mockRestore();
});

test("it widens plainly, and with a bounce when that is named", async () => {
    const { host, redraw } = mount(<SearchExpand />);
    const curve = (): string =>
        (host.firstElementChild as HTMLElement).style.transitionTimingFunction;
    expect((host.firstElementChild as HTMLElement).className).toContain("ease-appear");

    redraw(<SearchExpand effects={["bounce"]} />);
    await expect.poll(curve).toContain("var(--ease-spring");
    redraw(<SearchExpand />);
    expect(curve()).toBe("");
});

test("one that starts with words is open, and its form gets them", () => {
    const { host } = mount(
        <form>
            <SearchExpand name="q" defaultValue="shoes" />
        </form>,
    );

    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).get("q"),
    ).toBe("shoes");
});

test("Escape of an input method keeps the words, and a reset opens it for its own", async () => {
    const { host } = mount(
        <form>
            <SearchExpand name="q" defaultValue="docs" />
        </form>,
    );
    const input = () => host.querySelector("input") as HTMLInputElement;
    await userEvent.click(input());
    input().dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Escape",
            isComposing: true,
            bubbles: true,
        }),
    );
    expect(input().value).toBe("docs");

    await userEvent.keyboard("{Escape}{Escape}");
    await expect.poll(input).toBeNull();
    const button = document.activeElement;
    (host.querySelector("form") as HTMLFormElement).reset();
    await expect.poll(() => input()?.value).toBe("docs");
    expect(document.activeElement).toBe(button);
});

test("a press on the icon of an empty one closes it, also where a button gets no focus", async () => {
    mount(<SearchExpand />);
    await userEvent.click(icon);
    expect(field()).not.toBeNull();
    // Safari gives a pressed button no focus, so the press must not take it away
    // from the field.
    const isKept = !icon
        .element()
        .dispatchEvent(
            new MouseEvent("mousedown", { bubbles: true, cancelable: true }),
        );
    expect(isKept).toBe(true);

    await userEvent.click(icon);
    expect(field()).toBeNull();
    expect(document.activeElement).toBe(icon.element());
});

test.each([
    { shortcut: "ctrl+j", keys: "{Control>}j{/Control}", opens: true },
    { shortcut: "j", keys: "j", opens: false },
])("from a text field $shortcut opens it: $opens", async (one) => {
    mount(
        <>
            <textarea aria-label="Note" />
            <SearchExpand shortcut={one.shortcut} />
        </>,
    );
    await userEvent.click(page.getByRole("textbox", { name: "Note" }));
    await userEvent.keyboard(one.keys);

    expect(field() !== null).toBe(one.opens);
});

/** A SearchExpand whose words the app holds. */
function Held(): ReactElement {
    const [value, setValue] = useState("shoes");

    return <SearchExpand value={value} onValueChange={setValue} />;
}

test.each([
    ["Backspace", <SearchExpand key="own" defaultValue="shoes" />],
    ["Escape", <SearchExpand key="own" defaultValue="shoes" />],
    ["Backspace", <Held key="held" />],
    ["Escape", <Held key="held" />],
])(
    "one that words opened stays open when %s empties it, until focus leaves",
    async (key, search) => {
        mount(
            <>
                {search}
                <button type="button">Other</button>
            </>,
        );
        await userEvent.tripleClick(page.getByRole("searchbox"));
        await userEvent.keyboard(`{${key}}`);
        expect(field()?.value).toBe("");
        expect(document.activeElement).toBe(field());

        await userEvent.keyboard("tea");
        expect(field()?.value).toBe("tea");
        await userEvent.clear(page.getByRole("searchbox"));
        await userEvent.click(page.getByRole("button", { name: "Other" }));
        expect(field()).toBeNull();
    },
);

/** A SearchExpand whose app takes the words out of the field on Enter. */
function Sent({ onFocus }: { readonly onFocus: () => void }): ReactElement {
    const [value, setValue] = useState("shoes");

    return (
        <SearchExpand
            value={value}
            onValueChange={setValue}
            onFocus={onFocus}
            onKeyDown={(event) => {
                if (event.key === "Enter") setValue("");
            }}
        />
    );
}

test("one that words opened stays open when the app empties it, until focus leaves", async () => {
    const onFocus = vi.fn();
    mount(
        <>
            <Sent onFocus={onFocus} />
            <button type="button">Other</button>
        </>,
    );
    await userEvent.click(page.getByRole("searchbox"));
    expect(onFocus).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Enter}");
    expect(field()?.value).toBe("");
    expect(document.activeElement).toBe(field());

    await userEvent.click(page.getByRole("button", { name: "Other" }));
    expect(field()).toBeNull();
});

test("one that words opened closes when the app empties it from elsewhere", async () => {
    const { redraw } = mount(<SearchExpand value="shoes" />);
    await userEvent.click(page.getByRole("searchbox"));
    act(() => {
        field()?.blur();
    });
    expect(field()?.value).toBe("shoes");

    redraw(<SearchExpand value="" />);
    expect(field()).toBeNull();
});
