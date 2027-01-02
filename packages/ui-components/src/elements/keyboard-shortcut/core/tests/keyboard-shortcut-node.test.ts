import { expect, test } from "vitest";
import { createPageDocument, pageCatalog } from "linen-ui";
import { shortcutKeyLabels } from "../shortcut.js";
import {
    keyboardShortcutDefinition,
    keyboardShortcutClassName,
} from "../keyboard-shortcut-definition.js";
import fixture from "./keyboard-shortcut.fixture.json" with { type: "json" };

test("the generated schema matches the Definition", () => {
    expect(keyboardShortcutDefinition.schema).toEqual(fixture.schema);
});

test("a page takes the keys that the shortcut reads, and no others", () => {
    const catalog = pageCatalog([keyboardShortcutDefinition]);
    /** Whether `run` throws. */
    const throws = (run: () => unknown): boolean => {
        try {
            run();
        } catch {
            return true;
        }

        return false;
    };
    const words =
        "mod Ctrl ALT shift meta modal cmd command option win k K esc plus ? /".split(" ");
    const ends = [...words, "", " ", " k", "Ctrl ", "é", "k\n"];
    const texts = ends.flatMap((end) => [
        end,
        ...ends.map((start) => `${start}+${end}`),
        ...words.map((start) => `shift+${start}+${end}`),
        `k ${end}`,
    ]);

    for (const keys of texts) {
        expect(
            throws(() =>
                createPageDocument({
                    type: "KeyboardShortcut",
                    props: { keys },
                    catalog,
                }),
            ),
            JSON.stringify(keys),
        ).toBe(throws(() => shortcutKeyLabels(keys, "other")));
    }
});

test("the keys are one quiet label in the size asked for", () => {
    expect(
        keyboardShortcutClassName({ variant: "plain", size: "sm" }),
    ).toContain("text-xxs");
    expect(keyboardShortcutClassName({ variant: "plain", size: "md" })).toBe("inline-flex items-center font-medium whitespace-nowrap text-muted-foreground *:[font:inherit] text-xs");
});
