import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { switchDefinition } from "../../core/switch-definition.js";
import { mount } from "../../../../tests/mount.js";
import { Switch } from "../switch.js";

test("a press and Space turn it on and off, and the form gets it while on", async () => {
    const onCheckedChange = vi.fn();
    const onChange = vi.fn();
    const { host } = mount(
        <form>
            <Switch
                name="news"
                aria-label="News"
                className="extra"
                onChange={onChange}
                onCheckedChange={onCheckedChange}
            />
        </form>,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    const toggle = page.getByRole("switch", { name: "News" });

    await userEvent.click(toggle);

    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(onChange).toHaveBeenCalledOnce();
    expect(toggle.element().matches(":checked")).toBe(true);
    expect(new FormData(form).get("news")).toBe("on");
    await userEvent.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(new FormData(form).has("news")).toBe(false);
    expect(toggle.element().classList.contains("extra")).toBe(true);
    expect(host.querySelectorAll("span span")).toHaveLength(0);
    expect(conformanceOf(switchDefinition).run({ root: host })).toEqual([]);
});

test("the word of the state is the one shown, and neither names the switch", async () => {
    const { host } = mount(
        <Switch aria-label="Sound" onText="On" offText="Off" defaultChecked />,
    );
    const shown = (): string[] =>
        [...host.querySelectorAll("[data-shown]")].map(
            (word) => word.textContent,
        );

    expect(shown()).toEqual(["On"]);
    await userEvent.click(page.getByRole("switch", { name: "Sound" }));
    expect(shown()).toEqual(["Off"]);
    expect(host.querySelectorAll("span[aria-hidden=true]")).toHaveLength(2);
});

test("a controlled switch follows its parent, and a disabled one is left out", async () => {
    const onCheckedChange = vi.fn();
    const { host, redraw } = mount(
        <Switch
            aria-label="Held"
            checked={false}
            onText="Yes"
            onCheckedChange={onCheckedChange}
        />,
    );
    const held = page.getByRole("switch", { name: "Held" });

    await userEvent.click(held);

    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(held.element().matches(":checked")).toBe(false);
    redraw(
        <form>
            <Switch aria-label="Held" name="x" checked disabled offText="No" />
        </form>,
    );
    expect(held.element().matches(":checked:disabled")).toBe(true);
    const form = host.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).has("x")).toBe(false);
});

test("one with a word fills the box of the word, and its thumb slides as in one without", () => {
    const { host, redraw } = mount(
        <Switch aria-label="Sound" onText="On" offText="Off" />,
    );
    const classes = (): readonly string[] => [
        ...(host.querySelector("input") as HTMLElement).classList,
    ];

    expect(classes()).toEqual(
        expect.arrayContaining([
            "w-full",
            "before:transition-[margin]",
            "checked:before:ms-[calc(100%-var(--thumb))]",
        ]),
    );
    redraw(
        <Switch
            aria-label="Sound"
            variant="squash"
            onText="On"
            offText="Off"
        />,
    );
    expect(classes()).toContain("w-full");
});

test("Enter turns it on and off without sending the form, unless the app takes the key", async () => {
    const onCheckedChange = vi.fn();
    const onSubmit = vi.fn((event: { preventDefault(): void }) => {
        event.preventDefault();
    });
    const draw = (taken: boolean) => (
        <form onSubmit={onSubmit}>
            <Switch
                aria-label="News"
                onCheckedChange={onCheckedChange}
                onKeyDown={(event) => {
                    if (taken) event.preventDefault();
                }}
            />
            <button type="submit">Send</button>
        </form>
    );
    const { redraw } = mount(draw(false));
    const toggle = page.getByRole("switch", { name: "News" });
    toggle.element().focus();

    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard("{Enter}");
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);

    // A key that is held turns it once.
    toggle.element().dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Enter",
            repeat: true,
            bubbles: true,
            cancelable: true,
        }),
    );
    redraw(draw(true));
    await userEvent.keyboard("{Enter}");
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
    expect(onSubmit).not.toHaveBeenCalled();
});

test("a callback ref hears of the switch once, not at each render", () => {
    const ref = vi.fn();
    const draw = (label: string) => <Switch ref={ref} label={label} />;
    const { redraw } = mount(draw("One"));
    redraw(draw("Two"));

    expect(ref).toHaveBeenCalledOnce();
});
