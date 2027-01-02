import { expect, test } from "vitest";
import { defineComponent } from "../define-component.js";
import { missingPartComponents } from "../part-components.js";

const dialog = defineComponent({
    name: "Dialog",
    description: "Asks for a decision.",
    pattern: "dialog",
    parts: {
        trigger: { element: "button" },
        content: { element: "dialog", role: "dialog", nameRequired: true },
        title: { element: "h2" },
        description: { element: "p" },
        close: { element: "button" },
    },
    props: { title: { type: "text", required: true } },
    classes: {},
});

const button = defineComponent({
    name: "Button",
    description: "Starts an action.",
    pattern: "button",
    parts: { root: { element: "button", role: "button", nameRequired: true } },
    props: { label: { type: "text", required: true } },
    classes: {},
});

const dialogNames = [
    "Dialog",
    "DialogTrigger",
    "DialogContent",
    "DialogTitle",
    "DialogDescription",
    "DialogClose",
];

test("a layer that lacks one Part's component gets that name back", () => {
    const withoutClose = dialogNames.filter((name) => name !== "DialogClose");

    expect(missingPartComponents(dialog, withoutClose)).toEqual([
        "DialogClose",
    ]);
});

test("a complete list has nothing missing, whatever else it exports", () => {
    expect(missingPartComponents(dialog, dialogNames)).toEqual([]);
    expect(
        missingPartComponents(dialog, new Set([...dialogNames, "Button"])),
    ).toEqual([]);
});

const card = defineComponent({
    name: "Card",
    description: "Groups related content.",
    pattern: "static",
    parts: { root: { element: "div" }, title: { element: "h3" } },
    props: {},
    classes: {},
});

test("the Part named root is the component with the plain name", () => {
    expect(missingPartComponents(card, ["Card", "CardTitle"])).toEqual([]);
    expect(missingPartComponents(card, ["CardRoot", "CardTitle"])).toEqual([
        "Card",
    ]);
});

test("a Component with one Part needs only its name", () => {
    expect(missingPartComponents(button, ["Button"])).toEqual([]);
    expect(missingPartComponents(button, ["ButtonRoot"])).toEqual(["Button"]);
    expect(missingPartComponents(button, [])).toEqual(["Button"]);
});

test("an empty list misses the Component and every Part, in order", () => {
    expect(missingPartComponents(dialog, [])).toEqual(dialogNames);
});
