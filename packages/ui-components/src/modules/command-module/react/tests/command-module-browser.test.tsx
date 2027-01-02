import { expect, onTestFinished, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { CommandDialogModule } from "../command-dialog-module.js";
import { CommandModule } from "../command-module.js";

const actions = [
    { value: "old", label: "Old file", disabled: true },
    { value: "new", label: "New file", group: "File" },
    { value: "open", label: "Open file", group: "File" },
    { value: "theme", label: "Dark theme", keywords: ["night"] },
];

test("Control and K open a CommandDialogModule on its search field, and an action or the keys close it", async () => {
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    const { host } = mount(
        <CommandDialogModule
            label="Commands"
            options={actions}
            onSelect={onSelect}
            onOpenChange={onOpenChange}
        />,
    );
    const dialog = host.querySelector("dialog") as HTMLDialogElement;
    const field = page.getByRole("combobox", { name: "Commands" });
    const keys = /Mac|iP/.test(navigator.platform)
        ? "{Meta>}k{/Meta}"
        : "{Control>}k{/Control}";

    expect(dialog.open).toBe(false);
    await userEvent.keyboard(keys);

    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute("aria-label")).toBe("Commands");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await expect.poll(() => document.activeElement).toBe(field.element());

    await userEvent.keyboard("open{Enter}");
    expect(onSelect).toHaveBeenLastCalledWith(actions[2]);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(dialog.open).toBe(false);

    await userEvent.keyboard(keys);
    // The search starts empty at each opening.
    expect((field.element() as HTMLInputElement).value).toBe("");
    await userEvent.keyboard(keys);
    expect(dialog.open).toBe(false);

    await userEvent.keyboard(keys);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => dialog.open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test("a CommandDialogModule of the parent opens by its keys only when the parent says so", async () => {
    const onOpenChange = vi.fn();
    const { host, redraw } = mount(
        <CommandDialogModule
            label="Commands"
            keys="/"
            open={false}
            options={actions}
            onSelect={() => undefined}
            onOpenChange={onOpenChange}
        />,
    );
    const dialog = host.querySelector("dialog") as HTMLDialogElement;

    await userEvent.keyboard("/");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(dialog.open).toBe(false);

    redraw(
        <CommandDialogModule
            label="Commands"
            open
            options={actions}
            onSelect={() => undefined}
        />,
    );
    expect(dialog.open).toBe(true);
});

test("inputProps, listProps and contentProps go to their Parts", () => {
    const { host } = mount(
        <>
            <CommandModule
                label="Commands"
                options={actions}
                onSelect={() => undefined}
                inputProps={{ className: "of-input" }}
                listProps={{ className: "of-list" }}
            />
            <CommandDialogModule
                label="Dialog"
                open
                options={actions}
                onSelect={() => undefined}
                contentProps={{ className: "of-content" }}
            />
        </>,
    );

    expect(host.querySelector("input.of-input")).not.toBeNull();
    expect(host.querySelector("[role=listbox].of-list")).not.toBeNull();
    const dialog = host.querySelector("dialog.of-content");
    expect(dialog?.classList.contains("p-0")).toBe(true);
});

test("a CommandDialogModule keeps its content while it fades out", async () => {
    const { host, redraw } = mount(
        <CommandDialogModule
            label="Commands"
            open
            options={actions}
            onSelect={() => undefined}
        />,
    );
    await stylePage();
    const dialog = host.querySelector("dialog") as HTMLDialogElement;
    await Promise.allSettled(
        dialog.getAnimations().map(({ finished }) => finished),
    );
    const { offsetHeight } = dialog;
    expect(offsetHeight).toBeGreaterThan(100);

    redraw(
        <CommandDialogModule
            label="Commands"
            open={false}
            options={actions}
            onSelect={() => undefined}
        />,
    );

    expect(dialog.open).toBe(false);
    expect(dialog.getAnimations()).not.toEqual([]);
    expect(dialog.offsetHeight).toBe(offsetHeight);
});

test("an action opens its page after onSelect, and one with an empty address opens none", async () => {
    const done: string[] = [];
    /** Notes where the page would go, and keeps it here. */
    const stay = (event: NavigateEvent): void => {
        event.preventDefault();
        done.push(new URL(event.destination.url).pathname);
    };
    window.navigation.addEventListener("navigate", stay);
    onTestFinished(() => {
        window.navigation.removeEventListener("navigate", stay);
    });
    mount(
        <CommandModule
            label="Commands"
            options={["Log out", "Reports", "Help"]}
            hrefs={["", "/reports"]}
            onSelect={({ value }) => done.push(value)}
        />,
    );

    await userEvent.click(page.getByRole("option", { name: "Log out" }));
    await userEvent.click(page.getByRole("option", { name: "Help" }));
    expect(done).toEqual(["Log out", "Help"]);
    await userEvent.click(page.getByRole("option", { name: "Reports" }));
    expect(done).toEqual(["Log out", "Help", "Reports", "/reports"]);
});

test("an action after one that is given twice opens its own page", async () => {
    mount(
        <CommandModule
            label="Pages"
            options={["Home", "Home", "Docs"]}
            hrefs={["#home", "#home", "#docs"]}
        />,
    );
    onTestFinished(() => {
        history.replaceState(null, "", " ");
    });

    await userEvent.click(page.getByRole("option", { name: "Docs" }));

    expect(location.hash).toBe("#docs");
});
