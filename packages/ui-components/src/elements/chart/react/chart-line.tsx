/** The line of a series, which draws itself. The line chart and the radar chart share it. */

import { useId, type ComponentPropsWithRef, type ReactElement } from "react";
import { chartMotionClassName } from "../core/chart-definition.js";

/**
 * Renders the line of a series. It draws itself from its start to its end, and
 * keeps its dashes while it does.
 *
 * @example
 * <ChartLine d="M0 0L10 10" stroke="red" strokeDasharray="" animate />
 */
export function ChartLine({
    animate,
    strokeDasharray,
    d,
    ...props
}: ComponentPropsWithRef<"path"> & {
    /** Whether it draws itself. */
    readonly animate: boolean;
}): ReactElement {
    const id = useId();
    const look = {
        d,
        fill: "none",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
    } as const;
    // The dashes of a line that draws itself are what draws it, so one with dashes
    // of its own is shown through a solid one.
    const masked = animate && Boolean(strokeDasharray);
    const drawn = {
        pathLength: 1,
        className: chartMotionClassName("line"),
    };

    return (
        <>
            {masked && (
                <mask
                    id={id}
                    maskUnits="userSpaceOnUse"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                >
                    <path {...look} strokeWidth={6} stroke="white" {...drawn} />
                </mask>
            )}
            <path
                {...look}
                strokeDasharray={strokeDasharray}
                {...props}
                {...(masked ? { mask: `url(#${id})` } : animate ? drawn : {})}
            />
        </>
    );
}
