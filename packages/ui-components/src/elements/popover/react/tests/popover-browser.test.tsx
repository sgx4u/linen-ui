import { PopoverDescription } from "../popover.js";
import { useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { popoverDefinition } from "../../core/popover-definition.js";
import { Button } from "../../../button/react/button.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    Popover,
    PopoverClose,
    PopoverContent,
    PopoverTitle,
    PopoverTrigger,
} from "../popover.js";

/** The layer on the page, or `null` when none is drawn. */
const layerOf = (): HTMLElement | null =>
    document.querySelector("[role=dialog]");

test("the trigger shows a named layer with focus in it, and Escape gives focus back", async () => {
    const onOpenChange = vi.fn();
    const onClick = vi.fn();
    const { host } = mount(
        <Popover onOpenChange={onOpenChange}>
            <PopoverTrigger onClick={onClick}>Filters</PopoverTrigger>
            <PopoverContent side="right" align="start" className="custom">
                <PopoverTitle>Options</PopoverTitle>
                <input aria-label="Stock" />
                <PopoverClose>Done</PopoverClose>
            </PopoverContent>
        </Popover>,
    );
    const trigger = page.getByRole("button", { name: "Filters" });
    const button = trigger.element();

    expect(button.getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.getAttribute("aria-controls")).toBeNull();

    await userEvent.click(trigger);

    await expect.element(page.getByRole("textbox")).toHaveFocus();
    await expect
        .element(page.getByRole("dialog", { name: "Options" }))
        .toBeInTheDocument();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe(layerOf()?.id);
    expect(layerOf()?.className).toContain("custom");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(conformanceOf(popoverDefinition).run({ root: host })).toEqual([]);

    await userEvent.keyboard("{Escape}");

    await expect.poll(layerOf).toBeNull();
    await expect.element(trigger).toHaveFocus();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test("the trigger, a press outside, focus leaving and a close button all close it", async () => {
    const onClick = vi.fn();
    mount(
        <>
            <Popover>
                <PopoverTrigger>Filters</PopoverTrigger>
                <PopoverContent aria-label="Options">
                    <PopoverClose onClick={onClick} />
                </PopoverContent>
            </Popover>
            <button type="button">Elsewhere</button>
        </>,
    );
    const trigger = page.getByRole("button", { name: "Filters" });
    const elsewhere = page.getByRole("button", { name: "Elsewhere" });

    await userEvent.click(trigger);
    await userEvent.click(trigger);
    await expect.poll(layerOf).toBeNull();

    await userEvent.click(trigger);
    await userEvent.click(elsewhere);
    await expect.poll(layerOf).toBeNull();

    await userEvent.click(trigger);
    await expect
        .element(page.getByRole("button", { name: "Close" }))
        .toHaveFocus();
    (elsewhere.element() as HTMLElement).focus();
    await expect.poll(layerOf).toBeNull();

    await userEvent.click(trigger);
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    await expect.poll(layerOf).toBeNull();
    await expect.element(trigger).toHaveFocus();
    expect(onClick).toHaveBeenCalledTimes(1);
});

test("a controlled Popover follows its parent, and a close button shows its label", async () => {
    const onOpenChange = vi.fn();

    /** Holds the state, which only the button outside changes. */
    function Parent(): ReactElement {
        const [open, setOpen] = useState(true);

        return (
            <>
                <button
                    type="button"
                    onClick={() => {
                        setOpen(false);
                    }}
                >
                    Hide
                </button>
                <Popover open={open} onOpenChange={onOpenChange}>
                    <PopoverTrigger>Filters</PopoverTrigger>
                    <PopoverContent aria-label="Options">
                        <PopoverClose label="Apply" />
                    </PopoverContent>
                </Popover>
            </>
        );
    }
    mount(<Parent />);

    await userEvent.click(page.getByRole("button", { name: "Apply" }));

    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(layerOf()).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "Hide" }));
    await expect.poll(layerOf).toBeNull();
});

test("defaultOpen starts it open, and a Part outside a Popover is an error", async () => {
    mount(
        <Popover defaultOpen>
            <PopoverTrigger>Filters</PopoverTrigger>
            <PopoverContent aria-label="Options">Words</PopoverContent>
        </Popover>,
    );

    await expect.poll(() => layerOf()?.matches(":popover-open")).toBe(true);
    await expect.poll(() => document.activeElement).toBe(layerOf());

    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    for (const [part, node] of [
        ["PopoverTrigger", <PopoverTrigger key="a" />],
        ["PopoverContent", <PopoverContent key="b" />],
        ["PopoverTitle", <PopoverTitle key="c" />],
        ["PopoverClose", <PopoverClose key="d" />],
    ] as const) {
        expect(() => mount(node)).toThrow(`${part} must be inside a Popover.`);
    }
    quiet.mockRestore();
});

test("every Part takes className, native props and the caller's ref", async () => {
    const trigger = vi.fn();
    const layer = vi.fn();
    mount(
        <Popover defaultOpen>
            <PopoverTrigger ref={trigger}>Filters</PopoverTrigger>
            <PopoverContent ref={layer} aria-labelledby="own" data-n="1">
                <PopoverTitle className="big">Options</PopoverTitle>
                <PopoverDescription id="own" className="small" data-n="2">
                    Narrow the list.
                </PopoverDescription>
            </PopoverContent>
        </Popover>,
    );

    await expect.poll(() => layerOf()?.matches(":popover-open")).toBe(true);
    expect(trigger).toHaveBeenCalledWith(
        page.getByRole("button", { name: "Filters" }).element(),
    );
    expect(layer).toHaveBeenCalledWith(layerOf());
    expect(layerOf()?.getAttribute("aria-labelledby")).toBe("own");
    expect(layerOf()?.dataset["n"]).toBe("1");
    expect(page.getByRole("heading").element().className).toContain("big");
    const words = page.getByText("Narrow the list.").element();
    expect(words.className).toContain("small");
    expect(words.getAttribute("data-n")).toBe("2");
});

test("the arrows go between the controls, unless your onKeyDown stops them", async () => {
    const onKeyDown = vi.fn();
    mount(
        <Popover>
            <PopoverTrigger>Pages</PopoverTrigger>
            <PopoverContent aria-label="Pages" onKeyDown={onKeyDown}>
                <a href="#one">One</a>
                <a href="#two">Two</a>
            </PopoverContent>
        </Popover>,
    );
    await userEvent.click(page.getByRole("button", { name: "Pages" }));
    const one = page.getByRole("link", { name: "One" });
    const two = page.getByRole("link", { name: "Two" });
    await expect.element(one).toHaveFocus();

    await userEvent.keyboard("{ArrowDown}");
    await expect.element(two).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(one).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect.element(two).toHaveFocus();

    onKeyDown.mockImplementation((event: Event) => {
        event.preventDefault();
    });
    await userEvent.keyboard("{ArrowUp}");
    await expect.element(two).toHaveFocus();
});

test("a Button as the child of the trigger is not busy after a press", async () => {
    mount(
        <Popover>
            <PopoverTrigger asChild>
                <Button>Filters</Button>
            </PopoverTrigger>
            <PopoverContent aria-label="Filters">Text</PopoverContent>
        </Popover>,
    );
    const trigger = page.getByRole("button", { name: "Filters" });
    await userEvent.click(trigger);

    expect(layerOf()).not.toBeNull();
    expect(trigger.element().hasAttribute("aria-busy")).toBe(false);
});

test.each(["flex", "grid"])(
    "a layer with the class %s fades out, gives focus back and is gone",
    async (className) => {
        mount(
            <Popover>
                <PopoverTrigger>Filters</PopoverTrigger>
                <PopoverContent aria-label="Options" className={className}>
                    <input aria-label="Stock" />
                </PopoverContent>
            </Popover>,
        );
        const trigger = page.getByRole("button", { name: "Filters" });
        await userEvent.click(trigger);
        await stylePage();
        const layer = layerOf() as HTMLElement;
        await Promise.allSettled(
            layer.getAnimations().map(({ finished }) => finished),
        );
        expect(getComputedStyle(layer).display).toBe(className);
        await expect.element(page.getByRole("textbox")).toHaveFocus();
        await userEvent.keyboard("{Escape}");

        await expect.element(trigger).toHaveFocus();
        // It is drawn until its fade has run.
        expect(
            layer
                .getAnimations()
                .map((fade) => (fade as CSSTransition).transitionProperty),
        ).toEqual(expect.arrayContaining(["display", "opacity"]));
        expect(getComputedStyle(layer).display).toBe(className);
        await expect.poll(layerOf).toBeNull();
        await expect.element(trigger).toHaveFocus();
    },
);

test("a close button whose children draw nothing is a cross named Close", () => {
    const { host } = mount(
        <Popover defaultOpen>
            <PopoverContent aria-label="Options">
                <PopoverClose>{false}</PopoverClose>
                <PopoverClose label="Done">{null}</PopoverClose>
            </PopoverContent>
        </Popover>,
    );
    const [cross, done] = host.querySelectorAll("button");

    expect(cross).toHaveAccessibleName("Close");
    expect(cross?.querySelector("svg")).not.toBeNull();
    expect(done).toHaveAccessibleName("Done");
});

test("a name of a close button that is undefined counts as one left out", () => {
    const { host } = mount(
        <Popover defaultOpen>
            <PopoverContent aria-label="Options">
                <PopoverClose aria-label={undefined} />
                <PopoverClose aria-label="Hide" />
            </PopoverContent>
        </Popover>,
    );
    const [cross, named] = host.querySelectorAll("button");

    expect(cross).toHaveAccessibleName("Close");
    expect(named).toHaveAccessibleName("Hide");
});
