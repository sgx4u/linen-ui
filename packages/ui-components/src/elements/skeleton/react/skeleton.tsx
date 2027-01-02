/**
 * The styled Skeleton, which gives its place to the content once that is there.
 */

import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import {
    skeletonClassName,
    skeletonHandoffClassName,
    skeletonHandoffPartClassName,
    type SkeletonAnimationType,
    type SkeletonShapeType,
    skeletonProps,
} from "../core/skeleton-definition.js";

/** The props of Skeleton: its own, and every one of a `div`. */
export type SkeletonPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * A `line` of text, a taller `block`, or a `circle`, a `square` or a
     * `rectangle` of a small control.
     *
     * @defaultValue `"line"`
     */
    readonly shape?: SkeletonShapeType;
    /**
     * How it moves: a `pulse`, a `wave` of light that passes over it, or `none`.
     * @defaultValue `"pulse"`
     */
    readonly animation?: SkeletonAnimationType;
    /**
     * Whether the content is still loading. Once it is `false`, the Skeleton fades
     * into its `children`.
     * @defaultValue `true`
     */
    readonly loading?: boolean | undefined;
    /** The content it holds the place of, which is drawn when it is there. */
    readonly children?: ReactNode;
};

/** How long each Skeleton waits after the one before it, in milliseconds. */
const step = 80;

/** The longest that one waits, so a long list is not held back. */
const longestWait = 400;

/** How many Skeletons have given their place in this frame. */
let turns = 0;

/** Gives the place of a Skeleton among those that end in the same frame. */
function nextTurn(): number {
    if (turns === 0) {
        requestAnimationFrame(() => {
            turns = 0;
        });
    }
    turns += 1;

    return turns - 1;
}

/**
 * Renders a placeholder for content that is loading.
 *
 * With `loading` and `children` it fades into the content once that is there, in
 * the same place. Content that was never loading shows at once. Several that end
 * together do so one after another, from the first on the page to the last, and
 * none waits more than 400ms. The other Props go to the placeholder.
 *
 * It is hidden from a screen reader and has no name: say that the content
 * is loading on the region that holds it. It stands still, and gives its place at
 * once, when the reader asks for reduced motion.
 *
 * @example
 * <Skeleton shape="circle" />
 * @example
 * <Skeleton loading={article === undefined}>{article?.title}</Skeleton>
 * @see {@link Loader} A mark that says something is busy.
 */
export function Skeleton({
    shape = skeletonProps.shape.default,
    animation = skeletonProps.animation.default,
    loading = true,
    className,
    children,
    ...props
}: SkeletonPropsType): ReactElement {
    const box = useRef<HTMLDivElement>(null);
    const [placed, setPlaced] = useState(loading);
    if (loading && !placed) setPlaced(true);

    // Before anything reads the styles, which would start the fade.
    useLayoutEffect(() => {
        const node = box.current;
        if (loading || !placed || node === null) return;

        const delay = `${String(Math.min(nextTurn() * step, longestWait))}ms`;
        for (const part of node.children as Iterable<Element>) {
            (part as HTMLElement).style.transitionDelay = delay;
        }
    }, [loading, placed]);
    useEffect(() => {
        const node = box.current;
        if (loading || !placed || node === null) return undefined;

        let current = true;
        void Promise.allSettled(
            // Only the fades: a Loader in the content turns without an end.
            [...node.children]
                .flatMap((part) => part.getAnimations())
                .filter((run) => run instanceof CSSTransition)
                .map(({ finished }) => finished),
        ).then(() => {
            if (current) setPlaced(false);
        });

        return () => {
            current = false;
        };
    }, [loading, placed]);

    const placeholder = (
        <div
            data-slot="skeleton"
            {...props}
            className={cn(
                skeletonClassName({ shape, animation }),
                !loading && skeletonHandoffPartClassName("leaving"),
                className,
            )}
            aria-hidden="true"
        />
    );
    // One that only holds a place adds no box.
    if (children === undefined && loading) return placeholder;

    return (
        <div
            ref={box}
            data-slot="skeleton-handoff"
            data-state={loading ? "loading" : "loaded"}
            aria-busy={loading || undefined}
            className={skeletonHandoffClassName()}
        >
            {!loading && (
                <div
                    data-slot="skeleton-content"
                    className={cn(
                        skeletonHandoffPartClassName("content"),
                        placed && skeletonHandoffPartClassName("arriving"),
                    )}
                >
                    {children}
                </div>
            )}
            {(loading || placed) && placeholder}
        </div>
    );
}
