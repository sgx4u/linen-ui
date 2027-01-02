import { act } from "react";
import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { FieldModule } from "../../../field-module/react/field-module.js";
import { SelectionAreaModule } from "../selection-area-module.js";

test("the values of the parent are picked and sent, unless it is disabled", () => {
    const changed = vi.fn();
    const area = (value: readonly string[], disabled = false) => (
        <form>
            <SelectionAreaModule
                label="Components"
                name="component"
                options={["card", { value: "button", label: "Button" }]}
                value={value}
                onValueChange={changed}
                disabled={disabled}
            />
        </form>
    );
    const { host, redraw } = mount(area(["card"]));
    const sent = () =>
        new FormData(host.querySelector("form") as HTMLFormElement).getAll("component");
    /** The words of the picked items. */
    const picked = () =>
        [...host.querySelectorAll("[aria-selected=true]")].map(
            (item) => item.textContent,
        );

    act(() => {
        (host.querySelectorAll("[role=option]")[1] as HTMLElement).click();
    });
    expect(changed.mock.calls).toEqual([[["card", "button"]]]);
    expect(sent()).toEqual(["card"]);

    redraw(area(["button"]));
    expect(picked()).toEqual(["Button"]);
    expect(sent()).toEqual(["button"]);

    redraw(area(["button"], true));
    expect(picked()).toEqual(["Button"]);
    expect(sent()).toEqual([]);
});

test("a Field with an error makes it wrong, for a screen reader and a style of your own", () => {
    const area = (error?: string) => (
        <FieldModule label="Components" error={error}>
            <SelectionAreaModule label="Components" options={["card"]} />
        </FieldModule>
    );
    const { host, redraw } = mount(area());
    const box = host.querySelector("[role=listbox]") as HTMLElement;
    expect(box.dataset["status"]).toBe("none");
    expect(box.hasAttribute("aria-invalid")).toBe(false);

    redraw(area("Pick one"));
    expect(box.dataset["status"]).toBe("danger");
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(box.hasAttribute("state")).toBe(false);
});
