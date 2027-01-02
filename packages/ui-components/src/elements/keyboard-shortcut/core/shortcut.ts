/**
 * Shortcut runs an action when a key combination is pressed anywhere on
 * the page, and gives the key names a hint shows. Importing this module
 * does no work.
 */

import {
    isComposingKey,
    isPreventedByPage,
    matchesKey,
    preventAsBehavior,
} from "linen-ui";

const typingTypes =
    /^(text|search|url|tel|email|password|number|date|datetime-local|month|week|time)$/;

/**
 * True when the event started in something that takes typing: an editable
 * element, a `textarea`, a `select`, or an `input` that takes text.
 */
function isInField(event: Event): boolean {
    const target = event.composedPath()[0] as HTMLInputElement;

    return (
        target.isContentEditable ||
        target.matches?.("textarea, select") ||
        typingTypes.test(target.type)
    );
}

/** On `apple`, `mod` is Command. On `other`, it is Control. */
export type ShortcutPlatformType = "apple" | "other";

/** The names a combination can use before its key. */
const modifierNames = ["mod", "ctrl", "alt", "shift", "meta"];

/** Short key names, and the `KeyboardEvent.key` each stands for. */
const keyAliases: Readonly<Record<string, string>> = {
    esc: "escape",
    space: " ",
    up: "arrowup",
    down: "arrowdown",
    left: "arrowleft",
    right: "arrowright",
    plus: "+",
};

/** Keys that a control with focus acts on: to press it, or to move in it. */
const pressKeys = ["enter", " "];
const moveKeys = [
    "arrowup",
    "arrowdown",
    "arrowleft",
    "arrowright",
    "home",
    "end",
    "pageup",
    "pagedown",
];

/** Controls that are only pressed, so the keys that move are free. */
const pressOnlySelector = 'button:not([role]), a:not([role]), summary, [role="button"], [role="link"], [role="checkbox"], [role="switch"], [type="checkbox"], input:is([type="button"], [type="submit"], [type="reset"])';

/** The text a hint shows for each modifier, per platform. */
const modifierLabels: Readonly<
    Record<ShortcutPlatformType, Readonly<Record<string, string>>>
> = {
    apple: { mod: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧", meta: "⌘" },
    other: {
        mod: "Ctrl",
        ctrl: "Ctrl",
        alt: "Alt",
        shift: "Shift",
        meta: "Meta",
    },
};

/** The text a hint shows for keys not shown as their upper case name. */
const keyLabels: Readonly<Record<string, string>> = {
    escape: "Esc",
    " ": "Space",
    enter: "↵",
    backspace: "⌫",
    delete: "Del",
    tab: "Tab",
    home: "Home",
    end: "End",
    pageup: "Page Up",
    pagedown: "Page Down",
    arrowup: "↑",
    arrowdown: "↓",
    arrowleft: "←",
    arrowright: "→",
};

/**
 * Reads the platform from `navigator`: `apple` for a Mac, iPhone, iPad or
 * iPod, else `other`. On the server it is `other`.
 *
 * @example
 * shortcutKeyLabels("mod+k", shortcutPlatform());
 * @see {@link shortcutKeyLabels} Gives the key names for a platform.
 */
export function shortcutPlatform(): ShortcutPlatformType {
    if (typeof document === "undefined") return "other";

    return /mac|iphone|ipad|ipod/i.test(navigator.platform) ? "apple" : "other";
}

/**
 * Gives the key names to show for a combination: `mod+k` is `⌘` and `K` on
 * `apple`, and `Ctrl` and `K` on `other`.
 *
 * @returns The modifiers in the order written, then the key.
 * @throws {Error} When the combination is not valid.
 * @example
 * shortcutKeyLabels("mod+shift+esc", "other"); // ["Ctrl", "Shift", "Esc"]
 * @see {@link bindShortcut} Listens for the combination.
 */
export function shortcutKeyLabels(
    keys: string,
    platform: ShortcutPlatformType,
): readonly string[] {
    const { names, key } = parseShortcut(keys);

    return [
        ...names.map((name) => modifierLabels[platform][name] as string),
        keyLabels[key] ?? key.toUpperCase(),
    ];
}

/** The names `aria-keyshortcuts` has for each modifier but `mod`. */
const ariaModifiers: Readonly<Record<string, string>> = {
    ctrl: "Control",
    alt: "Alt",
    shift: "Shift",
    meta: "Meta",
};

/** The names of keys that are more than their own with an upper case start. */
const ariaKeys: Readonly<Record<string, string>> = {
    " ": "Space",
    "+": "Plus",
    arrowup: "ArrowUp",
    arrowdown: "ArrowDown",
    arrowleft: "ArrowLeft",
    arrowright: "ArrowRight",
    pageup: "PageUp",
    pagedown: "PageDown",
};

/**
 * Gives a combination as `aria-keyshortcuts` has it, for a screen reader.
 *
 * @throws {Error} When the combination is not valid.
 * @example
 * shortcutAriaKeys("mod+k", "apple"); // "Meta+K"
 * @see {@link shortcutKeyLabels} Gives the names a hint shows.
 */
export function shortcutAriaKeys(
    keys: string,
    platform: ShortcutPlatformType,
): string {
    const { names, key } = parseShortcut(keys);
    const mod = platform === "apple" ? "meta" : "ctrl";

    return [
        // `mod+ctrl` is one modifier off Apple.
        ...new Set(
            names.map((name) => ariaModifiers[name === "mod" ? mod : name]),
        ),
        ariaKeys[key] ?? key.charAt(0).toUpperCase() + key.slice(1),
    ].join("+");
}

/**
 * Runs an action when a key combination is pressed anywhere on the page.
 *
 * The combination is modifiers, then one key: a character, a
 * `KeyboardEvent.key` name such as `enter`, or `esc`, `space`, `up`, `down`,
 * `left`, `right` or `plus`. The modifiers must match exactly, except that
 * Shift or AltGr may be held for a symbol such as `?`. With `shift`, write the
 * symbol it types, as in `mod+shift+>`. A letter or a digit is also known by its
 * place on the keyboard, for a layout of another script and for Option, which
 * changes the character. It is not when the key there types another letter from
 * A to Z or a digit, nor, for a letter, an ASCII mark, as Option and L type `@`
 * on a German Mac. A field that has focus keeps its keys, and any other control
 * keeps Enter, Space and the keys that move in it, such as the
 * arrows of a slider, when they are pressed without Control, Alt or Command.
 * `allowInFields` takes them all. A key that something on the page used, and so
 * prevented, runs no shortcut. The browser's own action for a matched key is
 * prevented, and a key held down runs `onShortcut` once.
 *
 * @returns A function that stops listening.
 * @throws {Error} When the combination is not valid.
 * @decision A key whose `keydown` is already prevented runs no shortcut, also with
 * `allowInFields`, so one key does one thing; an Escape that closes a layer of
 * Dismiss, or a key another shortcut took, still runs it.
 * @example
 * const stop = bindShortcut({ keys: "mod+k", onShortcut: () => input.focus() });
 * @see {@link shortcutKeyLabels} Gives the names a hint shows.
 */
export function bindShortcut(input: {
    /** The combination, such as `mod+k`; `mod` follows the platform. */
    readonly keys: string;
    /** Runs on the combination. */
    readonly onShortcut: () => void;
    /**
     * Also runs while a text field, `select` or editable element has focus, and
     * on a key that the control with focus acts on, unless it prevented the key.
     *
     * @defaultValue `false`
     */
    readonly allowInFields?: boolean;
    /**
     * Read at each press of the combination. While it gives false nothing runs
     * and the page keeps the key. Left out, the shortcut always runs.
     */
    readonly isEnabled?: () => boolean;
}): () => void {
    const { names, key } = parseShortcut(input.keys);
    const modKey = shortcutPlatform() === "apple" ? "meta" : "ctrl";
    const wanted = new Set(
        names.map((name) => (name === "mod" ? modKey : name)),
    );
    // Shift is part of typing a symbol such as `?`, on some layouts only.
    const isSymbol = /^[^\p{L}\p{N}\s]$/u.test(key);
    const isBare = !["ctrl", "alt", "meta"].some((name) => wanted.has(name));

    /** Runs the action when the key and modifiers match. */
    const onKeyDown = (event: KeyboardEvent): void => {
        if (isComposingKey(event) || isPreventedByPage(event)) return;
        // AltGr, which some layouts type a symbol with, reads as Control and Alt.
        // The keydown a browser sends when it fills a field in has no modifiers.
        const typesWithAltGr =
            isSymbol &&
            (event.ctrlKey || event.altKey) &&
            event.getModifierState("AltGraph");
        if (
            (event.ctrlKey && !typesWithAltGr) !== wanted.has("ctrl") ||
            (event.altKey && !typesWithAltGr) !== wanted.has("alt") ||
            event.metaKey !== wanted.has("meta") ||
            (wanted.has("shift")
                ? !event.shiftKey
                : event.shiftKey && !isSymbol)
        ) {
            return;
        }
        if (!matchesKey(event, key)) return;
        if (
            input.allowInFields !== true &&
            (isInField(event) || (isBare && isKeyOfControl(event, key)))
        ) {
            return;
        }
        if (input.isEnabled?.() === false) return;

        preventAsBehavior(event);
        if (!event.repeat) input.onShortcut();
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
        document.removeEventListener("keydown", onKeyDown);
    };
}

/**
 * What is no control though it can have focus: the page, and a part of it that
 * only a script focuses, such as `main` after a skip link. A control of a group,
 * or a menu a script opens, has such a `tabindex` too.
 */
const notControlSelector = 'html, body, [tabindex="-1"]:is(:not(button, a, input, summary, td, th, tr, [role]), [role="main"], [role="region"], [role="dialog"], [role="alertdialog"], [role="document"])';

/** Whether the control that has focus acts on `key` itself. */
function isKeyOfControl(event: KeyboardEvent, key: string): boolean {
    const target = event.composedPath()[0];
    if (!(target instanceof Element) || target.matches(notControlSelector))
        return false;

    return (
        pressKeys.includes(key) ||
        (moveKeys.includes(key) && !target.matches(pressOnlySelector))
    );
}

/**
 * Splits a combination into its modifiers and its key, and throws when it
 * is not valid.
 */
function parseShortcut(keys: string): {
    /** The modifiers, in the order written. */
    readonly names: string[];
    /** The key in lower case, with a short name replaced. */
    readonly key: string;
} {
    const names = keys.toLowerCase().split("+");
    const key = names.pop() as string;

    if (
        key === "" ||
        modifierNames.includes(key) ||
        names.some((name) => !modifierNames.includes(name))
    ) {
        throw new Error(
            `Shortcut "${keys}" is not modifiers and one key, such as "mod+k".`,
        );
    }

    return { names, key: keyAliases[key] ?? key };
}
