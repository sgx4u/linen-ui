import { createElement, createRef, useState, type ReactElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { Button } from "../../elements/button/react/button.js";
import { ClickAwayListener } from "../../elements/click-away-listener/react/click-away-listener.js";
import {
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "../../elements/dialog/react/dialog-parts.js";
import { Dialog } from "../../elements/dialog/react/dialog.js";
import { KeyboardShortcut } from "../../elements/keyboard-shortcut/react/keyboard-shortcut.js";
import {
    SelectionArea,
    SelectionAreaItem,
} from "../../elements/selection-area/react/selection-area.js";
import { TableModule } from "../../modules/table-module/react/table-module.js";

const host = document.createElement("div");
/** The button of the Menu. */
const opener = createRef<HTMLElement>();
const save = vi.fn<(files: readonly string[]) => Promise<void>>();
/** Takes what the last test drew off the page. */
let unmount = (): void => undefined;

/** A button that opens a small panel beside it, as an app writes a menu. */
function Menu(): ReactElement {
    const [open, setOpen] = useState(false);

    return createElement(
        "div",
        null,
        createElement(Button, {
            ref: opener,
            label: "Menu",
            "aria-expanded": open,
            onClick() {
                setOpen(!open);
            },
        }),
        open &&
            createElement(
                ClickAwayListener,
                {
                    opener,
                    onClickAway() {
                        setOpen(false);
                    },
                },
                createElement("div", { id: "panel" }, "Panel"),
            ),
    );
}

/** A page of files that are picked and sent in a Dialog, then listed. */
function App(): ReactElement {
    const [picked, setPicked] = useState<readonly string[]>([]);
    const [sent, setSent] = useState<readonly string[]>([]);

    return createElement(
        "div",
        null,
        createElement(
            Dialog,
            null,
            createElement(
                DialogTrigger,
                null,
                "Pick files",
                createElement(KeyboardShortcut, { keys: "p" }),
            ),
            createElement(
                DialogContent,
                null,
                createElement(DialogTitle, null, "Files"),
                createElement(
                    SelectionArea,
                    { label: "Files", picked, onPickedChange: setPicked },
                    ["a", "b", "c"].map((id) =>
                        createElement(SelectionAreaItem, { id, key: id }, id),
                    ),
                ),
                createElement(Menu),
                createElement(DialogClose, {
                    label: "Send",
                    async onClick() {
                        await save(picked);
                        setSent(picked);
                    },
                }),
            ),
        ),
        createElement(TableModule, { columns: ["Sent"], rows: sent }),
    );
}

beforeEach(() => {
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(createElement(App));
    });
    unmount = () => {
        root.unmount();
    };
});

afterEach(() => {
    unmount();
    host.remove();
    save.mockReset();
});

/** The first match of `selector` in the page; the test expects one. */
const find = (selector: string): HTMLElement =>
    host.querySelector(selector) as HTMLElement;
/** The button whose text is `words`. */
const button = (words: string): HTMLElement =>
    [...host.querySelectorAll("button")].find(
        // A Button that waits has a Loader before its words.
        (item) => item.textContent.endsWith(words),
    ) as HTMLElement;
/** The words of each cell of the Table, in order. */
const cells = (): (string | null)[] =>
    [...host.querySelectorAll("td")].map((cell) => cell.textContent);
/** Whether the Dialog is open. */
const isOpen = (): boolean => (find("dialog") as HTMLDialogElement).open;

test("files are picked by key in a Dialog a shortcut opens, and listed once they are sent", async () => {
    let sent = (): void => undefined;
    save.mockReturnValueOnce(
        new Promise((resolve) => {
            sent = resolve;
        }),
    );

    await userEvent.keyboard("p");
    await expect.poll(isOpen).toBe(true);
    expect(document.activeElement).toBe(find("[role=listbox]"));

    await userEvent.keyboard(" {ArrowDown}{ArrowDown} ");
    await userEvent.click(button("Send"));
    await userEvent.click(button("Send"));
    expect(save.mock.calls).toEqual([[["a", "c"]]]);
    expect(isOpen()).toBe(true);

    sent();
    await expect.poll(cells).toEqual(["a", "c"]);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(find("[aria-haspopup=dialog]"));
});

test("a failed save keeps the Dialog open with what was picked", async () => {
    const report = vi.fn((event: PromiseRejectionEvent) => {
        event.preventDefault();
        event.stopImmediatePropagation();
    });
    addEventListener("unhandledrejection", report, {
        capture: true,
        once: true,
    });
    save.mockRejectedValueOnce(new Error("Offline"));

    await userEvent.click(find("[aria-haspopup=dialog]"));
    await userEvent.click(find("[data-area-item=b]"));
    await userEvent.click(button("Send"));
    await expect.poll(() => report.mock.calls.length).toBe(1);
    expect(isOpen()).toBe(true);
    expect(find("[data-area-item=b]").ariaSelected).toBe("true");

    save.mockResolvedValueOnce();
    await userEvent.click(button("Send"));
    await expect.poll(cells).toEqual(["b"]);
    expect(isOpen()).toBe(false);
});

test("Escape closes the panel of a menu first and then the Dialog around it", async () => {
    await userEvent.click(find("[aria-haspopup=dialog]"));
    await userEvent.click(button("Menu"));
    expect(find("#panel")).not.toBeNull();
    await userEvent.click(button("Menu"));
    expect(find("#panel")).toBeNull();

    await userEvent.click(button("Menu"));
    await userEvent.keyboard("{Escape}");
    expect(find("#panel")).toBeNull();
    expect(isOpen()).toBe(true);

    await userEvent.keyboard("{Escape}");
    expect(isOpen()).toBe(false);
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
});

test("a press on the backdrop closes only the panel, and focus stays in the Dialog", async () => {
    await userEvent.click(find("[aria-haspopup=dialog]"));
    // By key, because a click on a button gives it no focus in Safari.
    button("Menu").focus();
    await userEvent.keyboard("{Enter}");
    expect(find("#panel")).not.toBeNull();
    const backdrop = { force: true, position: { x: 1, y: 1 } };

    await userEvent.click(document.documentElement, backdrop);
    expect(find("#panel")).toBeNull();
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(button("Menu"));

    await userEvent.click(document.documentElement, backdrop);
    expect(isOpen()).toBe(false);
});
