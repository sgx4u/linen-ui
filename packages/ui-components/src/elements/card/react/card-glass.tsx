/**
 * The glass of a `liquid` Card, under its content. It is a file of its own, so
 * that every other Card stays free of code in the browser.
 */

import {
    type ReactElement,
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from "react";
import { cardPartClassName } from "../core/card-definition.js";
import {
    canBendBackdrop,
    createGlassLens,
    type GlassLensType,
} from "../core/glass-lens.js";

/** A lens, and the size it was drawn for. */
type SizedLensType = GlassLensType & {
    readonly width: number;
    readonly height: number;
};

/**
 * Renders the glass of a `liquid` Card, which bends what is behind its edge. A
 * browser that cannot do that shows clear glass with a light blur.
 *
 * @example
 * <CardGlass />
 */
export function CardGlass(): ReactElement {
    const id = useId();
    const layer = useRef<HTMLSpanElement>(null);
    const [lens, setLens] = useState<SizedLensType | null>(null);

    useLayoutEffect(() => {
        const element = layer.current;
        if (element === null || !canBendBackdrop()) return;

        /** Draws the lens for the size of now. */
        const build = (): void => {
            const width = element.offsetWidth;
            const height = element.offsetHeight;
            const radius = parseFloat(getComputedStyle(element).borderRadius);
            const next = createGlassLens({ width, height, radius });

            setLens(next && { ...next, width, height });
        };
        let isBuilt = false;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const observer = new ResizeObserver(() => {
            if (!isBuilt) {
                isBuilt = true;
                build();

                return;
            }
            // A lens takes longer than a frame, so it waits until the size rests.
            clearTimeout(timer);
            timer = setTimeout(build, 100);
        });
        observer.observe(element);

        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    }, []);

    return (
        <span
            ref={layer}
            data-slot="card-glass"
            aria-hidden="true"
            className={cardPartClassName("glass")}
            style={
                lens === null
                    ? undefined
                    : { backdropFilter: `url("#${id}") saturate(1.5)` }
            }
        >
            {lens !== null && (
                <svg className="absolute size-0">
                    <filter
                        id={id}
                        x="0"
                        y="0"
                        width={lens.width}
                        height={lens.height}
                        filterUnits="userSpaceOnUse"
                        colorInterpolationFilters="sRGB"
                    >
                        <feGaussianBlur stdDeviation="0.5" result="soft" />
                        <feImage
                            href={lens.href}
                            x="0"
                            y="0"
                            width={lens.width}
                            height={lens.height}
                            result="lens"
                        />
                        <feDisplacementMap
                            in="soft"
                            in2="lens"
                            scale={lens.scale}
                            xChannelSelector="R"
                            yChannelSelector="G"
                        />
                    </filter>
                </svg>
            )}
        </span>
    );
}
