import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { toastDefinition } from "../../../../elements/toast/core/toast-definition.js";
import { mount } from "../../../../tests/mount.js";
import { ToastModule } from "../toast-module.js";

test("a Toast shows its words, is heard by its status and offers Close only when it can be closed", async () => {
    const onClose = vi.fn();
    const { host } = mount(
        <>
            <ToastModule title="Saved" />
            <ToastModule
                title="Careful"
                status="warn"
                description="Low space"
                onClose={onClose}
                leaving
            >
                <span>More</span>
            </ToastModule>
            <ToastModule title="Lost" status="danger" />
        </>,
    );
    const alerts = page.getByRole("alert").elements();

    expect(page.getByRole("status").element().textContent).toBe("Saved");
    expect(alerts.map((alert) => alert.textContent)).toEqual([
        "CarefulLow spaceMore",
        "Lost",
    ]);
    expect(alerts[0]?.hasAttribute("data-leaving")).toBe(true);
    expect(page.getByRole("button", { name: "Close" }).all()).toHaveLength(1);
    await userEvent.click(page.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(conformanceOf(toastDefinition).run({ root: host })).toEqual([]);
});

test("closeProps changes the button that closes", async () => {
    const onClose = vi.fn();
    mount(
        <ToastModule
            title="Saved"
            onClose={onClose}
            closeProps={{ "aria-label": "Dismiss" }}
        />,
    );

    await userEvent.click(page.getByRole("button", { name: "Dismiss" }));

    expect(onClose).toHaveBeenCalledOnce();
});
