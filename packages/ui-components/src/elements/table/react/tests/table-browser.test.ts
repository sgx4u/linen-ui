import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { expect, test } from "vitest";
import { TableModule } from "../../../../modules/table-module/react/table-module.js";
import { conformanceOf } from "linen-ui";
import { tableDefinition } from "../../core/table-definition.js";
test("a Table passes the static conformance suite", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    flushSync(() => {
        root.render(
            createElement(TableModule, {
                caption: "Team",
                columns: ["Name"],
                rows: ["Ada"],
                density: "compact",
            }),
        );
    });

    try {
        expect(conformanceOf(tableDefinition).run({ root: host })).toEqual([]);
        expect(host.querySelector("table")).not.toBeNull();
        expect(host.querySelector("th")?.getAttribute("scope")).toBe("col");
        expect(host.querySelectorAll("th")).toHaveLength(1);
    } finally {
        root.unmount();
        host.remove();
    }
});
