/** The Reveal's Definition: content that comes in as it is scrolled into view. */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Reveal's `effect` Prop. */
export type RevealEffectType =
    "fade" | "up" | "down" | "start" | "end" | "zoom" | "blur";

/**
 * What the content comes from. The sides follow the direction of the page. It
 * moves by no more than half of itself, so a small one stays in view in a box
 * that hides what is outside.
 */
export const revealFrames: Readonly<Record<RevealEffectType, Keyframe>> = {
    fade: {},
    up: { translate: "0 min(2rem, 50%)" },
    down: { translate: "0 max(-2rem, -50%)" },
    start: { translate: "max(-2rem, -50%) 0" },
    end: { translate: "min(2rem, 50%) 0" },
    zoom: { scale: "0.9" },
    blur: { filter: "blur(12px)" },
};

/** The Props of the Reveal: the source of their values and defaults. */
export const revealProps = {
    effect: {
        type: "enum",
        values: Object.keys(revealFrames) as RevealEffectType[],
        default: "up",
    },
    delay: { type: "number", min: 0, default: 0 },
    duration: { type: "number", min: 0, default: 600 },
    stagger: { type: "number", min: 0, default: 0 },
    once: { type: "boolean", default: true },
} as const;

/** The Reveal: brings its content in as it is scrolled into view. */
export const revealDefinition: ComponentDefinitionType<typeof revealProps> =
    /* @__PURE__ */ defineComponent({
        name: "Reveal",
        description: "Brings its content in as it is scrolled into view.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: "any",
        props: revealProps,
        classes: {},
    });
