/**
 * The Props of a Part that is a Button with defaults of its own. Each takes the
 * place of the Prop of `ButtonPropsType`, so that its comment says the default the
 * Part has.
 */

import type {
    ButtonSizeType,
    ButtonVariantType,
} from "../core/button-definition.js";

/** The `variant` of a Part that is a `ghost` Button. */
export type GhostButtonType = {
    /**
     * The look, one of those of a Button.
     * @defaultValue `"ghost"`
     */
    readonly variant?: ButtonVariantType;
};

/** The `variant` of a Part that is an `outline` Button. */
export type OutlineButtonType = {
    /**
     * The look, one of those of a Button.
     * @defaultValue `"outline"`
     */
    readonly variant?: ButtonVariantType;
};

/** The `size` of a Part that is a small Button. */
export type SmallButtonType = {
    /**
     * The size, one of those of a Button.
     * @defaultValue `"sm"`
     */
    readonly size?: ButtonSizeType;
};

/** The `size` of a Part that is a small square with an icon. */
export type SmallIconButtonType = {
    /**
     * The size, one of those of a Button.
     * @defaultValue `"icon-sm"`
     */
    readonly size?: ButtonSizeType;
};

/** The `size` of a Part that is an icon until it is given words. */
export type IconOrWordsButtonType = {
    /**
     * The size, one of those of a Button.
     * @defaultValue `"icon-sm"`, and `"sm"` with words of your own
     */
    readonly size?: ButtonSizeType;
};

/** The `size` of a Part that is an icon, or a medium Button with words. */
export type IconOrMediumButtonType = {
    /**
     * The size, one of those of a Button.
     * @defaultValue `"icon-sm"`, and `"md"` with words of your own
     */
    readonly size?: ButtonSizeType;
};

/** The `variant` of a Button to a page, which the current page changes. */
export type PageButtonType = {
    /**
     * The look, one of those of a Button.
     * @defaultValue `"ghost"`, and the `variant` of the Pagination for the current page
     */
    readonly variant?: ButtonVariantType;
};

/** The `focusableWhenDisabled` of a Part that its root can disable too. */
export type OwnFocusableButtonType = {
    /**
     * Keeps the Button in the Tab order while it is `disabled`, so that focus is
     * not lost when its own press disables it.
     * A disabled link is out of the Tab order either way.
     * @defaultValue `true`, and `false` when you disable it or the whole Component
     */
    readonly focusableWhenDisabled?: boolean | undefined;
};

/** The `focusableWhenDisabled` of a Part that its own press can disable. */
export type FocusableButtonType = {
    /**
     * Keeps the Button in the Tab order while it is `disabled`, so that focus is
     * not lost when its own press disables it.
     * A disabled link is out of the Tab order either way.
     * @defaultValue `true`
     */
    readonly focusableWhenDisabled?: boolean | undefined;
};
