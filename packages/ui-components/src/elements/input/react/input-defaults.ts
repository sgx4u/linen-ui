/**
 * The Props of a Part that looks like an Input and has defaults of its own. Each
 * takes the place of the Prop of the Input, so that its comment says the default
 * the Part has.
 */

import type {
    InputSizeType,
    InputVariantType,
} from "../core/input-definition.js";

/** The `variant` of a Part that looks like a `ghost` Input. */
export type GhostInputType = {
    /**
     * The look, one of those of an Input.
     * @defaultValue `"ghost"`
     */
    readonly variant?: InputVariantType | undefined;
};

/** The `size` of a Part that is as small as a small Input. */
export type SmallInputType = {
    /**
     * The size, one of those of an Input.
     * @defaultValue `"sm"`
     */
    readonly size?: InputSizeType | undefined;
};
