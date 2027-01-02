/** Hides the focus outline while a person uses the pointer. */

import { useEffect } from "react";
import { watchPointerFocus } from "@linen-ui/core/behaviors";

/**
 * Shows the focus outline of the page for the keys only, while the component is
 * mounted.
 *
 * It works on the whole page, so one component that calls it is enough for all
 * the others. The Components whose outline a browser would show for a press of
 * the mouse call it, and so does Button. An app may call it in its own layout.
 *
 * @example
 * usePointerFocus();
 */
export function usePointerFocus(): void {
    useEffect(() => watchPointerFocus(document), []);
}
