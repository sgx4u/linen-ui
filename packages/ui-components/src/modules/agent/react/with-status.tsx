/**
 * The title of a line or a step of an Agent, with its status in words for a
 * screen reader. The icon only shows it.
 */

import type { ReactNode } from "react";
import { VisuallyHidden } from "../../../elements/visually-hidden/react/visually-hidden.js";

/**
 * Gives a title with its status after it, which only a screen reader gets. Leave
 * out the status when the line says it in words that show.
 *
 * @example
 * withStatus("Build", labels.status.error); // Build, failed
 */
export function withStatus(
    title: ReactNode,
    status: string | undefined,
): ReactNode {
    if (status === undefined) return title;

    return (
        <>
            {title}
            <VisuallyHidden>{`, ${status}`}</VisuallyHidden>
        </>
    );
}
