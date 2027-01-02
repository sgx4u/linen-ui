import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    DescriptionList,
    DescriptionListDetails,
    DescriptionListItem,
    DescriptionListTerm,
    type DescriptionListPropsType,
} from "../description-list.js";

/** Mounts a list of three pairs in a box of a width. */
function drawn(width: number, props: DescriptionListPropsType = {}) {
    const { host } = mount(
        <div style={{ width }}>
            <DescriptionList {...props}>
                {["Package", "License", "Framework"].map((term) => (
                    <DescriptionListItem key={term}>
                        <DescriptionListTerm>{term}</DescriptionListTerm>
                        <DescriptionListDetails>Value</DescriptionListDetails>
                    </DescriptionListItem>
                ))}
            </DescriptionList>
        </div>,
    );

    return [
        ...host.querySelectorAll<HTMLElement>("[data-slot=description-list-item]"),
    ];
}

test("it is a dl of terms and details", () => {
    const [item] = drawn(600, { className: "max-w-sm", id: "facts" });
    const list = item?.parentElement as HTMLElement;

    expect(list.tagName).toBe("DL");
    expect(list.id).toBe("facts");
    expect(list.className).toContain("max-w-sm");
    expect([...(item?.children ?? [])].map((child) => child.tagName)).toEqual([
        "DT",
        "DD",
    ]);
});

test.each([
    { width: 800, columns: 3, rows: 1 },
    { width: 500, columns: 3, rows: 2 },
    { width: 300, columns: 3, rows: 3 },
] as const)(
    "$columns columns in $width pixels make $rows rows",
    async ({ width, columns, rows }) => {
        const items = drawn(width, { columns, divided: true });
        await stylePage();

        expect(new Set(items.map((item) => item.offsetTop)).size).toBe(rows);
        // The first row has no line over it.
        const lined = items.filter(
            (item) => getComputedStyle(item).borderTopWidth !== "0px",
        );
        expect(lined.length).toBe(
            items.filter((item) => item.offsetTop !== items[0]?.offsetTop)
                .length,
        );
    },
);

test("horizontal puts the details beside the term", async () => {
    const [item] = drawn(600, { orientation: "horizontal" });
    await stylePage();
    const [term, details] = [...(item?.children ?? [])] as HTMLElement[];

    expect(details?.offsetTop).toBe(term?.offsetTop);
    expect(details?.offsetLeft).toBeGreaterThan(term?.offsetLeft ?? 0);
});

test("horizontal puts the details under the term where there is no room", async () => {
    const [item] = drawn(200, { orientation: "horizontal" });
    await stylePage();
    const [term, details] = [...(item?.children ?? [])] as HTMLElement[];

    expect(details?.offsetTop).toBeGreaterThan(term?.offsetTop ?? 0);
    expect(details?.offsetLeft).toBe(term?.offsetLeft);
});
