import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import {
    conformanceOf,
    applyBatch,
    createPageDocument,
    pageComponent,
} from "linen-ui";
import type { PageCatalogType } from "linen-ui";
import { expect, test } from "vitest";
import { renderPage } from "linen-ui/react";
import type { PageRegistryType } from "linen-ui/react";
import { Button } from "../../../button/react/button.js";
import type { ButtonPropsType } from "../../../button/react/button.js";
import { buttonDefinition } from "../../../button/core/button-definition.js";
import { buttonGroupDefinition } from "../../core/button-group-definition.js";
import { ButtonGroup } from "../button-group.js";
import type { ButtonGroupPropsType } from "../button-group.js";

test("a ButtonGroup passes conformance, and the Buttons inside it still press", () => {
    let presses = 0;
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(
                ButtonGroup,
                { "aria-label": "Range" },
                createElement(Button, {
                    label: "Day",
                    onClick() {
                        presses += 1;
                    },
                }),
                createElement(Button, {
                    label: "Week",
                    onClick() {
                        presses += 1;
                    },
                }),
            ),
        );
    });

    try {
        expect(
            conformanceOf(buttonGroupDefinition).run({ root: host }),
        ).toEqual([]);
        const buttons = host.querySelectorAll("button");
        expect(buttons).toHaveLength(2);
        buttons[0]?.click();
        buttons[1]?.click();
        expect(presses).toBe(2);
    } finally {
        root.unmount();
        host.remove();
    }
});

test("Buttons in a ButtonGroup Node still press", () => {
    const presses: string[] = [];
    const catalog: PageCatalogType = {
        components: {
            ButtonGroup: pageComponent(buttonGroupDefinition),
            Button: pageComponent(buttonDefinition),
        },
        children: { ButtonGroup: ["Button"], Button: [] },
    };

    const registry: PageRegistryType = {
        ButtonGroup(props) {
            return createElement(ButtonGroup, props as ButtonGroupPropsType);
        },
        Button(props) {
            const label = String(props["label"]);
            return createElement(Button, {
                ...(props as ButtonPropsType),
                onClick() {
                    presses.push(label);
                },
            });
        },
    };

    const page = createPageDocument({
        type: "ButtonGroup",
        props: { label: "Range" },
        catalog,
    });

    const added = applyBatch({
        document: page,
        batch: [
            {
                op: "add",
                parent: page.root,
                index: 0,
                type: "Button",
                props: { label: "Day" },
                id: "n2",
            },
            {
                op: "add",
                parent: page.root,
                index: 1,
                type: "Button",
                props: { label: "Week" },
                id: "n3",
            },
        ],
        catalog,
    });

    expect(added.result.ok).toBe(true);

    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(renderPage({ document: added.document, registry }).element);
    });

    try {
        const buttons = host.querySelectorAll("button");
        expect(buttons).toHaveLength(2);
        buttons[0]?.click();
        buttons[1]?.click();
        expect(presses).toEqual(["Day", "Week"]);
    } finally {
        root.unmount();
        host.remove();
    }
});
