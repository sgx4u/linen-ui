import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { takesAltArrows } from "../../../../tests/takes-alt-arrows.js";
import { mount } from "../../../../tests/mount.js";
import { TagsInput } from "../tags-input.js";

const field = () => page.getByRole("textbox", { name: "Topics" });
const tags = () =>
    [...document.querySelectorAll("[data-slot=tags-input-tag]")].map(
        (tag) => tag.textContent,
    );

test("Enter and a comma add, and the form gets one entry a tag", async () => {
    const onValueChange = vi.fn();
    const { host } = mount(
        <form>
            <TagsInput
                label="Topics"
                name="topic"
                onValueChange={onValueChange}
            />
        </form>,
    );
    await userEvent.type(field(), "Theme{Enter}RTL,theme,");

    expect(tags()).toEqual(["Theme", "RTL"]);
    await expect.element(field()).toHaveValue("theme");
    await expect
        .element(page.getByText("theme is added already").first())
        .toBeVisible();
    expect(
        new FormData(host.querySelector("form") as HTMLFormElement).getAll("topic"),
    ).toEqual(["Theme", "RTL"]);
    expect(onValueChange).toHaveBeenLastCalledWith(["Theme", "RTL"]);
});

test("Backspace and the arrows go through the tags", async () => {
    mount(<TagsInput label="Topics" defaultValue={["a", "b", "c"]} />);
    const button = (tag: string) =>
        page.getByRole("button", { name: `Remove ${tag}` });
    await userEvent.click(field());

    await userEvent.keyboard("{Backspace}");
    await expect.element(button("c")).toHaveFocus();
    await userEvent.keyboard("{Backspace}");
    expect(tags()).toEqual(["a", "b"]);
    await expect.element(field()).toHaveFocus();

    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}");
    await expect.element(button("a")).toHaveFocus();
    await userEvent.keyboard("{Delete}");
    await expect.element(button("b")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect.element(field()).toHaveFocus();
});

test("a key held down removes no more than the words, or one tag", async () => {
    mount(<TagsInput label="Topics" defaultValue={["a", "b", "c"]} />);
    await userEvent.type(field(), "xy");

    await userEvent.keyboard("{Backspace>12/}");
    await expect.element(field()).toHaveValue("");
    await expect.element(field()).toHaveFocus();
    expect(tags()).toEqual(["a", "b", "c"]);

    await userEvent.keyboard("{Backspace>12/}");
    await expect
        .element(page.getByRole("button", { name: "Remove c" }))
        .toHaveFocus();
    expect(tags()).toEqual(["a", "b", "c"]);

    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{Delete>12/}");
    await expect
        .element(page.getByRole("button", { name: "Remove b" }))
        .toHaveFocus();
    expect(tags()).toEqual(["b", "c"]);

    await userEvent.keyboard("{Enter>12/}");
    await expect
        .element(page.getByRole("button", { name: "Remove c" }))
        .toHaveFocus();
    expect(tags()).toEqual(["c"]);
});

test("in RTL the right arrow goes to the tags", async () => {
    mount(
        <div dir="rtl">
            <TagsInput label="Topics" defaultValue={["a"]} />
        </div>,
    );
    await userEvent.click(field());
    await userEvent.keyboard("{ArrowRight}");
    await expect
        .element(page.getByRole("button", { name: "Remove a" }))
        .toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect.element(field()).toHaveFocus();
});

test("pasted text is split, and what is refused stays", async () => {
    mount(
        <TagsInput
            label="Topics"
            max={2}
            validate={(tag) => (tag === "bad" ? "Not that one" : undefined)}
        />,
    );
    await userEvent.click(field());
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", "one\nbad,two\tthree");
    field()
        .element()
        .dispatchEvent(
            new ClipboardEvent("paste", { clipboardData, bubbles: true }),
        );

    await expect.element(field()).toHaveValue("bad, three");
    expect(tags()).toEqual(["one", "two"]);
    await expect.element(page.getByText("Not that one").first()).toBeVisible();
    expect(field().element().getAttribute("aria-invalid")).toBe("true");
});

test("options are offered without the chosen, and only they are taken", async () => {
    mount(
        <TagsInput
            label="Topics"
            options={["Theme", "Spacing", "Corners"]}
            defaultValue={["Theme"]}
            onlyOptions
            addOnBlur
        />,
    );
    const combobox = page.getByRole("combobox", { name: "Topics" });
    await userEvent.click(combobox);
    expect(page.getByRole("option").all()).toHaveLength(2);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(tags()).toEqual(["Theme", "Spacing"]);

    await userEvent.type(combobox, "nothing{Enter}");
    await expect
        .element(page.getByText("nothing is not in the list").first())
        .toBeVisible();
    await userEvent.clear(combobox);
    await userEvent.type(combobox, "corners");
    await userEvent.tab();
    expect(tags()).toEqual(["Theme", "Spacing", "Corners"]);
});

/** Pastes `text` into the field. */
function paste(text: string): void {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", text);
    field()
        .element()
        .dispatchEvent(
            new ClipboardEvent("paste", {
                clipboardData,
                bubbles: true,
                cancelable: true,
            }),
        );
}

test("a tag over the maximum stays in the field with its error", async () => {
    mount(<TagsInput label="Topics" max={1} />);
    await userEvent.type(field(), "one{Enter}two{Enter}");

    expect(tags()).toEqual(["one"]);
    await expect.element(field()).toHaveValue("two");
    await expect
        .element(page.getByText("Add no more than 1").first())
        .toBeVisible();
});

test("a required field with only typed words is not filled", async () => {
    mount(<TagsInput label="Topics" required />);
    const input = field().element() as HTMLInputElement;
    await userEvent.type(field(), "Theme");

    expect(input.validationMessage).toBe("Add what you typed as a tag.");
    await userEvent.keyboard("{Enter}");
    expect(input.validationMessage).toBe("");
    expect(input.required).toBe(false);
    expect(input.getAttribute("aria-required")).toBe("true");
});

test("a hidden label still names the field", async () => {
    mount(<TagsInput label="Topics" labelHidden />);

    await expect.element(field()).toBeInTheDocument();
    expect(document.querySelector("label")).toBeNull();
});

test("onlyOptions without options takes nothing", async () => {
    mount(<TagsInput label="Topics" onlyOptions />);
    await userEvent.type(field(), "Theme{Enter}");

    expect(tags()).toEqual([]);
    await expect
        .element(page.getByText("Theme is not in the list").first())
        .toBeVisible();
});

test("a read-only field has no remove buttons and takes no key or paste", async () => {
    const onKeyDown = vi.fn();
    mount(
        <TagsInput
            label="Topics"
            defaultValue={["a"]}
            readOnly
            onKeyDown={onKeyDown}
        />,
    );
    expect(page.getByRole("button").query()).toBeNull();
    await userEvent.click(field());
    await userEvent.keyboard("{Backspace},");
    paste("one,two");

    expect(onKeyDown).toHaveBeenCalled();
    expect(tags()).toEqual(["a"]);
    await expect.element(field()).toHaveValue("");
    await expect.element(field()).toHaveFocus();
});

test("Enter of an input method does not add", async () => {
    mount(<TagsInput label="Topics" />);
    await userEvent.type(field(), "kana");
    field()
        .element()
        .dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                isComposing: true,
                bubbles: true,
            }),
        );

    expect(tags()).toEqual([]);
    await expect.element(field()).toHaveValue("kana");
});

test("in an empty field Enter sends the form and a comma types nothing", async () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    mount(
        <form onSubmit={onSubmit}>
            <TagsInput label="Topics" />
        </form>,
    );
    await userEvent.click(field());
    await userEvent.keyboard(",{Backspace}{ArrowLeft}");
    await expect.element(field()).toHaveValue("");
    await expect.element(field()).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
});

test("one pasted word is typed on, and one with a line break is added", async () => {
    mount(<TagsInput label="Topics" />);
    await userEvent.click(field());
    paste("Theme");
    expect(tags()).toEqual([]);

    paste("Theme\n");
    await expect.poll(tags).toEqual(["Theme"]);
});

test("a press on the box beside the field gives the field focus", async () => {
    mount(<TagsInput label="Topics" defaultValue={["a"]} />);
    const tag = document.querySelector<HTMLElement>("[data-slot=tags-input-tag]")!;
    await userEvent.click(tag);
    await expect.element(field()).toHaveFocus();
});

test("a click removes a tag and keeps focus in the field", async () => {
    mount(<TagsInput label="Topics" defaultValue={["a", "b"]} />);
    await userEvent.click(page.getByRole("button", { name: "Remove a" }));

    expect(tags()).toEqual(["b"]);
    await expect.element(field()).toHaveFocus();
});

test("on a tag the arrows follow the reading direction, and other keys do nothing", async () => {
    mount(
        <div dir="rtl">
            <TagsInput label="Topics" defaultValue={["a", "b"]} />
        </div>,
    );
    const button = (tag: string) =>
        page.getByRole("button", { name: `Remove ${tag}` });
    await userEvent.click(field());
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(button("b")).toHaveFocus();
    expect(takesAltArrows()).toBe(false);
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(button("a")).toHaveFocus();
    await userEvent.keyboard("x{ArrowLeft}");
    await expect.element(button("b")).toHaveFocus();
    expect(tags()).toEqual(["a", "b"]);
});

test("removing one of two equal tags by key keeps focus on a tag", async () => {
    mount(
        <TagsInput label="Topics" allowDuplicates defaultValue={["a", "a"]} />,
    );
    await userEvent.click(field());
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{Delete}");

    expect(tags()).toEqual(["a"]);
    await expect
        .element(page.getByRole("button", { name: "Remove a" }))
        .toHaveFocus();
});

test("a delimiter that arrives without its key adds the words", async () => {
    mount(<TagsInput label="Topics" />);
    await userEvent.fill(field(), "Theme,");

    expect(tags()).toEqual(["Theme"]);
    await expect.element(field()).toHaveValue("");
});

test("the right arrow goes from tag to tag and back to the field", async () => {
    mount(<TagsInput label="Topics" defaultValue={["a", "b"]} />);
    await userEvent.click(field());
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowRight}");
    await expect
        .element(page.getByRole("button", { name: "Remove b" }))
        .toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect.element(field()).toHaveFocus();
});

test("Tab as a delimiter adds the words, and still leaves the field", async () => {
    mount(
        <TagsInput
            label="Topics"
            delimiters={["Enter", "Tab"]}
            defaultValue={["Theme"]}
        />,
    );
    await userEvent.click(field());
    await userEvent.keyboard("Icons{Tab}");
    expect(tags()).toEqual(["Theme", "Icons"]);
    await expect.element(field()).toHaveFocus();

    // Refused words do not hold the focus either.
    await userEvent.keyboard("Icons{Tab}");
    await expect.element(field()).toHaveFocus();
    await userEvent.keyboard("{Tab}");
    await expect.element(field()).not.toHaveFocus();

    await userEvent.clear(field());
    await userEvent.keyboard("{Tab}");
    await expect.element(field()).not.toHaveFocus();
});

test.each([[["Enter"]], [["Enter", ";"]], [["Enter", " "]]])(
    "refused tags come back as separate tags, with the delimiters %o",
    async (delimiters) => {
        const props = { label: "Topics", delimiters };
        const { redraw } = mount(<TagsInput {...props} max={0} />);
        await userEvent.click(field());
        paste("one\ntwo");
        await vi.waitFor(() => {
            expect((field().element() as HTMLInputElement).value).toMatch(
                /^one.+two$/,
            );
        });
        expect(tags()).toEqual([]);

        redraw(<TagsInput {...props} />);
        await userEvent.keyboard("{Enter}");
        expect(tags()).toEqual(["one", "two"]);
    },
);

test("a reset of the form takes back the tags, and drops typed words and the error", async () => {
    const { host } = mount(
        <form>
            <TagsInput label="Topics" defaultValue={["Theme"]} />
        </form>,
    );
    await userEvent.type(field(), "RTL{Enter}theme{Enter}");
    expect(tags()).toEqual(["Theme", "RTL"]);
    expect(field().element().getAttribute("aria-invalid")).toBe("true");

    host.querySelector("form")?.reset();
    await expect.poll(tags).toEqual(["Theme"]);
    await expect.element(field()).toHaveValue("");
    expect(field().element().getAttribute("aria-invalid")).not.toBe("true");
});

test("the words, the look of a tag and the Props go where they are described", async () => {
    mount(
        <>
            <TagsInput
                label="Topics"
                id="topics"
                className="w-80"
                aria-describedby="hint"
                defaultValue={["Theme", "RTL"]}
                tagVariant={(tag) => (tag === "RTL" ? "danger" : "success")}
                labels={{
                    list: "Ajoutés",
                    remove: (tag) => `Retirer ${tag}`,
                    removed: (tag) => `${tag} retiré`,
                    duplicate: (tag) => `${tag} existe`,
                }}
            />
            <p id="hint">A few words</p>
        </>,
    );
    const input = field().element();
    expect(input.id).toBe("topics");
    expect(input.getAttribute("aria-describedby")).toBe("hint");
    expect(
        document.querySelector("[data-slot=tags-input]")?.classList,
    ).toContain("w-80");
    await expect
        .element(page.getByRole("list", { name: "Ajoutés" }))
        .toBeInTheDocument();
    const [theme, rtl] = [
        ...document.querySelectorAll("[data-slot=tags-input-tag] > *"),
    ].map((badge) => badge.className);
    expect(theme).toContain("bg-success");
    expect(rtl).toContain("bg-danger");

    await userEvent.type(field(), "theme{Enter}");
    const [hint, error = ""] = (
        input.getAttribute("aria-describedby") ?? ""
    ).split(" ");
    expect(hint).toBe("hint");
    expect(document.getElementById(error)?.textContent).toBe("theme existe");

    await userEvent.click(page.getByRole("button", { name: "Retirer RTL" }));
    await expect
        .element(page.getByRole("status"))
        .toHaveTextContent("RTL retiré");
});
