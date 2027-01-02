/**
 * The styled TabPanel: what one tab shows.
 */

import {
    useLayoutEffect,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { tabPanelClassName } from "../core/tab-panel-definition.js";
import { useTabs } from "./tabs.js";

/** The Props of a `TabPanel`, and every other one of a `div`. */
export type TabPanelPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "id" | "hidden" | "aria-labelledby"
> & {
    /** The value of its tab. */
    readonly value: string;
    /**
     * Whether the panel stays in the page, hidden, while another is shown. It
     * keeps what was typed in it.
     * @defaultValue `false`
     */
    readonly keepMounted?: boolean | undefined;
};

/**
 * Renders the content of one tab, while that tab is chosen.
 *
 * @throws {Error} When it is not inside a `Tabs`.
 * @example
 * <TabPanel value="account">Your name and email.</TabPanel>
 * @see {@link Tab}
 */
export function TabPanel({
    value,
    keepMounted = false,
    tabIndex = 0,
    className,
    ...props
}: TabPanelPropsType): ReactElement | null {
    const tabs = useTabs("TabPanel");
    const chosen = tabs.value === value;
    const { setPanel } = tabs;
    // The tab points at its panel only while there is one.
    useLayoutEffect(() => {
        if (!chosen) return;

        setPanel(value);
        return () => {
            setPanel(undefined);
        };
    }, [chosen, setPanel, value]);
    if (!chosen && !keepMounted) return null;

    return (
        <div
            data-slot="tab-panel"
            {...props}
            role="tabpanel"
            id={`${tabs.id}-panel-${encodeURIComponent(value)}`}
            aria-labelledby={`${tabs.id}-tab-${encodeURIComponent(value)}`}
            tabIndex={tabIndex}
            hidden={!chosen}
            className={cn(tabPanelClassName(), className)}
        />
    );
}
