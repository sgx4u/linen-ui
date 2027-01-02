import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { toggleGroupDefinition } from "../../core/toggle-group-definition.js";
import { toggleClassName } from "../../../toggle/core/toggle-definition.js";
import { draw } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { ToggleGroup, ToggleGroupItem } from "../toggle-group.js";

const pressed = (): string[] =>
    [...document.querySelectorAll("button[aria-pressed=true]")].map(
        (button) => button.textContent,
    );

test("one Toggle is pressed at a time, and the arrows, Home and End move the focus", async () => {
    const onValueChange = vi.fn();
    const onClick = vi.fn();
    const { host } = mount(
        <ToggleGroup
            label="Alignment"
            defaultValue={["left"]}
            onValueChange={onValueChange}
        >
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="middle" disabled>
                Middle
            </ToggleGroupItem>
            <ToggleGroupItem value="right" onClick={onClick}>
                Right
            </ToggleGroupItem>
        </ToggleGroup>,
    );
    const left = page.getByRole("button", { name: "Left" });
    const right = page.getByRole("button", { name: "Right" });

    expect(page.getByRole("group", { name: "Alignment" }).all()).toHaveLength(
        1,
    );
    await userEvent.click(right);
    expect(onValueChange).toHaveBeenLastCalledWith(["right"]);
    expect(onClick).toHaveBeenCalledOnce();
    expect(pressed()).toEqual(["Right"]);
    await userEvent.click(right);
    expect(onValueChange).toHaveBeenLastCalledWith([]);
    expect(pressed()).toEqual([]);

    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(left.element());
    await userEvent.keyboard("{End}");
    expect(document.activeElement).toBe(right.element());
    await userEvent.keyboard("{Home}");
    expect(document.activeElement).toBe(left.element());
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(left.element());
    await userEvent.tab();
    expect(document.activeElement).toBe(right.element());
    expect(conformanceOf(toggleGroupDefinition).run({ root: host })).toEqual(
        [],
    );
});

test("several can be pressed, the arrows follow the orientation, and the parent can hold the value", async () => {
    const onValueChange = vi.fn();
    const items = [
        <ToggleGroupItem key="b" value="b">
            Bold
        </ToggleGroupItem>,
        <ToggleGroupItem key="i" value="i">
            Italic
        </ToggleGroupItem>,
    ];
    const { redraw } = mount(
        <ToggleGroup label="Style" multiple orientation="vertical">
            {items}
        </ToggleGroup>,
    );
    const bold = page.getByRole("button", { name: "Bold" });
    const italic = page.getByRole("button", { name: "Italic" });

    await userEvent.click(bold);
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(italic.element());
    await userEvent.keyboard(" ");
    expect(pressed()).toEqual(["Bold", "Italic"]);

    redraw(
        <ToggleGroup
            key="held"
            label="Style"
            value={["i"]}
            onValueChange={onValueChange}
        >
            {items}
        </ToggleGroup>,
    );
    await userEvent.click(bold);
    expect(onValueChange).toHaveBeenLastCalledWith(["b"]);
    expect(pressed()).toEqual(["Italic"]);

    redraw(
        <ToggleGroup label="Style" disabled>
            {items}
        </ToggleGroup>,
    );
    expect(bold.element().matches(":disabled")).toBe(true);
});

test("a Toggle outside a group says so", () => {
    expect(() => mount(<ToggleGroupItem value="a">A</ToggleGroupItem>)).toThrow("ToggleGroupItem must be inside a ToggleGroup.");
});

test("the group takes native props, a className and a key handler", async () => {
    const onKeyDown = vi.fn();
    const { host } = mount(
        <ToggleGroup
            label="Style"
            id="style"
            className="gap-9"
            onKeyDown={onKeyDown}
            options={["Bold"]}
        />,
    );

    (host.querySelector("button") as HTMLElement).focus();
    await userEvent.keyboard("{ArrowRight}");

    expect(host.querySelector("#style")?.className).toContain("gap-9");
    expect(onKeyDown).toHaveBeenCalled();
});

test("an item is a square as an icon Button, and words are as wide as they are", () => {
    /** The width and the height of each Toggle of a group. */
    const sizes = (group: ReactElement): readonly (readonly number[])[] =>
        [
            ...draw(
                renderToStaticMarkup(<div data-target>{group}</div>),
            ).querySelectorAll("button"),
        ].map((button) => [button.offsetWidth, button.offsetHeight]);
    const items = (
        <>
            <ToggleGroupItem value="a" aria-label="A">
                <svg />
            </ToggleGroupItem>
            <ToggleGroupItem value="b" aria-label="B" size="icon-xs">
                <svg />
            </ToggleGroupItem>
        </>
    );

    expect(sizes(<ToggleGroup label="Icons">{items}</ToggleGroup>)).toEqual([
        [40, 40],
        [28, 28],
    ]);
    expect(
        sizes(
            <ToggleGroup label="Icons" size="icon-xl">
                {items}
            </ToggleGroup>,
        )[0],
    ).toEqual([56, 56]);
    const [[width = 0, height] = []] = sizes(
        <ToggleGroup label="Words" options={["Several words"]} />,
    );
    expect(width).toBeGreaterThan(80);
    expect(height).toBe(40);
});

test("an item has the look of the group, also when its own is undefined", () => {
    const { host } = mount(
        <ToggleGroup label="Style" variant="primary-outline" size="lg">
            <ToggleGroupItem value="a">A</ToggleGroupItem>
            <ToggleGroupItem value="b" variant={undefined} size={undefined}>
                B
            </ToggleGroupItem>
            <ToggleGroupItem value="c" variant="ghost" size="xs">
                C
            </ToggleGroupItem>
        </ToggleGroup>,
    );
    const looks = [...host.querySelectorAll("button")].map(
        (button) => button.className,
    );

    expect(looks).toEqual([
        toggleClassName({ variant: "primary-outline", size: "lg" }),
        toggleClassName({ variant: "primary-outline", size: "lg" }),
        toggleClassName({ variant: "ghost", size: "xs" }),
    ]);
});

test("autoFocus goes to the Toggle that is pressed, or to the first that can be", () => {
    const { redraw } = mount(
        <ToggleGroup
            key="on"
            label="Range"
            autoFocus
            defaultValue={["Week"]}
            options={["Day", "Week"]}
        />,
    );
    expect(document.activeElement?.textContent).toBe("Week");

    redraw(
        <ToggleGroup key="none" label="Range" autoFocus>
            <ToggleGroupItem value="Day" disabled>
                Day
            </ToggleGroupItem>
            <ToggleGroupItem value="Week">Week</ToggleGroupItem>
            <ToggleGroupItem value="Month">Month</ToggleGroupItem>
        </ToggleGroup>,
    );
    expect(document.activeElement?.textContent).toBe("Week");
});
