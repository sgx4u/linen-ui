/**
 * The ProgressButton: the Button and the Progress put together, which a
 * ButtonModule draws for the Variant `progress`. The Button owns
 * the Press and the look, and becomes the track of the bar.
 */

import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
    type MouseEvent,
    type ReactElement,
} from "react";
import { clampProgress } from "../../../elements/progress/core/progress-definition.js";
import {
    progressButtonBarVariant,
    progressButtonClassName,
    progressButtonPartClassName,
    type ProgressButtonSizeType,
} from "../core/progress-button-classes.js";
import { buttonModuleProps } from "../core/button-module-definition.js";
import { buttonProps } from "../../../elements/button/core/button-definition.js";
import type { ButtonPropsType } from "../../../elements/button/react/button.js";
import {
    LoadingButton,
    type LoadingButtonPropsType,
} from "./loading-button.js";
import { Progress } from "../../../elements/progress/react/progress.js";
import { cn } from "linen-ui";

/** The Props of a ProgressButton: those of a Button, and its progress. */
export type ProgressButtonPropsType = Omit<
    ButtonPropsType,
    "asChild" | "onClick" | "size"
> &
    Pick<LoadingButtonPropsType, "icon" | "doneIcon" | "doneLabel"> & {
        /**
         * Runs on each Press. While a promise it returns is unsettled the Button is a
         * bar, which `report`, its second argument, fills from 0 to 100. The bar is full for a moment
         * when the promise resolves, and then a tick shows. It goes at once when the
         * promise is rejected. `report` does nothing once the work is over.
         */
        readonly onClick?:
            | ((
                  event: MouseEvent<HTMLButtonElement>,
                  report: (value: number) => void,
              ) => void | Promise<void>)
            | undefined;
        /**
         * How far along the work is, from 0 to 100, for work that the app follows by
         * itself. The Button is a bar for as long as there is one.
         */
        readonly value?: number | undefined;
        /**
         * Shows the tick once the bar is gone. Left out, that is for a moment after a
         * promise of `onClick` resolves; `false` never shows it. Set it when the app
         * gives `value`, which does not say whether the work went well.
         */
        readonly done?: boolean | undefined;
        /**
         * The size: `xs`, `sm`, `md`, `lg` or `xl`.
         * @defaultValue `"md"`
         */
        readonly size?: ProgressButtonSizeType;
        /**
         * How wide the bar is, as a CSS length such as `"24rem"`, so that it can be
         * wider than the Button, which grows into it and back. A Button that is
         * wider already keeps its width. `"100%"` is the width of the place it is
         * in. A bar wider than that runs over what is beside it.
         * @defaultValue `"12rem"`
         */
        readonly progressWidth?: string;
        /**
         * The accessible name of the bar.
         * @defaultValue `"Progress"`
         */
        readonly progressLabel?: string;
    };

/** How long a full bar stays, in milliseconds. */
const fullTime = 500;

/**
 * Renders a Button that shrinks into a progress bar while its work runs, and
 * grows back with a tick when it is done.
 *
 * It keeps its name, its focus and its height meanwhile, is `aria-busy`, and
 * takes no Press, also not one that would submit a form. The bar is a
 * `progressbar`. Nothing moves when the reader asks for reduced motion.
 *
 * @example
 * <ProgressButton onClick={(_event, report) => upload(file, report)}>Upload</ProgressButton>
 * @see {@link LoadingButton} For work with no known length.
 */
export function ProgressButton({
    value,
    onClick,
    done,
    variant = buttonProps.variant.default,
    size = buttonModuleProps.size.default,
    progressWidth = buttonModuleProps.progressWidth.default,
    progressLabel = buttonModuleProps.progressLabel.default,
    className,
    children,
    label,
    ref,
    ...props
}: ProgressButtonPropsType): ReactElement {
    const track = useRef<HTMLSpanElement>(null);
    const button = useRef<HTMLElement>(null);
    useImperativeHandle(ref, () => button.current as HTMLElement, []);
    const [reported, setReported] = useState<number>();
    const progress = value ?? reported;
    const running = progress !== undefined;

    // The width of the words is not a length that CSS can start from, so it is
    // measured before the Button changes.
    useLayoutEffect(() => {
        const node = track.current;
        if (node === null || !running) return undefined;

        node.style.minWidth = `${String(node.offsetWidth)}px`;
        // Read again, because the change starts from what was last laid out.
        void node.offsetWidth;
        node.dataset["running"] = "";

        return () => {
            node.style.minWidth = "";
            delete node.dataset["running"];
        };
    }, [running]);

    /** Runs `onClick`, and follows its promise. */
    function run(event: MouseEvent<HTMLButtonElement>): void | Promise<void> {
        let isOver = false;
        /** Fills the bar, until the work of this Press is over. */
        const report = (value: number): void => {
            if (!isOver) setReported(value);
        };
        /** Leaves out the reports that come from now on. */
        const end = (): void => {
            isOver = true;
        };

        let result: void | Promise<void>;
        try {
            result = onClick?.(event, report);
        } catch (error) {
            end();
            setReported(undefined);
            throw error;
        }
        if (result instanceof Promise) return follow(result.finally(end));

        end();
        setReported(undefined);
    }

    /** Fills the bar at the end of the work, and takes it away. */
    async function follow(work: Promise<void>): Promise<void> {
        setReported((current) => current ?? 0);
        try {
            await work;
            setReported(100);
            await new Promise((resolve) => {
                setTimeout(resolve, fullTime);
            });
        } finally {
            setReported(undefined);
        }
    }

    const { value: percent } = clampProgress(progress ?? 0, 100);

    return (
        <span
            data-slot="progress-button"
            className={progressButtonClassName(size)}
        >
            <span
                ref={track}
                data-slot="progress-button-track"
                className={progressButtonPartClassName("track")}
                style={{ "--progress-width": progressWidth } as CSSProperties}
            >
                <LoadingButton
                    data-slot="button"
                    {...props}
                    // The bar shows that it runs, and not a loader.
                    loading={false}
                    done={running ? false : done}
                    ref={button}
                    variant={variant}
                    size={size}
                    className={cn(
                        progressButtonPartClassName("button"),
                        className,
                    )}
                    data-running={running ? "" : undefined}
                    data-done={percent >= 100 ? "" : undefined}
                    onClick={run}
                    {...(running && {
                        "aria-busy": true,
                        // Before the Press of the Button, and before a form submits.
                        onClickCapture: (event) => {
                            event.preventDefault();
                            event.stopPropagation();
                        },
                    })}
                >
                    {children ?? label}
                </LoadingButton>
                {running && (
                    <>
                        <Progress
                            value={percent}
                            size="sm"
                            variant={progressButtonBarVariant(variant)}
                            label={progressLabel}
                            className={progressButtonPartClassName("bar")}
                        />
                        <span
                            data-slot="progress-button-percent"
                            className={progressButtonPartClassName("percent")}
                            aria-hidden="true"
                        >
                            {Math.round(percent)}%
                        </span>
                    </>
                )}
            </span>
        </span>
    );
}
