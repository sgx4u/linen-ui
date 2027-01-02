import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, onTestFinished, test } from "vitest";
import { cdp } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { separatorDefinition } from "../../core/separator-definition.js";
import { Separator } from "../separator.js";

test("a Separator passes its conformance suite, and a decorative one is no separator for it", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    /** What the suite finds in a Separator, `decorative` or not. */
    const findings = (decorative: boolean) => {
        flushSync(() => {
            root.render(createElement(Separator, { decorative }));
        });

        return conformanceOf(separatorDefinition).run({ root: host });
    };

    try {
        expect(findings(false)).toEqual([]);
        expect(findings(true)).toEqual([
            {
                code: "wrong-role",
                message: 'Separator: Part "root" needs role "separator".',
            },
        ]);
    } finally {
        root.unmount();
        host.remove();
    }
});

test("a Separator of every variant is drawn in forced colors, which take a gradient away", async () => {
    const { host } = mount(
        (["solid", "dashed", "gradient"] as const).map((variant) =>
            createElement(Separator, { key: variant, variant }),
        ),
    );
    await stylePage();
    const session = cdp() as unknown as {
        send: (method: string, params: object) => Promise<unknown>;
    };
    /** Turns the high contrast of the system on or off. */
    const force = (value: "active" | "none"): Promise<unknown> =>
        session.send("Emulation.setEmulatedMedia", {
            features: [{ name: "forced-colors", value }],
        });
    onTestFinished(async () => {
        await force("none");
    });
    await force("active");

    host.style.color = "CanvasText";
    const text = getComputedStyle(host).color;
    expect(
        [...host.querySelectorAll("[role=separator]")].map(
            (line) => getComputedStyle(line).backgroundColor,
        ),
    ).toEqual([text, text, text]);
});
