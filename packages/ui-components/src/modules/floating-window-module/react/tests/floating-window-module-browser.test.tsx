import { act } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { FloatingWindowModule } from "../floating-window-module.js";

/** The window, which its title names. */
const notes = () => page.getByRole("dialog", { name: "Theme notes" });

test("the button opens a window with the title, the size and what it holds", async () => {
    mount(
        <FloatingWindowModule
            title="Theme notes"
            triggerLabel="Notes"
            width={300}
            height={200}
            triggerProps={{ className: "opener" }}
            contentProps={{ className: "sheet" }}
        >
            Try a color.
        </FloatingWindowModule>,
    );
    const button = page.getByRole("button", { name: "Notes", exact: true });
    await expect.element(button).toHaveClass("opener");

    await act(() => userEvent.click(button));

    await expect.element(notes()).toHaveClass("sheet");
    await expect.element(notes()).toHaveTextContent("Theme notesTry a color.");
    const { width, height } = (notes().element() as HTMLElement).style;
    expect({ width, height }).toEqual({ width: "300px", height: "200px" });
    expect(
        notes()
            .getByRole("button")
            .elements()
            .map((control) => control.getAttribute("aria-label")),
    ).toEqual(expect.arrayContaining(["Minimize", "Maximize", "Close"]));

    await act(() =>
        userEvent.click(notes().getByRole("button", { name: "Close" })),
    );
    expect(document.activeElement).toBe(button.element());
});

test("without words and a size it says Open and is 384 by 288", () => {
    const { host } = mount(
        <FloatingWindowModule
            title="Theme notes"
            triggerLabel=" "
            defaultOpen
        />,
    );
    const { width, height } = (notes().element() as HTMLElement).style;

    expect(host.querySelector("button")?.textContent).toBe("Open");
    expect({ width, height }).toEqual({ width: "384px", height: "288px" });
});
