import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { DataTable } from "../data-table.js";
import { useDataTable } from "../use-data-table.js";

/** A button in each cell of wide columns, with one pinned to each side. */
function Wide({ scrollHint }: { readonly scrollHint: boolean }): ReactElement {
    const pins: Readonly<Record<string, "start" | "end">> = {
        a: "start",
        e: "end",
    };
    const table = useDataTable({
        rows: [{ id: "button" }],
        idOf: (row) => row.id,
        columns: ["a", "b", "c", "d", "e"].map((id) => ({
            id,
            header: id,
            draw: () => <button>Edit {id}</button>,
            width: id in pins ? 120 : 200,
            pin: pins[id],
        })),
    });

    return <DataTable table={table} caption="Wide" scrollHint={scrollHint} />;
}

/** Tells whether the middle of the focused button is what the eye sees there. */
function isFocusSeen(): boolean {
    const button = document.activeElement as Element;
    const { left, top, width, height } = button.getBoundingClientRect();

    return (
        document.elementFromPoint(left + width / 2, top + height / 2) === button
    );
}

test.each([
    ["ltr", false],
    ["ltr", true],
    ["rtl", false],
    ["rtl", true],
] as const)(
    "no pinned column covers the focus in a page of %s, with scrollHint %s",
    async (dir, scrollHint) => {
        const { host } = mount(
            <div dir={dir} style={{ width: 380 }}>
                <Wide scrollHint={scrollHint} />
            </div>,
        );
        await stylePage();
        const buttons = [...host.querySelectorAll<HTMLElement>("td button")];
        buttons[0]?.focus();

        for (const at of [1, 2, 3, 4, 3, 2, 1, 0]) {
            const shift =
                buttons.indexOf(document.activeElement as HTMLElement) > at;
            await userEvent.tab({ shift });
            expect(document.activeElement).toBe(buttons[at]);
            await expect.poll(isFocusSeen).toBe(true);
        }
    },
);
