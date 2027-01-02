import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { createChangePipeline } from "../../../../behaviors/change-pipeline.js";
import type { ChangePipelineType } from "../../../../behaviors/change-pipeline.js";
import type { PartBindingsType } from "../../../../behaviors/define-behavior.js";
import { dismiss, requestDismiss } from "../../../../behaviors/dismiss.js";
import { focusTrap } from "../../../../behaviors/focus-trap.js";
import { createLayerStack } from "../../../../behaviors/layer-stack.js";
import type { LayerStackType } from "../../../../behaviors/layer-stack.js";
import { conformanceOf } from "../../../conformance-of.js";
import { defineComponent } from "../../../define-component.js";
import type { DialogRunType } from "../../../definition.type.js";
import { defineWith, dialogInput } from "../../../tests/definition-inputs.js";

/**
 * Runs the Dialog conformance suite, with the close check when `dialog` is
 * given.
 */
function run(root: ParentNode, dialog?: DialogRunType) {
    return conformanceOf(defineComponent(dialogInput())).run(
        dialog === undefined ? { root } : { root, dialog },
    );
}

/** Runs the suite of a Dialog whose Part has the role `alertdialog`. */
function runAlert(root: ParentNode, dialog?: DialogRunType) {
    const parts = {
        root: { element: "div", role: "alertdialog", nameRequired: true },
    };

    return conformanceOf(defineWith(dialogInput(), { parts })).run(
        dialog === undefined ? { root } : { root, dialog },
    );
}

/** Adds the bindings' listeners to the document and returns their removal. */
function listen(bindings: PartBindingsType): () => void {
    for (const [type, listener] of Object.entries(bindings.listeners)) {
        document.addEventListener(type, listener);
    }
    return () => {
        for (const [type, listener] of Object.entries(bindings.listeners)) {
            document.removeEventListener(type, listener);
        }
    };
}

/**
 * Builds an opener and a layer with a dialog, wired to Dismiss and Focus trap,
 * so the suite can close it.
 */
function wire(options: {
    readonly origin?: "editor";
    readonly cancel?: boolean;
    readonly restore?: boolean;
    readonly logLimit?: number;
}): {
    readonly opener: HTMLButtonElement;
    readonly layer: HTMLDivElement;
    readonly pipeline: ChangePipelineType;
    readonly stack: LayerStackType;
    readonly stop: () => void;
} {
    const opener = document.createElement("button");
    opener.textContent = "Open";
    const layer = document.createElement("div");
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-label", "Confirm");
    const stack = createLayerStack();
    const pipeline = createChangePipeline(
        { open: true },
        options.logLimit === undefined ? {} : { logLimit: options.logLimit },
    );
    if (options.cancel === true) pipeline.subscribe(() => false);
    document.body.append(opener, layer);
    focusTrap({ stack, layer, opener, open: true });
    const bindings = dismiss({
        stack,
        pipeline,
        layer,
        open: true,
        ...(options.origin === undefined ? {} : { origin: options.origin }),
        onDismiss() {
            if (options.restore === false) return;
            focusTrap({ stack, layer, opener, open: false });
        },
    });
    return { opener, layer, pipeline, stack, stop: listen(bindings) };
}

/** Stops the listeners, lets the Focus trap close and removes the elements. */
function release(wired: {
    readonly opener: HTMLElement;
    readonly layer: HTMLElement;
    readonly stack: LayerStackType;
    readonly stop: () => void;
}): void {
    wired.stop();

    focusTrap({
        stack: wired.stack,
        layer: wired.layer,
        opener: wired.opener,
        open: false,
    });

    wired.opener.remove();
    wired.layer.remove();
}

test("a titled modal dialog passes, including one inside a wrapper", () => {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", "Confirm");
    const alert = document.createElement("div");
    alert.setAttribute("role", "alertdialog");
    alert.setAttribute("aria-modal", "true");
    alert.setAttribute("aria-label", "Delete");
    const native = document.createElement("dialog");
    native.setAttribute("aria-modal", "true");
    native.setAttribute("aria-label", "Notice");
    const wrapper = document.createElement("section");
    const inner = document.createElement("div");
    inner.setAttribute("role", "dialog");
    inner.setAttribute("aria-modal", "true");
    const title = document.createElement("h2");
    title.id = "dialog-title";
    title.textContent = "Confirm";
    inner.setAttribute("aria-labelledby", "dialog-title");
    inner.append(title);
    wrapper.append(inner);
    document.body.append(dialog, alert, native, wrapper);

    try {
        expect(run(dialog)).toEqual([]);
        expect(runAlert(alert)).toEqual([]);
        expect(run(native)).toEqual([]);
        expect(run(wrapper)).toEqual([]);
    } finally {
        dialog.remove();
        alert.remove();
        native.remove();
        wrapper.remove();
    }
});

test("a dialog without a title is reported", () => {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    const untitled = document.createElement("div");
    untitled.setAttribute("role", "dialog");
    document.body.append(dialog, untitled);

    try {
        expect(run(dialog)).toEqual([
            {
                code: "missing-title",
                message: "Dialog: a title is required.",
            },
        ]);
        expect(run(untitled).map((finding) => finding.code)).toEqual([
            "missing-title",
            "not-modal",
        ]);
    } finally {
        dialog.remove();
        untitled.remove();
    }
});

test("a blank title is reported, whatever words the body holds", () => {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "blank-title");
    const title = document.createElement("h2");
    title.id = "blank-title";
    title.textContent = "   ";
    const body = document.createElement("p");
    body.textContent = "Delete this file?";
    const close = document.createElement("button");
    close.textContent = "Close";
    dialog.append(title, body, close);
    const unlabelled = document.createElement("div");
    unlabelled.setAttribute("role", "dialog");
    unlabelled.setAttribute("aria-modal", "true");
    unlabelled.textContent = "Delete this file?";
    document.body.append(dialog, unlabelled);

    try {
        expect(run(dialog).map((finding) => finding.code)).toEqual([
            "missing-title",
        ]);
        expect(run(unlabelled).map((finding) => finding.code)).toEqual([
            "missing-title",
        ]);

        title.textContent = "Confirm";
        expect(run(dialog)).toEqual([]);
    } finally {
        dialog.remove();
        unlabelled.remove();
    }
});

test("a missing dialog is reported", () => {
    const menu = document.createElement("div");
    menu.setAttribute("role", "menu");
    const blank = document.createElement("div");
    blank.setAttribute("role", "");
    const host = document.createElement("div");
    const item = document.createElement("span");
    item.setAttribute("role", "menuitem");
    host.append(item);
    const fragment = document.createDocumentFragment();
    expect(run(menu)[0]?.code).toBe("wrong-role");
    expect(run(blank)[0]?.code).toBe("missing-control");
    expect(run(host)[0]?.code).toBe("wrong-role");
    expect(run(fragment)[0]?.code).toBe("missing-control");
});

test("Escape closing a dialog carries the user Origin and returns focus", () => {
    const wired = wire({});
    const pocket = document.createElement("div");
    document.body.append(pocket);
    pocket.append(wired.opener);

    try {
        expect(run(wired.layer, wired)).toEqual([]);
        expect(wired.pipeline.records().at(-1)).toMatchObject({
            name: "open",
            value: false,
            origin: "user",
            cancelled: false,
        });
        expect(document.activeElement).toBe(wired.opener);
    } finally {
        release(wired);
        pocket.remove();
    }
});

test("a cancelled Escape keeps the dialog open", () => {
    const wired = wire({ cancel: true });

    try {
        expect(run(wired.layer, wired)).toEqual([]);
        expect(wired.pipeline.get("open")).toBe(true);
        expect(wired.pipeline.records().at(-1)).toMatchObject({
            origin: "user",
            cancelled: true,
        });
    } finally {
        release(wired);
    }
});

test("Escape with another Origin is reported", () => {
    const editor = wire({ origin: "editor" });

    try {
        expect(run(editor.layer, editor)[0]?.code).toBe("wrong-origin");
    } finally {
        release(editor);
    }
});

test("a close that does not return focus is reported", () => {
    const missed = wire({ restore: false });

    try {
        expect(run(missed.layer, missed)[0]?.code).toBe("focus-not-returned");
    } finally {
        release(missed);
    }
});

test("Escape with no Dismiss listener is reported", () => {
    const opener = document.createElement("button");
    const layer = document.createElement("div");
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    layer.setAttribute("aria-label", "Confirm");
    const pipeline = createChangePipeline({ open: true });
    document.body.append(opener, layer);

    try {
        expect(run(layer, { pipeline, opener })[0]?.code).toBe("close-not-recorded");

        // A record from before the Escape is not taken for a new one.
        pipeline.commit({ name: "open", value: false, origin: "user" });
        expect(run(layer, { pipeline, opener })[0]?.code).toBe("close-not-recorded");
    } finally {
        opener.remove();
        layer.remove();
    }
});

test("a native dialog opened as a modal needs no aria-modal", () => {
    const modal = document.createElement("dialog");
    modal.setAttribute("aria-label", "Notice");
    const plain = document.createElement("dialog");
    plain.setAttribute("aria-label", "Notice");
    const opened = document.createElement("dialog");
    opened.setAttribute("aria-label", "Notice");
    const aside = document.createElement("div");
    aside.setAttribute("role", "dialog");
    aside.setAttribute("aria-label", "Notice");
    document.body.append(modal, plain, opened, aside);
    modal.showModal();
    opened.show();

    try {
        expect(run(modal)).toEqual([]);
        expect(run(plain).map((finding) => finding.code)).toEqual([
            "not-modal",
        ]);
        expect(run(opened).map((finding) => finding.code)).toEqual([
            "not-modal",
        ]);
        expect(run(aside).map((finding) => finding.code)).toEqual([
            "not-modal",
        ]);
    } finally {
        modal.close();
        modal.remove();
        plain.remove();
        opened.remove();
        aside.remove();
    }
});

test("a document is a valid root", () => {
    const wired = wire({});
    wired.layer.setAttribute("aria-modal", "true");

    try {
        expect(run(document, wired)).toEqual([]);
    } finally {
        release(wired);
    }
});

test("Escape is sent to the document the dialog belongs to", async () => {
    const frame = document.createElement("iframe");
    document.body.append(frame);
    const inner = frame.contentDocument as Document;
    const layer = inner.createElement("div");
    layer.setAttribute("role", "dialog");
    layer.setAttribute("aria-modal", "true");
    layer.setAttribute("aria-label", "Confirm");
    const opener = inner.createElement("button");
    inner.body.append(opener, layer);
    const pipeline = createChangePipeline({ open: true });
    let heard = 0;

    inner.addEventListener("keydown", () => {
        heard += 1;
        pipeline.commit({ name: "open", value: false, origin: "user" });
        opener.focus();
    });

    try {
        expect(run(layer, { pipeline, opener })).toEqual([]);
        expect(heard).toBe(1);
    } finally {
        frame.remove();
    }
});

test("a dialog must have the role its Definition states", () => {
    /** Parses one modal dialog, with or without a role attribute. */
    const drawn = (role: string) => {
        const host = document.createElement("div");
        host.innerHTML = `<dialog ${role} aria-label="Delete" aria-modal="true"></dialog>`;

        return host;
    };
    const plain = {
        code: "wrong-role",
        message: 'Dialog: role is "dialog", not "alertdialog".',
    };

    expect(runAlert(drawn(""))).toEqual([plain]);
    expect(runAlert(drawn('role="dialog"'))).toEqual([plain]);
    expect(runAlert(drawn('role="ALERTDIALOG x"'))).toEqual([]);
    expect(run(drawn('role="alertdialog"'))).toEqual([
        {
            code: "wrong-role",
            message: 'Dialog: role is "alertdialog", not "dialog".',
        },
    ]);
    expect(runAlert(document.createElement("div"))).toEqual([
        {
            code: "missing-control",
            message: "Dialog: no alertdialog Part was found.",
        },
    ]);
});

test("an alert dialog is closed only by a button in it", () => {
    const wired = wire({});
    wired.layer.setAttribute("role", "alertdialog");
    // Without Dismiss, only the Focus trap holds the layer.
    wired.stop();

    try {
        expect(runAlert(wired.layer, wired)).toEqual([]);
        expect(wired.pipeline.get("open")).toBe(true);

        requestDismiss({ ...wired, onDismiss: () => undefined });
        expect(wired.pipeline.get("open")).toBe(false);
    } finally {
        release(wired);
    }
});

test("an alert dialog that Escape or a press outside closes is reported", () => {
    const wired = wire({});
    wired.layer.setAttribute("role", "alertdialog");

    try {
        expect(runAlert(wired.layer, wired)).toEqual([
            {
                code: "dismissed",
                message: "Dialog: Escape must not close an alert dialog.",
            },
        ]);
    } finally {
        release(wired);
    }

    const pressed = wire({});
    pressed.layer.setAttribute("role", "alertdialog");
    /** Keeps Escape from Dismiss, so only a press outside closes the layer. */
    const stopEscape = (event: Event) => event.stopImmediatePropagation();
    window.addEventListener("keydown", stopEscape, true);

    try {
        expect(runAlert(pressed.layer, pressed)).toEqual([
            {
                code: "dismissed",
                message: "Dialog: a press outside must not close an alert dialog.",
            },
        ]);
    } finally {
        window.removeEventListener("keydown", stopEscape, true);
        release(pressed);
    }
});

test("the suite and the browser agree on what closes a native alert dialog", async () => {
    /** Stops the default action of an event. */
    const prevent = (event: Event) => event.preventDefault();
    const byEscape = "Dialog: Escape must not close an alert dialog.";
    const byPress = "Dialog: a press outside must not close an alert dialog.";

    for (const [closedBy, prevented, message] of [
        [undefined, undefined, byEscape],
        ["closerequest", undefined, byEscape],
        ["any", undefined, byEscape],
        ["any", "keydown", byPress],
        [undefined, "keydown", undefined],
        [undefined, "cancel", undefined],
        ["any", "cancel", undefined],
        ["none", undefined, undefined],
    ] as const) {
        /** Opens a native alert dialog with this guard. */
        const open = () => {
            const layer = document.createElement("dialog");
            layer.setAttribute("role", "alertdialog");
            layer.setAttribute("aria-label", "Delete");
            if (closedBy !== undefined) {
                layer.setAttribute("closedby", closedBy);
            }
            if (prevented !== undefined) {
                layer.addEventListener(prevented, prevent);
            }
            layer.append(document.createElement("button"));
            document.body.append(layer);
            layer.showModal();

            return layer;
        };
        const label = `${closedBy} ${prevented}`;
        const layer = open();
        const pipeline = createChangePipeline({ open: true });

        expect(
            runAlert(layer, { pipeline, opener: document.body }).map(
                (finding) => finding.message,
            ),
            label,
        ).toEqual(message === undefined ? [] : [message]);
        layer.remove();

        const pressed = open();
        await userEvent.keyboard("{Escape}");
        expect(pressed.open, label).toBe(message !== byEscape);
        pressed.remove();

        const clicked = open();
        await userEvent.click(document.documentElement, {
            position: { x: 2, y: 2 },
            force: true,
        });
        expect(clicked.open, label).toBe(
            closedBy !== "any" || prevented === "cancel",
        );
        clicked.remove();
    }
});

test("a native alert dialog that records its cancel as a close is reported", () => {
    const layer = document.createElement("dialog");
    layer.setAttribute("role", "alertdialog");
    layer.setAttribute("aria-label", "Delete");
    const pipeline = createChangePipeline({ open: true });
    layer.addEventListener("cancel", (event) => {
        event.preventDefault();
        pipeline.commit({ name: "open", value: false, origin: "user" });
    });
    document.body.append(layer);
    layer.showModal();

    try {
        expect(
            runAlert(layer, { pipeline, opener: document.body }).map(
                (finding) => finding.code,
            ),
        ).toEqual(["dismissed"]);
    } finally {
        layer.remove();
    }
});

test("an alert dialog that cancels its dismissal passes", () => {
    const wired = wire({ cancel: true });
    wired.layer.setAttribute("role", "alertdialog");

    try {
        expect(runAlert(wired.layer, wired)).toEqual([]);
        expect(wired.pipeline.get("open")).toBe(true);
    } finally {
        release(wired);
    }
});

test("a dialog with another role than its own is reported", () => {
    /**
     * Parses `markup` into a detached element and returns the finding codes.
     */
    const codesOf = (markup: string) => {
        const host = document.createElement("div");
        host.innerHTML = markup;

        return run(host.firstElementChild as Element).map((item) => item.code);
    };

    for (const role of ["alert", "presentation"]) {
        const markup = `<dialog role="${role}" aria-label="Title" aria-modal="true"></dialog>`;

        expect(codesOf(markup)).toEqual(["wrong-role"]);

        const wrapper = document.createElement("div");
        wrapper.innerHTML = markup;
        expect(run(wrapper).map((item) => item.code)).toEqual(["wrong-role"]);
    }

    expect(
        codesOf('<dialog role="" aria-label="Title" aria-modal="true"></dialog>'),
    ).toEqual([]);

    const found = document.createElement("div");
    found.innerHTML = '<div role="DIALOG" aria-label="Title" aria-modal="true"></div>';
    expect(run(found)).toEqual([]);
});

test("a descendant dialog is found by the first role token, like the root", () => {
    for (const role of ["dialog x", " dialog", "DIALOG  x"]) {
        const host = document.createElement("div");
        host.innerHTML = `<div role="${role}" aria-modal="true" aria-label="T"></div>`;

        expect(run(host)).toEqual([]);
    }
});

test("aria-modal is read in any ASCII case", () => {
    const host = document.createElement("div");
    host.innerHTML = '<div role="dialog" aria-modal="TRUE" aria-label="T"></div>';

    expect(run(host)).toEqual([]);
});

test("the control search looks inside open shadow roots", () => {
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" }).innerHTML =
        `<div role="dialog" aria-modal="true" aria-label="t"></div>`;
    const outer = document.createElement("section");
    const inner = document.createElement("div");
    const nested = document.createElement("div");
    nested.attachShadow({ mode: "open" }).innerHTML =
        `<div role="dialog" aria-modal="true" aria-label="t"></div>`;
    inner.attachShadow({ mode: "open" }).append(nested);
    outer.append(inner);
    const closed = document.createElement("div");
    closed.attachShadow({ mode: "closed" }).innerHTML =
        `<div role="dialog" aria-modal="true" aria-label="t"></div>`;
    document.body.append(host, outer, closed);

    try {
        /** Returns the finding codes for `root`. */
        const codes = (root: ParentNode) =>
            run(root).map((finding) => finding.code);

        expect(codes(host)).not.toContain("missing-control");
        expect(codes(outer)).not.toContain("missing-control");
        expect(codes(closed)).toContain("missing-control");
    } finally {
        host.remove();
        outer.remove();
        closed.remove();
    }
});

test("a close is found in a log that is already full", () => {
    const full = wire({ logLimit: 1 });
    full.pipeline.commit({ name: "other", value: 1, origin: "agent" });

    try {
        expect(run(full.layer, full)).toEqual([]);
        expect(full.pipeline.records()).toHaveLength(1);
    } finally {
        release(full);
    }
});

test("focus that returns to an opener in a shadow root is seen", () => {
    const wired = wire({});
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" }).append(wired.opener, wired.layer);
    document.body.append(host);

    try {
        expect(run(wired.layer, wired)).toEqual([]);
        expect(document.activeElement).toBe(host);
    } finally {
        release(wired);
        host.remove();
    }
});
