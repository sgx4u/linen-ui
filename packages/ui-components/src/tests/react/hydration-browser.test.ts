import { createElement, StrictMode } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { AvatarModule } from "../../modules/avatar-module/react/avatar-module.js";
import { Button } from "../../elements/button/react/button.js";
import { ClickAwayListener } from "../../elements/click-away-listener/react/click-away-listener.js";
import { DialogModule } from "../../modules/dialog-module/react/dialog-module.js";
import { FocusTrap } from "../../elements/focus-trap/react/focus-trap.js";
import { Image } from "../../elements/image/react/image.js";
import { KeyboardShortcut } from "../../elements/keyboard-shortcut/react/keyboard-shortcut.js";
import { Link } from "../../elements/link/react/link.js";
import { Portal } from "../../elements/portal/react/portal.js";
import { ResizableModule } from "../../modules/resizable-module/react/resizable-module.js";
import { ScrollArea } from "../../elements/scroll-area/react/scroll-area.js";
import {
    SelectionArea,
    SelectionAreaItem,
} from "../../elements/selection-area/react/selection-area.js";
import { StickyBox } from "../../elements/sticky-box/react/sticky-box.js";
import { Timer } from "../../elements/timer/react/timer.js";
import { Virtualizer } from "../../elements/virtualizer/react/virtualizer.js";

const pixel = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
/** Ignores what it is told. */
const nothing = (): void => undefined;

test("a server page with a button, a link, pictures, a timer, boxes that scroll or resize, a list, layers and a Dialog comes alive without a complaint", async () => {
    const complain = vi.spyOn(console, "error").mockImplementation(nothing);
    const onRecoverableError = vi.fn();
    const onClick = vi.fn();
    const page = createElement(
        StrictMode,
        null,
        createElement(
            Button,
            { onClick },
            "Search",
            createElement(KeyboardShortcut, { keys: "mod+k" }),
        ),
        createElement(Link, { href: "#docs", label: "Docs" }),
        createElement(AvatarModule, { name: "Ada Lovelace", src: pixel }),
        createElement(Image, { alt: "", src: pixel, placeholder: pixel }),
        createElement(Timer, { endsAt: "2999-01-01T00:00:00Z" }),
        createElement(ResizableModule, {
            label: "Resize",
            children: ["a", "b"],
        }),
        createElement(
            ScrollArea,
            { label: "Log", follow: true, hints: true },
            "Started",
        ),
        createElement(StickyBox, { onStuckChange: nothing }, "Inbox"),
        createElement(Virtualizer, {
            count: 100,
            itemSize: 20,
            children: (index: number) => index,
        }),
        createElement(
            SelectionArea,
            { label: "Files", picked: ["a"], onPickedChange: nothing },
            createElement(SelectionAreaItem, { id: "a" }, "Report"),
        ),
        createElement(
            ClickAwayListener,
            { onClickAway: nothing },
            createElement("p", null, "Filters"),
        ),
        createElement(FocusTrap, { active: false }, "Trap"),
        createElement(Portal, null, createElement("p", { id: "late" })),
        createElement(DialogModule, { title: "Welcome", defaultOpen: true }),
    );
    const host = document.createElement("div");
    host.innerHTML = renderToString(page);
    document.body.append(host);
    let root: Root | undefined;

    try {
        const dialog = host.querySelector("dialog") as HTMLDialogElement;
        expect(dialog.open).toBe(false);

        root = hydrateRoot(host, page, { onRecoverableError });
        await expect.poll(() => dialog.open).toBe(true);
        expect(host.querySelector("dialog")).toBe(dialog);
        expect(document.getElementById("late")).not.toBeNull();

        await userEvent.keyboard("{Escape}");
        expect(dialog.open).toBe(false);
        await userEvent.keyboard("{ControlOrMeta>}k{/ControlOrMeta}");
        expect(onClick).toHaveBeenCalledTimes(1);

        expect(onRecoverableError).not.toHaveBeenCalled();
        expect(complain).not.toHaveBeenCalled();
    } finally {
        root?.unmount();
        host.remove();
        complain.mockRestore();
    }
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    expect(document.documentElement.style.overflow).toBe("");
});

test("a shortcut shows the keys of other platforms from the server, and then those of an Apple device", async () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel");
    const shortcut = createElement(KeyboardShortcut, { keys: "mod+k" });
    const host = document.createElement("div");
    host.innerHTML = renderToString(shortcut);
    expect(host.textContent).toBe("Ctrl+K");
    const root = hydrateRoot(host, shortcut);

    try {
        await expect.poll(() => host.textContent).toBe("⌘K");
    } finally {
        root.unmount();
        vi.restoreAllMocks();
    }
});
