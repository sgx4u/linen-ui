/** An effect that an element has when it is named. */

import { isQuiet } from "./surface.js";

/** How many pieces fly from one press. */
const pieces = 60;
/** The colors of the theme they have, by the number of the tone. */
const tones = [2, 4, 6, 7, 8, 9, 10];
/** The forms of the pieces: a strip, a dot and a curl. */
const forms = [
    "width:8px;height:14px;border-radius:1px;background:linear-gradient(#fff6,#0003),currentColor",
    "width:9px;height:9px;border-radius:50%;background:currentColor",
    "width:18px;height:16px;border-radius:50%;border:solid transparent;border-top-color:currentColor",
];
/** The moments of a flight, from 0 to 1. */
const moments = Array.from({ length: 21 }, (_, index) => index / 20);

/** Gives a number between two others by chance. */
const between = (low: number, high: number): number =>
    low + Math.random() * (high - low);

/**
 * Throws paper in the colors of the theme up from the place of each press. It
 * tumbles, slows down in the air and flutters to the ground, above all of the page.
 * A disabled or busy element throws none, nor one whose reader asks for reduced
 * motion. Returns how to stop.
 *
 * @example
 * const stop = confetti(button);
 */
export function confetti(element: HTMLElement): () => void {
    /** Throws the pieces of one press, and takes them away at the end. */
    const press = ({ clientX, clientY }: PointerEvent): void => {
        if (isQuiet(element)) return;

        // In the top layer no box cuts them off, and the page gets no wider.
        const layer = document.createElement("span");
        layer.ariaHidden = "true";
        layer.popover = "manual";
        layer.style.cssText = "all:unset;position:fixed;inset:0;overflow:hidden;pointer-events:none";
        element.append(layer);
        layer.showPopover();

        for (let index = 0; index < pieces; index += 1) {
            const piece = document.createElement("span");
            piece.style.cssText = `position:absolute;box-sizing:border-box;left:${String(clientX - 4)}px;top:${String(clientY - 6)}px;color:var(--tone-${String(tones[index % tones.length])});${String(forms[index % forms.length])}`;
            layer.append(piece);

            const angle = between(-1.1, 1.1);
            const speed = between(70, 320);
            const fall = between(180, 320);
            const sway = between(-18, 18);
            const spin = between(-1, 1);
            piece.animate(
                {
                    translate: moments.map((moment) => {
                        // The air stops the throw, and the weight takes over.
                        const thrown = speed * (1 - Math.exp(-6 * moment));
                        const x =
                            Math.sin(angle) * thrown +
                            sway * moment * Math.sin(moment * 11 + index);
                        const y =
                            fall * moment ** 1.7 - Math.cos(angle) * thrown;

                        return `${x.toFixed(1)}px ${y.toFixed(1)}px`;
                    }),
                    rotate: [0, 1].map(
                        (end) =>
                            `1 ${spin.toFixed(2)} .4 ${String(index * 40 + end * 1100)}deg`,
                    ),
                    opacity: [1, 1, 1, 0],
                },
                between(1500, 2400),
            ).onfinish = () => {
                piece.remove();
                if (!layer.hasChildNodes()) layer.remove();
            };
        }
    };
    element.addEventListener("pointerdown", press);

    return () => {
        element.removeEventListener("pointerdown", press);
    };
}
