import { createElement, type ReactElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import { conformanceOf } from "linen-ui";
import {
    loaderDefinition,
    resizableDefinition,
    selectionAreaDefinition,
    timerDefinition,
} from "../../core.js";
import { Loader } from "../../elements/loader/react/loader.js";
import { ResizableModule } from "../../modules/resizable-module/react/resizable-module.js";
import {
    SelectionArea,
    SelectionAreaItem,
} from "../../elements/selection-area/react/selection-area.js";
import { Timer } from "../../elements/timer/react/timer.js";

test.each([
    [loaderDefinition, createElement(Loader)],
    [
        resizableDefinition,
        createElement(ResizableModule, {
            label: "Resize",
            children: ["One", "Two"],
        }),
    ],
    [
        selectionAreaDefinition,
        createElement(
            SelectionArea,
            { label: "Files", picked: [], onPickedChange: () => undefined },
            createElement(SelectionAreaItem, { id: "a" }, "A"),
        ),
    ],
    [timerDefinition, createElement(Timer, { endsAt: "2999-01-01T00:00:00Z" })],
] as const)(
    "$name passes its conformance suite",
    (definition, element: ReactElement) => {
        const host = document.createElement("div");
        document.body.append(host);
        const root = createRoot(host);
        const suite = conformanceOf(definition);

        try {
            // The suite of a Definition whose Parts need no role and no name
            // finds nothing on an empty page either, so it would prove nothing.
            expect(suite.run({ root: host })).not.toEqual([]);

            flushSync(() => {
                root.render(element);
            });
            expect(suite.run({ root: host })).toEqual([]);
        } finally {
            root.unmount();
            host.remove();
        }
    },
);
