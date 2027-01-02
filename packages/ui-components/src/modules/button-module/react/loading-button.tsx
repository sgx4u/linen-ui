/**
 * The LoadingButton: the Button and the Loader put together, which every Variant
 * of a ButtonModule draws. The Button owns the Press and the look.
 */

import {
    useEffect,
    useRef,
    useState,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { buttonModuleProps } from "../core/button-module-definition.js";
import {
    playButtonMotion,
    type ButtonMotionType,
} from "../core/button-motion.js";
import { isDrawn } from "linen-ui/react";
import {
    loadingButtonIconClassName,
    loadingButtonLoaderClassName,
    loadingButtonTickClassName,
    loadingButtonWordsClassName,
    type LoaderPositionType,
} from "../core/loading-button-classes.js";
import {
    Button,
    type ButtonPropsType,
} from "../../../elements/button/react/button.js";
import { Icon } from "../../../elements/icon/react/icon.js";
import { Loader } from "../../../elements/loader/react/loader.js";
import { VisuallyHidden } from "../../../elements/visually-hidden/react/visually-hidden.js";

/** The Props of a LoadingButton: those of a Button, and its Loader. */
export type LoadingButtonPropsType = Omit<ButtonPropsType, "asChild"> & {
    /**
     * An icon before the words. The loader and the tick take its place, so the
     * Button keeps its width and `loaderPosition` does not count. In a `size` for
     * an icon alone, `label` is the accessible name and no words show. `null` or
     * `false` draws none.
     */
    readonly icon?: ReactNode;
    /**
     * How the `icon` moves on a Press, and while loading in place of a Loader.
     * Without an `icon` it does nothing.
     */
    readonly motion?: ButtonMotionType | undefined;
    /**
     * Shows the loader and blocks Press. Left out, that is while a promise of
     * `onClick` is unsettled; `false` never shows the loader.
     */
    readonly loading?: boolean | undefined;
    /** What shows while loading, in place of a Loader. */
    readonly loader?: ReactNode;
    /**
     * Shows the tick. Left out, that is for a moment after a promise of `onClick`
     * resolves, and not when it is rejected; `false` never shows it. Set it
     * together with `loading`, which does not say whether the work went well.
     */
    readonly done?: boolean | undefined;
    /** What shows when the work is done, in place of a tick. */
    readonly doneIcon?: ReactNode;
    /**
     * What a screen reader hears when the tick shows.
     * @defaultValue `"Done"`
     */
    readonly doneLabel?: string | undefined;
    /**
     * Where the loader and the tick are: before the words, after them, or in
     * their place, which keeps the width of the Button.
     * @defaultValue `"start"`
     */
    readonly loaderPosition?: LoaderPositionType;
};

/** How long the tick stays, in milliseconds. */
const doneTime = 1500;

/**
 * Renders a Button that shows a loader while its work runs, and a tick once it is
 * done.
 *
 * It keeps its name, its focus and its colors while it loads, is `aria-busy`,
 * and takes no Press, also not one that would submit a form. It takes one again
 * while the tick shows. A screen reader skips the loader and the tick, and
 * hears `doneLabel` for the tick.
 *
 * @example
 * <LoadingButton onClick={async () => save()}>Save</LoadingButton>
 * @example
 * <LoadingButton loading={isSaving} done={isSaved} onClick={save}>Save</LoadingButton>
 * @see {@link Button} The same without a loader.
 */
export function LoadingButton({
    icon,
    motion,
    loading,
    loader = !isDrawn(icon) || motion === undefined || motion === "cancel" ? (
        <Loader />
    ) : null,
    done,
    doneIcon = <Icon name="check" className={loadingButtonTickClassName()} />,
    doneLabel = "Done",
    loaderPosition = buttonModuleProps.loaderPosition.default,
    label,
    onClick,
    children,
    ...props
}: LoadingButtonPropsType): ReactElement {
    const iconBox = useRef<HTMLSpanElement>(null);
    const [phase, setPhase] = useState<"rest" | "pending" | "done">("rest");
    const hasIcon = isDrawn(icon);
    const isIconAlone = hasIcon && props.size?.startsWith("icon") === true;
    const words = isIconAlone ? undefined : (children ?? label);
    const isLoading = loading ?? phase === "pending";
    const isDone = !isLoading && (done ?? phase === "done");

    useEffect(() => {
        if (phase !== "done") return undefined;

        const timer = setTimeout(() => {
            setPhase("rest");
        }, doneTime);

        return () => {
            clearTimeout(timer);
        };
    }, [phase]);

    const isMoving =
        hasIcon && isLoading && loader === null && motion !== undefined;
    useEffect(() => {
        if (!isMoving) return undefined;

        return playButtonMotion(
            iconBox.current as HTMLSpanElement,
            motion,
            Infinity,
        );
    }, [isMoving, motion]);

    /** Runs `onClick`, and is pending until its promise settles. */
    function run(event: MouseEvent<HTMLButtonElement>): void | Promise<void> {
        const result = onClick?.(event);
        if (!(result instanceof Promise)) {
            if (motion !== undefined && iconBox.current !== null) {
                playButtonMotion(iconBox.current, motion);
            }

            return;
        }

        setPhase("pending");

        return result.then(
            () => {
                setPhase("done");
            },
            (error: unknown) => {
                setPhase("rest");
                throw error;
            },
        );
    }

    const isMarked = isLoading || isDone;
    const mark = isMarked && (
        <span
            // Another element, so that the tick grows in.
            key={isDone ? "done" : "loader"}
            data-slot={`loading-button-${isDone ? "done" : "loader"}`}
            className={loadingButtonLoaderClassName(loaderPosition)}
            aria-hidden="true"
        >
            {isDone ? doneIcon : loader}
        </span>
    );

    return (
        <>
            <Button
                data-slot="loading-button"
                {...props}
                aria-label={
                    props["aria-label"] ?? (isIconAlone ? label : undefined)
                }
                onClick={run}
                {...(loading === true && {
                    "aria-busy": true,
                    // Before the Press of the Button, and before a form submits.
                    onClickCapture: (event) => {
                        event.preventDefault();
                        event.stopPropagation();
                    },
                })}
            >
                {!hasIcon ? (
                    <>
                        {loaderPosition !== "end" && mark}
                        {isMarked && loaderPosition === "replace" ? (
                            <span
                                data-slot="loading-button-words"
                                className={loadingButtonWordsClassName()}
                            >
                                {words}
                            </span>
                        ) : (
                            words
                        )}
                        {loaderPosition === "end" && mark}
                    </>
                ) : (
                    <>
                        <span
                            ref={iconBox}
                            data-slot="loading-button-icon"
                            className={loadingButtonIconClassName("box")}
                            aria-hidden="true"
                        >
                            <span
                                className={loadingButtonIconClassName(
                                    isMoving ? "moving" : "icon",
                                    isMoving || !isMarked,
                                )}
                            >
                                {icon}
                            </span>
                            {isLoading && !isMoving && (
                                <span
                                    data-slot="loading-button-loader"
                                    className={loadingButtonIconClassName("loader")}
                                >
                                    {loader}
                                </span>
                            )}
                            {done !== false && (
                                <span
                                    data-slot="loading-button-done"
                                    data-shown={isDone ? "" : undefined}
                                    className={loadingButtonIconClassName(
                                        "done",
                                        isDone,
                                    )}
                                >
                                    {doneIcon}
                                </span>
                            )}
                        </span>
                        {words}
                    </>
                )}
            </Button>
            <VisuallyHidden role="status">
                {isDone ? doneLabel : ""}
            </VisuallyHidden>
        </>
    );
}
