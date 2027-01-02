import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { Label } from "../label.js";

test("a Label names the field it points at", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(
                "div",
                null,
                createElement(Label, { htmlFor: "email-field" }, "Email"),
                createElement("input", { id: "email-field" }),
            ),
        );
    });

    try {
        const labels = [...(host.querySelector("input")?.labels ?? [])];
        expect(labels.map((label) => label.textContent)).toEqual(["Email"]);
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a field inside a Label is named by its text, which comes before the children", () => {
    const { host } = mount(
        createElement(Label, { text: "Email" }, createElement("input")),
    );
    const label = host.querySelector("label") as HTMLLabelElement;

    expect(label.textContent).toBe("Email ");
    expect(label.lastElementChild).toBe(host.querySelector("input"));
    expect(label.control).toBe(host.querySelector("input"));
});
