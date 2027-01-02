import { expect, test } from "vitest";
import {
    treeSelectDefinition,
    treeSelectPartClassName,
} from "../tree-select-definition.js";
import {
    ancestorsOf,
    checkStateOf,
    leafValues,
    searchTree,
    toggleLeaves,
} from "../tree.js";
import fixture from "./tree-select.fixture.json" with { type: "json" };

type ItemType = {
    readonly value: string;
    readonly label: string;
    readonly disabled?: boolean;
    readonly children?: readonly ItemType[];
};

const save: ItemType = { value: "save", label: "Save", disabled: true };
const forms: ItemType = {
    value: "forms",
    label: "Forms",
    children: [{ value: "input", label: "Input" }, save],
};
const items: readonly ItemType[] = [forms, { value: "card", label: "Card" }];

test("the generated schema matches the Definition", () => {
    expect(treeSelectDefinition.schema).toEqual(fixture.schema);
    expect(treeSelectPartClassName("content")).toContain("open:flex");
});

test("leaves are checked together, and a disabled one is left as it is", () => {
    expect(leafValues(forms)).toEqual(["input", "save"]);
    expect(leafValues(forms, true)).toEqual(["input"]);
    expect(checkStateOf(forms, new Set())).toBe(false);
    expect(checkStateOf(forms, new Set(["input"]))).toBe(true);
    expect(checkStateOf(save, new Set())).toBe(false);
    expect(checkStateOf(forms, new Set(["save"]))).toBe("mixed");
    expect(checkStateOf(forms, new Set(["input", "save"]))).toBe(true);
    expect(toggleLeaves(forms, ["card"])).toEqual(["card", "input"]);
    expect(toggleLeaves(forms, ["card", "input"])).toEqual(["card"]);
});

test("an item with no enabled leaf changes nothing", () => {
    const chosen: readonly string[] = ["save"];

    // The same list, so that no value is asked for.
    expect(
        toggleLeaves<ItemType>(
            { value: "off", label: "Off", children: [save] },
            chosen,
        ),
    ).toBe(chosen);
});

test("a search keeps the items around a match and says which to open", () => {
    expect(ancestorsOf(items, ["input", "card", "none"])).toEqual(["forms"]);
    expect(searchTree(items, " INP ")).toMatchObject({
        items: [{ ...forms, children: [{ value: "input" }] }],
        open: ["forms"],
    });
    expect(searchTree(items, "forms")).toMatchObject({
        items: [forms],
        open: [],
    });
    expect(searchTree(items, "zz").items).toEqual([]);
});
