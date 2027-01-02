import { act, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { Progress } from "../progress.js";

const card = (): Element | null =>
    document.querySelector("[data-slot=progress-card]");

/** A ring that is 41% full, with two lines of details. */
const ring: ReactElement = (
    <Progress
        shape="ring"
        value={82}
        max={200}
        label="Context used"
        details={[{ label: "Input", value: "54.2K" }, "Ends: today at 9:30"]}
    />
);

test("without details a Progress opens nothing and takes no focus", () => {
    const { host } = mount(<Progress value={40} details={[]} />);

    expect(host.querySelector("[tabindex]")).toBeNull();
    expect(host.children).toHaveLength(1);
});

test("the pointer opens a card with the label, the percent and the lines", async () => {
    mount(ring);
    expect(card()).toBeNull();

    const progress = page.getByRole("progressbar");
    await userEvent.hover(progress);
    await expect.poll(card).not.toBeNull();

    expect(card()?.textContent).toBe("Context used41%Input54.2KEndstoday at 9:30");
    expect(progress.element().getAttribute("aria-describedby")).toBe(
        card()?.id,
    );

    // The pointer can go to the card, and the card stays.
    await userEvent.hover(page.getByText("54.2K"));
    await new Promise((resolve) => setTimeout(resolve, 350));
    expect(card()).not.toBeNull();

    await userEvent.unhover(page.getByText("54.2K"));
    await expect.poll(card).toBeNull();
});

test("keyboard focus and a press open the card, and Escape closes it", async () => {
    mount(ring);

    await act(() => userEvent.tab());
    expect(card()).not.toBeNull();
    await act(() => userEvent.keyboard("{Escape}"));
    await expect.poll(card).toBeNull();

    await act(() => userEvent.click(page.getByRole("progressbar")));
    expect(card()).not.toBeNull();
});

test("a task of unknown length shows its details without a percent", async () => {
    mount(<Progress indeterminate details={["Step: 2 of 5"]} />);
    await act(() => userEvent.tab());

    expect(card()?.textContent).toBe("ProgressStep2 of 5");
});

test("two lines can have the same name", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    mount(
        <Progress
            label="Upload"
            value={1}
            details={["Failed: a.png", "Failed: b.png"]}
        />,
    );
    await act(() => userEvent.tab());

    expect(document.querySelectorAll("dt")).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
});

test("keyboard focus keeps the card open when the pointer leaves, and losing it closes", async () => {
    const onPointerLeave = vi.fn();
    const onBlur = vi.fn();
    mount(
        <>
            <Progress
                value={1}
                details={["Step: 1"]}
                onPointerLeave={onPointerLeave}
                onBlur={onBlur}
            />
            <button type="button">After</button>
        </>,
    );
    await act(() => userEvent.tab());
    const progress = page.getByRole("progressbar").element();
    /** Moves the pointer onto the Progress or off it. */
    const pointer = (type: "pointerover" | "pointerout"): void => {
        act(() => {
            progress.dispatchEvent(
                new PointerEvent(type, { bubbles: true, pointerType: "mouse" }),
            );
        });
    };

    pointer("pointerover");
    pointer("pointerout");
    // Longer than the card waits before it closes.
    await new Promise((resolve) => setTimeout(resolve, 350));
    expect(onPointerLeave).toHaveBeenCalled();
    expect(card()).not.toBeNull();

    // The same when the pointer comes from the card.
    await userEvent.hover(page.getByText("Step"));
    await userEvent.hover(page.getByRole("button", { name: "After" }));
    await new Promise((resolve) => setTimeout(resolve, 350));
    expect(card()).not.toBeNull();

    await act(() => userEvent.tab());
    expect(onBlur).toHaveBeenCalledOnce();
    await expect.poll(card).toBeNull();
});

test("lines that do not fit are a tab stop, which keeps the card open", async () => {
    mount(
        <>
            <Progress
                value={1}
                details={Array.from(
                    { length: 40 },
                    (_, index) => `Step ${String(index)}: done`,
                )}
            />
            <button type="button">After</button>
        </>,
    );
    const progress = page.getByRole("progressbar");
    const rows = (): HTMLElement | null =>
        document.querySelector<HTMLElement>("[data-slot=progress-card] dl");
    await act(() => userEvent.tab());
    await stylePage();
    await expect.poll(() => rows()?.tabIndex).toBe(0);

    await act(() => userEvent.tab());
    expect(document.activeElement).toBe(rows());
    await userEvent.hover(progress);
    await userEvent.hover(page.getByRole("button", { name: "After" }));
    await new Promise((resolve) => setTimeout(resolve, 350));
    expect(card()).not.toBeNull();

    // Focus that comes back by Escape does not open the card again.
    await act(() => userEvent.keyboard("{Escape}"));
    await expect.element(progress).toHaveFocus();
    await expect.poll(card).toBeNull();

    await act(() => userEvent.tab());
    await act(() => userEvent.tab({ shift: true }));
    await expect.poll(() => rows()?.tabIndex).toBe(0);
    await act(() => userEvent.tab());
    await act(() => userEvent.tab());
    await expect
        .element(page.getByRole("button", { name: "After" }))
        .toHaveFocus();
    await expect.poll(card).toBeNull();
});

test("focus that shows no ring opens no card", async () => {
    const onFocus = vi.fn();
    mount(<Progress value={1} details={["Step: 1"]} onFocus={onFocus} />);
    const bar = page.getByRole("progressbar").element() as HTMLElement;

    await act(() => {
        bar.focus({ focusVisible: false } as FocusOptions);
    });

    expect(onFocus).toHaveBeenCalledOnce();
    expect(card()).toBeNull();
});
