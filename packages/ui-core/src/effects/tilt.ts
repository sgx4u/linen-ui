/** An effect that an element has when it is named. */

/** How far the element leans at most, in degrees. */
const steepest = 40;
/** How far it leans for each pixel it moves in a frame, in degrees. */
const degreesPerPixel = 3;
/** One frame of a screen that draws 60 a second, in milliseconds. */
const frameTime = 1000 / 60;

/**
 * Leans an element back against the way it moves, by its speed, and lets it swing
 * upright when it rests. It is for something that a field moves, such as the
 * value over the thumb of a Slider, and it starts with the `input` event of that
 * field. The element turns around its own `transform-origin`. It stays upright when
 * the reader asks for reduced motion. Returns how to stop.
 *
 * @example
 * const stop = tilt(value);
 */
export function tilt(element: HTMLElement): () => void {
    let place = 0;
    let time = 0;
    let angle = 0;
    let speed = 0;
    let frame = 0;

    /** Moves the spring on by one frame, and goes on until it rests. */
    const swing = (now: number): void => {
        // The same speed on a screen that draws more often, and no leap after a
        // pause of the page.
        const frames =
            time === 0
                ? 1
                : Math.min(3, Math.max(0.1, (now - time) / frameTime));
        const next = element.offsetLeft + element.offsetTop;
        const lean = ((place - next) / frames) * degreesPerPixel;
        const wanted = Math.max(-steepest, Math.min(steepest, lean));
        speed = (speed + (wanted - angle) * 0.18 * frames) * 0.72 ** frames;
        angle += speed * frames;
        const rests =
            next === place && Math.abs(angle) < 0.1 && Math.abs(speed) < 0.1;
        place = next;
        time = now;

        element.style.rotate = rests ? "" : `${angle.toFixed(2)}deg`;
        frame = rests ? 0 : requestAnimationFrame(swing);
    };
    /** Starts the spring, before the field has moved the element. */
    const wake = (): void => {
        if (
            frame !== 0 ||
            matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            return;
        }

        place = element.offsetLeft + element.offsetTop;
        angle = 0;
        speed = 0;
        time = 0;
        frame = requestAnimationFrame(swing);
    };
    const page = element.ownerDocument;
    page.addEventListener("input", wake, true);

    return () => {
        page.removeEventListener("input", wake, true);
        cancelAnimationFrame(frame);
        element.style.rotate = "";
    };
}
