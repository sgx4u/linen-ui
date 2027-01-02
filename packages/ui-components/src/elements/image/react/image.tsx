/**
 * The styled Image. Markup, classes, and one piece of state:
 * whether the full image has loaded, which only one with a placeholder needs.
 * That is not interaction, so it has no Behavior.
 */

import {
    useImperativeHandle,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    imageClassName,
    imagePartClassName,
    type ImageFitType,
    type ImageLoadingType,
    imageProps,
} from "../core/image-definition.js";
import { safeUrl } from "linen-ui/react";

/** The Props of an Image: its own, and every one of an `img`. */
export type ImagePropsType = Omit<
    ComponentPropsWithRef<"img">,
    "alt" | "src" | "placeholder" | "loading"
> & {
    /** What the picture shows. Required, so a picture always has a name. */
    readonly alt: string;
    /** Required, like the Definition's `src`: a Node always has one. */
    readonly src: string;
    /**
     * A small source shown until the full image has loaded, which then fades in
     * over it. It shows only in a box that has a size before then, such as an
     * AspectRatio.
     */
    readonly placeholder?: string;
    /**
     * How the picture fills its box: `cover` crops it, `contain` shows all of
     * it.
     * @defaultValue `"cover"`
     */
    readonly fit?: ImageFitType;
    /**
     * Whether the browser loads it only when it is near the window, `lazy`, or
     * at once, `eager`.
     * @defaultValue `"lazy"`
     */
    readonly loading?: ImageLoadingType;
};

/**
 * Renders an `img` named by `alt`.
 *
 * It is as wide as the picture, or as `width` says, and shrinks to fit. Its
 * height follows the shape of the picture. A class or a `style` with a size wins.
 *
 * With a `placeholder`, the placeholder fills the box until the full image has
 * loaded or has failed. The full image then fades in over it while it fades out.
 * Both are in a `span`, which gets `className` and `style`; the other Props and
 * the `ref` go to the `img`.
 *
 * An image the browser already has is complete before React sees it, and shows at
 * once; one that has failed by then calls `onError` too. The loaded state belongs
 * to the `src`: a new `src` starts with the placeholder again. A `src` or
 * `placeholder` that can run script is not used; in development that is warned
 * about. An empty `alt` gives the picture no name.
 *
 * @example
 * <Image
 *     src="/harbour.jpg"
 *     alt="A harbour"
 *     placeholder="/harbour-s.jpg"
 *     className="h-40 w-full"
 * />
 */
export function Image({
    alt,
    src: source,
    placeholder: smallSource,
    fit = imageProps.fit.default,
    loading = imageProps.loading.default,
    ref,
    onLoad,
    onError,
    style,
    className,
    ...props
}: ImagePropsType): ReactElement {
    const src = safeUrl(source, "src");
    const placeholder = safeUrl(smallSource, "placeholder");
    // A refused `src` is `undefined`, and one that has failed.
    const framed = src !== undefined && Boolean(placeholder);
    const element = useRef<HTMLImageElement>(null);
    // The `img` is another one when it gets a frame, or loses it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useImperativeHandle(ref, () => element.current as HTMLImageElement, [
        framed,
    ]);
    const [settledSrc, setSettledSrc] = useState<string | undefined>(undefined);
    // The last `src` that `onError` has run for.
    const reported = useRef<string | undefined>(undefined);
    const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
    const settled = settledSrc === src;
    const failed = src === undefined || (settled && failedSrc === src);

    const { width } = props;
    const sized =
        width === undefined
            ? style
            : ({
                  "--image-width": /^[\d.]+$/.test(String(width))
                      ? `${width}px`
                      : width,
                  ...style,
              } as CSSProperties);

    const picture = (
        <img
            data-slot="image"
            data-state={failed ? "failed" : settled ? "loaded" : "loading"}
            {...props}
            ref={(node) => {
                element.current = node;
                if (node?.complete !== true) return;
                if (node.naturalWidth > 0) {
                    setSettledSrc(src);
                    return;
                }

                // It failed before React listened, or it has no size of its
                // own. Decoding tells which.
                node.decode().then(
                    () => {
                        setSettledSrc(src);
                    },
                    () => {
                        if (
                            node === element.current &&
                            node.complete &&
                            reported.current !== src
                        ) {
                            node.dispatchEvent(new Event("error"));
                        }
                    },
                );
            }}
            className={
                framed
                    ? imagePartClassName({ part: "full", fit, loaded: settled })
                    : cn(imageClassName(fit), className)
            }
            src={src}
            alt={alt}
            loading={loading}
            style={framed ? undefined : sized}
            // Before React has taken over the page the `ref` is empty, and it
            // finds out by itself once it is there.
            onLoad={(event) => {
                onLoad?.(event);
                if (element.current === null) return;

                const settle = (): void => {
                    setSettledSrc(src);
                    setFailedSrc(undefined);
                };
                // A large picture that is not decoded yet would show only after
                // a part of the fade.
                if (framed) element.current.decode().then(settle, settle);
                else settle();
            }}
            onError={(event) => {
                onError?.(event);
                if (element.current === null) return;
                reported.current = src;
                setSettledSrc(src);
                setFailedSrc(src);
            }}
        />
    );
    if (!framed) return picture;

    return (
        <span
            data-slot="image-frame"
            className={cn(
                imagePartClassName({ part: "frame", fit, loaded: settled }),
                className,
            )}
            style={sized}
        >
            <span
                data-slot="image-placeholder"
                aria-hidden="true"
                className={imagePartClassName({
                    part: "small",
                    fit,
                    loaded: settled,
                })}
                style={{
                    backgroundImage: `url(${JSON.stringify(placeholder)})`,
                }}
            />
            {picture}
        </span>
    );
}
