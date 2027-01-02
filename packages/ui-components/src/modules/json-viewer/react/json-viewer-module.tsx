/**
 * The module of the JsonViewer: its value, from JSON. A JsonViewer Node in a Page
 * document renders through it.
 */

import type { ReactElement } from "react";
import { JsonViewer, type JsonViewerPropsType } from "./json-viewer.js";

/** The Props of a `JsonViewerModule`: those of a `JsonViewer`, with its value as JSON. */
export type JsonViewerModulePropsType = Omit<JsonViewerPropsType, "value"> & {
    /** The JSON. Text that is not JSON shows as text. */
    readonly json: string;
};

/** Gives the value of JSON, or the text itself when it is not JSON. */
function valueOf(json: string): unknown {
    try {
        return JSON.parse(json);
    } catch {
        return json;
    }
}

/**
 * Renders JSON as a tree that opens and closes.
 *
 * @example
 * <JsonViewerModule json='{"name":"linen-ui"}' label="Package" />
 * @see {@link JsonViewer} Takes any value.
 */
export function JsonViewerModule({
    json,
    ...props
}: JsonViewerModulePropsType): ReactElement {
    // The tree starts open to a depth of the value, so another one starts again.
    return <JsonViewer key={json} {...props} value={valueOf(json)} />;
}
