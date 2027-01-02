import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { DataTable } from "../data-table.js";
import { useDataTable } from "../use-data-table.js";

/** Four wide columns, the first one pinned, in a narrow place. */
function Wide({ dir }: { readonly dir: "rtl" | undefined }): ReactElement {
    const table = useDataTable({
        rows: [{ id: "button" }],
        idOf: (row) => row.id,
        columns: ["a", "b", "c", "d"].map((id) => ({
            id,
            header: id,
            text: () => id,
            width: 150,
            pin: id === "a" ? ("start" as const) : undefined,
        })),
    });

    return (
        <div dir={dir} style={{ width: 400 }}>
            <DataTable
                table={table}
                caption="Components"
                scrollHint
                className="custom"
                style={{ marginTop: 7 }}
            />
        </div>
    );
}

const find = (slot: string): HTMLElement =>
    document.querySelector(`[data-slot=${slot}]`) as HTMLElement;

for (const dir of [undefined, "rtl"] as const) {
    test(`the fades of a DataTable leave its pinned column free${dir ? " in a right-to-left page" : ""}`, async () => {
        mount(<Wide dir={dir} />);
        await stylePage();
        await expect.poll(() => find("scroll-area-hint")).not.toBeNull();

        const box = find("data-table");
        const frame = find("data-table-frame");
        expect(frame.className).toContain("custom");
        expect(frame.style.marginTop).toBe("7px");
        expect(box.style.marginTop).toBe("");

        box.scrollLeft = dir === "rtl" ? -60 : 60;
        await expect
            .poll(
                () =>
                    document.querySelectorAll("[data-slot=scroll-area-hint]")
                        .length,
            )
            .toBe(2);
        const pinned = find("data-table-head").getBoundingClientRect();
        const fades = find("scroll-area-hints").getBoundingClientRect();
        const gap =
            dir === "rtl"
                ? pinned.left - fades.right
                : fades.left - pinned.right;
        expect(Math.abs(gap)).toBeLessThan(1);
    });
}
