import { expect, test } from "vitest";
import { searchOptions } from "../search-options.js";

const options = [
    { label: "New file" },
    { label: "Open file", keywords: ["load"] },
    { label: "Café menu", keywords: undefined },
];

test.each([
    ["", ["New file", "Open file", "Café menu"]],
    ["   ", ["New file", "Open file", "Café menu"]],
    ["file", ["New file", "Open file"]],
    ["FILE op", ["Open file"]],
    ["load", ["Open file"]],
    ["cafe", ["Café menu"]],
    ["CAFÉ", ["Café menu"]],
    ["file menu", []],
])("the search %j finds %j in order", (search, labels) => {
    expect(searchOptions(options, search).map(({ label }) => label)).toEqual(
        labels,
    );
});

test("a search in no options finds none", () => {
    expect(searchOptions([], "file")).toEqual([]);
});
