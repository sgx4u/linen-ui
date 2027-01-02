import { createPageDocument, pageComponent } from "linen-ui";
import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { qrCodeDefinition } from "../../core/qr-code-definition.js";
import { QrCode, type QrCodePropsType } from "../qr-code.js";

/** Mounts a code of a link. */
function drawn(props: Partial<QrCodePropsType> = {}) {
    const { host } = mount(
        <QrCode
            text="https://linen-ui.com"
            label="Opens the docs"
            {...props}
        />,
    );

    return host.querySelector("[data-slot=qr-code]") as HTMLElement;
}

test("a code is one image with the name of its label", () => {
    const code = drawn({ className: "border", id: "docs" });

    expect(code.role).toBe("img");
    expect(code.getAttribute("aria-label")).toBe("Opens the docs");
    expect(code.className).toContain("border");
    expect(code.id).toBe("docs");
    expect(code.querySelector("[data-slot=qr-code-logo]")).toBeNull();
});

test.each([
    [{ "aria-label": "Team page" }, "Team page"],
    [{ "aria-label": "Team page", label: "Docs" }, "Team page"],
    [{}, "QR code"],
])("the code with %j is named %s", (props, name) => {
    const { host } = mount(<QrCode text="a" {...props} />);

    expect(host.querySelector("[role=img]")?.getAttribute("aria-label")).toBe(
        name,
    );
});

test("a logo stands in the middle, and the code can lose more of itself", () => {
    const plain = drawn().querySelector("svg")?.getAttribute("viewBox");
    const code = drawn({ children: <b>S</b> });

    expect(code.querySelector("[data-slot=qr-code-logo]")?.textContent).toBe("S");
    expect(code.querySelector("svg")?.getAttribute("viewBox")).not.toBe(plain);
});

test("a text that does not fit draws nothing", () => {
    expect(drawn({ text: "a".repeat(3000) })).toBeNull();
});

test("a logo behind a condition that is not met leaves no box", () => {
    const { host } = mount(<QrCode text="a">{false}</QrCode>);
    expect(host.querySelector("[data-slot=qr-code-logo]")).toBeNull();
});

test.each([
    ["low", 2953],
    ["medium", 2331],
    ["quartile", 1663],
    ["high", 1273],
] as const)("with %s it holds %i letters", (errorCorrection, most) => {
    expect(drawn({ text: "a".repeat(most), errorCorrection })).not.toBeNull();
    expect(drawn({ text: "a".repeat(most + 1), errorCorrection })).toBeNull();
});

test("a Node with a logo in it can lose as much of itself as in React", () => {
    const made = createPageDocument({
        type: "QrCode",
        props: { text: "https://linen-ui.com" },
        catalog: {
            components: { QrCode: pageComponent(qrCodeDefinition) },
            children: { QrCode: [] },
        },
    });
    const props = made.nodes[made.root]?.props as Partial<QrCodePropsType>;
    const viewBox = (errorCorrection?: "high") =>
        drawn({
            ...props,
            ...(errorCorrection && { errorCorrection }),
            children: <b>S</b>,
        })
            .querySelector("svg")
            ?.getAttribute("viewBox");

    expect(viewBox()).toBe(viewBox("high"));
});
