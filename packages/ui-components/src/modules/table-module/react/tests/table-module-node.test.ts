import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import {
    applyBatch,
    createPageDocument,
    pageComponent,
    type PageCatalogType,
} from "linen-ui";
import { expect, test } from "vitest";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { TableModule, type TableModulePropsType } from "../table-module.js";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../../../elements/table/react/table.js";
import {
    tableClassName,
    tableDefinition,
} from "../../../../elements/table/core/table-definition.js";

const comfortable = tableClassName("comfortable");

test("the module lays cells out by the column count", () => {
    const written = renderWithoutSlots(
        createElement(
            Table,
            null,
            createElement(TableCaption, null, "Team"),
            createElement(
                TableHeader,
                null,
                createElement(
                    TableRow,
                    null,
                    createElement(TableHead, null, "Name"),
                    createElement(TableHead, null, "Role"),
                ),
            ),
            createElement(
                TableBody,
                null,
                createElement(
                    TableRow,
                    null,
                    createElement(TableCell, null, "Ada"),
                    createElement(TableCell, null, "Owner"),
                ),
                createElement(
                    TableRow,
                    null,
                    createElement(TableCell, null, "Grace"),
                    createElement(TableCell, null, "Editor"),
                ),
            ),
        ),
    );

    expect(
        renderWithoutSlots(
            createElement(TableModule, {
                caption: "Team",
                columns: ["Name", "Role"],
                rows: ["Ada", "Owner", "Grace", "Editor"],
            }),
        ),
    ).toBe(written);

    /** How many cells each body row has. */
    const widths = (columns: string[], rows: string[]): number[] =>
        renderWithoutSlots(createElement(TableModule, { columns, rows }))
            .split("<tbody")[1]!
            .split("<tr")
            .slice(1)
            .map((row) => row.split("<td").length - 1);

    expect(widths(["Name"], ["Ada", "Lovelace"])).toEqual([1, 1]);
    // With no columns each cell is a row, and a short last row stays short.
    expect(widths([], ["Ada", "Lovelace"])).toEqual([1, 1]);
    expect(widths(["Name", "Role"], ["Ada", "Owner", "Lin"])).toEqual([2, 1]);

    const headerOnly = renderWithoutSlots(
        createElement(TableModule, { columns: ["Name"] }),
    );

    expect(headerOnly).toContain("<thead");
    expect(headerOnly).not.toContain("<tbody");
    expect(headerOnly).not.toContain("<caption");

    const noHeader = renderWithoutSlots(
        createElement(TableModule, { rows: ["Ada"] }),
    );

    expect(noHeader).not.toContain("<thead");
    expect(noHeader).toContain("<td");

    expect(renderWithoutSlots(createElement(TableModule))).toBe(
        `<div class="${comfortable}"><table class="w-full border-collapse"></table></div>`,
    );
});

test("a Table Node renders the same markup as the hand-written JSX", () => {
    const catalog: PageCatalogType = {
        components: { Table: pageComponent(tableDefinition) },
        children: { Table: [] },
    };

    const registry: PageRegistryType = {
        Table(props) {
            return createElement(TableModule, props as TableModulePropsType);
        },
    };

    const page = createPageDocument({
        type: "Table",
        props: {
            caption: "Team",
            columns: ["Name", "Role"],
            rows: ["Ada", "Owner"],
            density: "compact",
        },
        catalog,
    });

    const rendered = renderWithoutSlots(
        renderPage({ document: page, registry }).element,
    );

    const written = renderWithoutSlots(
        createElement(
            "div",
            { "data-ui-node": page.root, style: { display: "contents" } },
            createElement(
                Table,
                { density: "compact" },
                createElement(TableCaption, null, "Team"),
                createElement(
                    TableHeader,
                    null,
                    createElement(
                        TableRow,
                        null,
                        createElement(TableHead, null, "Name"),
                        createElement(TableHead, null, "Role"),
                    ),
                ),
                createElement(
                    TableBody,
                    null,
                    createElement(
                        TableRow,
                        null,
                        createElement(TableCell, null, "Ada"),
                        createElement(TableCell, null, "Owner"),
                    ),
                ),
            ),
        ),
    );

    expect(rendered).toBe(written);

    const wrongDensity = applyBatch({
        document: page,
        batch: [{ op: "update", id: page.root, props: { density: "wide" } }],
        catalog,
    });

    expect(wrongDensity.result.ok).toBe(false);
});

test("the Props of each Part reach it", () => {
    const html = renderWithoutSlots(
        createElement(TableModule, {
            caption: "Team",
            columns: ["Name"],
            rows: ["Ada", "Grace"],
            captionProps: { id: "name" },
            headerProps: { id: "top" },
            bodyProps: { id: "people" },
            rowProps: { title: "person" },
        }),
    );

    expect(html).toContain('<caption id="name"');
    expect(html).toContain('<thead id="top"');
    expect(html).toContain('<tbody id="people"');
    expect(html.match(/<tr title="person"/g)).toHaveLength(2);
});
