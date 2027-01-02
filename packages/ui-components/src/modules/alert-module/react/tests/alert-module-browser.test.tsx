import { act } from "react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { Button } from "../../../../elements/button/react/button.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { AlertModule } from "../alert-module.js";

/** Gives the first element with this slot. */
function slot(host: HTMLElement, name: string): HTMLElement | null {
    return host.querySelector(`[data-slot=${name}]`);
}

test("a title alone draws the icon and no other row or Button", () => {
    const { host } = mount(<AlertModule title="Saved" />);

    expect(slot(host, "alert-title")?.textContent).toBe("Saved");
    expect(slot(host, "alert-icon")).not.toBeNull();
    expect(slot(host, "alert-description")).toBeNull();
    expect(slot(host, "alert-actions")).toBeNull();
    expect(slot(host, "alert-close")).toBeNull();
});

test.each([null, false])("an icon that is %s draws no box for one", (icon) => {
    const { host } = mount(<AlertModule title="Saved" icon={icon} />);

    expect(slot(host, "alert-icon")).toBeNull();
});

test("draws what it is given, and can be closed", async () => {
    const { host } = mount(
        <AlertModule
            icon={null}
            title="Saved"
            description="Every page uses it."
            actions={<button type="button">Undo</button>}
            closable
        >
            More below.
        </AlertModule>,
    );

    expect(slot(host, "alert-icon")).toBeNull();
    expect(slot(host, "alert-description")?.textContent).toBe("Every page uses it.");
    expect(slot(host, "alert-actions")?.textContent).toBe("Undo");
    expect(slot(host, "alert-content")?.textContent).toContain("More below.");
    await act(() => userEvent.click(slot(host, "alert-close") as HTMLElement));
    expect(slot(host, "alert")).toBeNull();
});

test("a Button in the children has its own width, 12 pixels under the words", async () => {
    const { host } = mount(
        <div style={{ width: 400 }}>
            <AlertModule title="Saved" description="Every page uses it.">
                <Button label="Undo" />
                <Button label="View" />
            </AlertModule>
        </div>,
    );
    await stylePage();
    const words = slot(host, "alert-description") as HTMLElement;
    const [undo, view] = [...host.querySelectorAll("button")].map((button) =>
        button.getBoundingClientRect(),
    ) as [DOMRect, DOMRect];

    expect(undo.top - words.getBoundingClientRect().bottom).toBe(12);
    expect(undo.width).toBeLessThan(120);
    expect(view.top).toBe(undo.top);
    expect(view.left - undo.right).toBe(8);
});

test.each([false, "", [], [null]])(
    "children that draw nothing, %j, leave no space",
    (nothing) => {
        const { host } = mount(
            <AlertModule title="Saved">{nothing}</AlertModule>,
        );

        expect(slot(host, "alert-content")?.children).toHaveLength(1);
    },
);
