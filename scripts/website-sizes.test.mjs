/**
 * Every space and every text size of the website comes from one list, so the
 * pages and the examples stay alike. A place with another value stands below
 * with its reason.
 */

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const APP = new URL("../apps/ui-docs/src/app/", import.meta.url);

/** What a class may end with, by what it sets. */
const SPACES = {
    gap: [0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12],
    other: [0, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16],
};
const TEXTS = ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl"];

/** The places with a value of their own, and why. */
const REASONS = {
    "room for what floats over it, such as a button, a label or a fade": [
        "ActionDialBehaviorDemo",
        "ActionDialVariantsDemo",
        "AutoCompleteDefaultDemo",
        "AutoCompleteServerDemo",
        "BackgroundSectionsDemo",
        "CarouselAutoplayDemo",
        "CommandTabs",
        "DialogDefaultDemo",
        "DialogScrollHintDemo",
        "DrawerNotModalDemo",
        "DrawerScrollableDemo",
        "DrawerSidesDemo",
        "DrawerSnapPointsDemo",
        "FieldDefaultDemo",
        "FloatingActionButtonTopDemo",
        "FloatingActionButtonWordsDemo",
        "FocusTrapFieldDemo",
        "GridSpansDemo",
        "IconPictureDemo",
        "RevealRepeatDemo",
        "SelectionAreaDefaultDemo",
        "SheetDefaultDemo",
        "SheetSidesDemo",
        "SheetSizesDemo",
        "SliderEffectsDemo",
        "SliderValueDemo",
    ],
    "in line with the words or the mark beside it": [
        "AutoScrollerEndReachedDemo",
        "CarouselAlignDemo",
        "CheckboxFormDemo",
        "CollapsibleIconDemo",
        "DialogVariantsDemo",
        "EmojiPickerDefaultDemo",
        "FormListDemo",
        "InlineCitationNumbersDemo",
        "InlineCitationReplyDemo",
        "ListStepsDemo",
        "MessagesScreen",
        "SpeedDemo",
        "calendar.data",
    ],
    "a picture of a page or a thing, drawn small": [
        "ContainerDefaultDemo",
        "ContainerSizesDemo",
        "ContextMenuEffectsDemo",
        "ToolbarVerticalDemo",
    ],
    "the space or the size is what the example shows": [
        "DialogSizesDemo",
        "LoaderSizesDemo",
    ],
    "the edge of the whole page, or the frame around an example": [
        "ExampleFrame",
        "PageFrame",
        "QuickLinks",
    ],
    "a link is only its words here, so 14px puts them as far apart as rows": [
        "Sidebar",
    ],
    "the large letters are the picture of the page": [
        "EmptyPageDemo",
        "error",
        "not-found",
    ],
    "the large letters are the picture of a card of the first page": [
        "colors",
        "dates",
        "numbers",
        "type",
    ],
};
const allowed = new Set(Object.values(REASONS).flat());

const SPACE =
    /(?<![\w-])-?(gap(?:-[xy])?|space-[xy]|[mp](?:[trblxyse]|bs|be)?)-(\d+(?:\.\d+)?|\[[^\]]+\])(?![\w.%/])/g;
const TEXT =
    /(?<![\w-])text-(xxs|xs|sm|base|lg|xl|\dxl|\[\d[^\]]*\])(?![\w-])/g;

/** Gives the classes of a source that are not on the list. */
function findOwn(source) {
    const spaces = [...source.matchAll(SPACE)].filter(
        ([, name, value]) =>
            !SPACES[/^(gap|space)/.test(name) ? "gap" : "other"].includes(
                Number(value),
            ),
    );
    const texts = [...source.matchAll(TEXT)].filter(
        ([, size]) => !TEXTS.includes(size),
    );

    return [...spaces, ...texts].map(([name]) => name);
}

const found = new Map();
for (const file of readdirSync(APP, { recursive: true })) {
    if (!/\.tsx?$/.test(file)) continue;
    const own = findOwn(
        readFileSync(new URL(file.replaceAll("\\", "/"), APP), "utf8"),
    );
    const name = file
        .split(/[\\/]/)
        .at(-1)
        .replace(/\.tsx?$/, "");
    if (own.length > 0) found.set(name, own);
}

test("the website has only the shared spaces and text sizes", () => {
    const odd = [...found].filter(([name]) => !allowed.has(name));

    assert.deepEqual(odd, []);
});

test("every place with a value of its own still has one", () => {
    assert.deepEqual(
        [...allowed].filter((name) => !found.has(name)),
        [],
    );
});
