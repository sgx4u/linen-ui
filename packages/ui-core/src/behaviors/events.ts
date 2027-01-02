/**
 * What a Behavior that hears keys asks of an event, and what keeps two of them
 * from standing in each other's way. Importing this module does no work.
 */

/**
 * True while an input method composes text. Safari sends the keydown that
 * ends a composition after `compositionend`, with `isComposing` false and
 * `keyCode` 229, so both are read.
 *
 * @example
 * if (event.key === "Enter" && !isComposingKey(event)) send();
 */
export function isComposingKey(event: KeyboardEvent): boolean {
    return event.isComposing || event.keyCode === 229;
}

/**
 * The events that Dismiss or a shortcut prevented. The others of these still
 * act on such a key: only one that a widget of the page prevented is taken.
 */
const preventedByBehaviors = new WeakSet<Event>();

/**
 * Prevents the browser's own action for `event`, as Dismiss or a shortcut.
 *
 * @example
 * if (matchesKey(event, "k") && event.ctrlKey) {
 *     preventAsBehavior(event);
 *     openSearch();
 * }
 * @see {@link isPreventedByPage} Is false for an event prevented this way.
 */
export function preventAsBehavior(event: Event): void {
    if (!event.defaultPrevented) preventedByBehaviors.add(event);
    event.preventDefault();
}

/**
 * True when something other than Dismiss or a shortcut prevented `event`.
 *
 * @example
 * // A widget of the page already used this key.
 * if (isPreventedByPage(event)) return;
 * @see {@link preventAsBehavior} Prevents an event as a shortcut.
 */
export function isPreventedByPage(event: Event): boolean {
    return event.defaultPrevented && !preventedByBehaviors.has(event);
}

/**
 * True when the event is for `key`, a `KeyboardEvent.key` in lower case.
 *
 * A letter or a digit is also known by its place on the keyboard, for a
 * layout that types another script and for Option and Shift, which change
 * the character. It is not when the key typed another letter from A to Z or a
 * digit, nor, for a letter, an ASCII mark such as a comma: that is another key
 * of the layout. The `keydown` a browser sends as it fills a field in has no
 * key, and is for none.
 *
 * @example
 * // Ctrl and the key of K, also on a Russian layout, which types "л" there.
 * if (event.ctrlKey && matchesKey(event, "k")) openSearch();
 */
export function matchesKey(event: KeyboardEvent, key: string): boolean {
    const typed = String(event.key).toLowerCase();
    if (typed === key) return true;

    const place = /^(?:Key|Digit)(.)$/.exec(event.code)?.[1]?.toLowerCase();
    const others = /^[a-z]$/.test(key) ? /^[!-~]$/ : /^[a-z0-9]$/;

    return place === key && !others.test(typed);
}
