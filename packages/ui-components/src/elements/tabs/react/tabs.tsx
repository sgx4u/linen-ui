/**
 * The Parts of the styled Tabs: the root that holds the chosen tab, the row and
 * each tab in it.
 */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type CSSProperties,
    type ReactElement,
} from "react";
import { cn, focusByKey } from "linen-ui";
import {
    scrollAcrossByWheel,
    watchOverflowEdges,
} from "../../scroll-area/core/scroll.js";
import { ScrollAreaHint } from "../../scroll-area/react/scroll-area-hint.js";
import {
    tabClassName,
    tabHintClassName,
    tabListClassName,
    tabMarkerClassName,
    tabsClassName,
    tabsProps,
    type TabsOrientationType,
    type TabsVariantType,
} from "../core/tabs-definition.js";
import { scrollInside, Slot, useValue } from "linen-ui/react";

/** The Props of a `Tabs`, and every other one of a `div`. */
export type TabsPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "defaultValue"
> & {
    /** The value of the chosen tab. Giving it controls the Tabs. */
    readonly value?: string | undefined;
    /** The value of the tab that starts chosen, or none when left out. */
    readonly defaultValue?: string | undefined;
    /** Runs with the value of the tab the user chooses. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /**
     * The look: `filled` has a tray behind the tabs, `pill` a round one with a
     * mark that stretches as it glides to the next tab, `outline` a border around
     * the chosen tab, and `underline` a line under it.
     * @defaultValue `"filled"`
     */
    readonly variant?: TabsVariantType | undefined;
    /**
     * Whether the tabs are above the panel or beside it, which also says which
     * arrow keys move between them.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: TabsOrientationType | undefined;
};

/** The Props of a `TabList`, and every other one of a `div`. */
export type TabListPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "aria-label" | "aria-orientation"
> & {
    /** The accessible name of the row of tabs. */
    readonly label: string;
};

/** The Props of a `Tab`, and every other one of a `button`. */
export type TabPropsType = Omit<
    ComponentPropsWithRef<"button">,
    | "type"
    | "role"
    | "id"
    | "value"
    | "tabIndex"
    | "aria-selected"
    | "aria-controls"
> & {
    /** The value of the tab, the same as that of its panel. */
    readonly value: string;
};

/** What Tabs share with their Parts. */
export type TabsSharedType = {
    /** The start of the ids of the tabs and the panels. */
    readonly id: string;
    /** The value of the chosen tab, or an empty string. */
    readonly value: string;
    /** Chooses a tab. */
    readonly choose: (value: string) => void;
    /**
     * The `id` of the tab that Tab reaches while the chosen one is missing,
     * hidden or disabled.
     */
    readonly stop: string | undefined;
    /** Sets the `stop`. */
    readonly setStop: (id: string | undefined) => void;
    /** The value of the chosen TabPanel, while there is one. */
    readonly panel: string | undefined;
    /** Sets the `panel`. */
    readonly setPanel: (value: string | undefined) => void;
    /** The look of the tabs. */
    readonly variant: TabsVariantType;
    /** The direction of the tabs. */
    readonly orientation: TabsOrientationType;
};

const TabsContext = createContext<TabsSharedType | null>(null);

/**
 * Gives what the Tabs around a Part share.
 *
 * @throws {Error} When `part` is not inside a `Tabs`.
 * @example
 * const tabs = useTabs("TabPanel");
 * @see {@link Tabs}
 */
export function useTabs(part: string): TabsSharedType {
    const tabs = useContext(TabsContext);
    if (tabs === null) throw new Error(`${part} must be inside a Tabs.`);

    return tabs;
}

/**
 * Holds the chosen tab of a row of tabs and their panels.
 *
 * @example
 * <Tabs defaultValue="account">
 *     <TabList label="Settings">
 *         <Tab value="account">Account</Tab>
 *     </TabList>
 *     <TabPanel value="account">Your name and email.</TabPanel>
 * </Tabs>
 * @see TabsModule, which can draw the row from words.
 */
export function Tabs({
    value: valueProp,
    defaultValue = "",
    onValueChange,
    variant = tabsProps.variant.default,
    orientation = tabsProps.orientation.default,
    className,
    ...props
}: TabsPropsType): ReactElement {
    const id = useId();
    const [value, choose] = useValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const [stop, setStop] = useState<string>();
    const [panel, setPanel] = useState<string>();

    return (
        <TabsContext
            value={{
                id,
                value,
                choose,
                stop,
                setStop,
                panel,
                setPanel,
                variant,
                orientation,
            }}
        >
            <div
                data-slot="tabs"
                {...props}
                className={cn(tabsClassName(orientation), className)}
            />
        </TabsContext>
    );
}

/** The tabs of a row that show, or all of them while the row itself is hidden. */
function tabsOf(list: HTMLElement): HTMLElement[] {
    const tabs = [...list.querySelectorAll<HTMLElement>("[data-slot=tab]")];
    const shown = tabs.filter((tab) =>
        tab.checkVisibility({ visibilityProperty: true }),
    );

    return shown.length > 0 ? shown : tabs;
}

/**
 * Renders the row of tabs, a `tablist` named by `label`.
 *
 * The Tab key goes to the chosen tab only. The arrow keys, Home and End go to
 * the others and choose them, past one that is hidden or disabled. A row too
 * long for its place scrolls to the chosen tab, also when that one comes later,
 * and the page stays where it is. It has no scrollbar: its edges fade where they
 * hide tabs, a click of the mouse on one scrolls toward it, and so does the
 * mouse wheel. A finger goes through them.
 *
 * @throws {Error} When it is not inside a `Tabs`.
 * @example
 * <TabList label="Settings">
 *     <Tab value="account">Account</Tab>
 * </TabList>
 * @see {@link Tabs}
 */
export function TabList({
    label,
    className,
    onKeyDown,
    children,
    ref,
    ...props
}: TabListPropsType): ReactElement {
    const { value, setStop, variant, orientation } = useTabs("TabList");
    const [list, setList] = useState<HTMLElement | null>(null);
    const marker = useRef<HTMLSpanElement>(null);
    const last = useRef<Element | null>(null);
    const shown = useRef<Element | null>(null);
    // First, before anything reads the layout: from then on the marker moves.
    useLayoutEffect(() => {
        const tab = list?.querySelector("[data-slot=tab][aria-selected=true]");
        if (!tab) return;

        const isNext =
            last.current !== null &&
            (last.current.compareDocumentPosition(tab) &
                Node.DOCUMENT_POSITION_FOLLOWING) !==
                0;
        marker.current?.toggleAttribute("data-next", isNext);
        last.current = tab;
    }, [list, value]);
    // After each render and each change in the row: a tab can be disabled, hidden or
    // added without a render of it.
    useLayoutEffect(() => {
        if (list === null) return undefined;

        /**
         * Scrolls to the chosen tab when it is another one, and gives the stop of
         * the Tab key to a tab that can be reached.
         */
        const look = (): void => {
            const tabs = tabsOf(list).filter(
                (tab) => !tab.matches(":disabled"),
            );
            const reached = tabs.some((tab) => tab.ariaSelected === "true");
            const chosen = list.querySelector("[data-slot=tab][aria-selected=true]");
            if (chosen && chosen !== shown.current) scrollInside(list, chosen);
            shown.current = chosen;
            setStop(reached ? undefined : tabs[0]?.id);
        };
        look();
        const changes = new MutationObserver(look);
        changes.observe(list, {
            subtree: true,
            childList: true,
            attributeFilter: ["class", "disabled", "hidden", "style"],
        });

        return () => {
            changes.disconnect();
        };
    });

    return (
        <Slot ref={setList}>
            <div
                data-slot="tab-list"
                {...props}
                ref={ref}
                role="tablist"
                aria-label={label}
                aria-orientation={orientation}
                className={cn(
                    tabListClassName({ variant, orientation }),
                    className,
                )}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    focusByKey(event.nativeEvent, tabsOf(event.currentTarget), {
                        orientation,
                    })?.click();
                }}
            >
                {children}
                {orientation === "horizontal" && list !== null && (
                    <TabHints list={list} />
                )}
                {value !== "" && (
                    <span
                        ref={marker}
                        data-slot="tab-marker"
                        className={tabMarkerClassName(variant)}
                        aria-hidden="true"
                    />
                )}
            </div>
        </Slot>
    );
}

/** Renders the fades over the two edges of a row of tabs, where they hide some. */
function TabHints({
    list,
}: {
    /** The row that scrolls. */
    readonly list: HTMLElement;
}): ReactElement {
    const [hidden, setHidden] = useState({ left: false, right: false });
    const [style, setStyle] = useState<CSSProperties>();

    useLayoutEffect(
        () =>
            watchOverflowEdges({
                region: list,
                onChange(edges) {
                    const { columnGap, paddingLeft } = getComputedStyle(list);
                    setHidden(edges);
                    setStyle({
                        // Without a gap of its own the row says `normal`.
                        "--tab-gap": `${String(parseFloat(columnGap) || 0)}px`,
                        "--tab-padding": paddingLeft,
                    } as CSSProperties);
                },
            }),
        [list],
    );
    useLayoutEffect(
        () => scrollAcrossByWheel({ region: list, pageAtEnd: false }),
        [list],
    );

    return (
        <>
            {(["left", "right"] as const).map(
                (edge) =>
                    hidden[edge] && (
                        <ScrollAreaHint
                            key={edge}
                            edge={edge}
                            region={() => list}
                            className={tabHintClassName(edge)}
                            behavior="smooth"
                            style={style}
                        />
                    ),
            )}
        </>
    );
}

/**
 * Renders one tab. Your `onClick` runs first, and its `preventDefault` keeps
 * the tab from being chosen.
 *
 * @throws {Error} When it is not inside a `Tabs`.
 * @example
 * <Tab value="account">Account</Tab>
 * @see {@link TabPanel}
 */
export function Tab({
    value,
    disabled = false,
    className,
    onClick,
    ...props
}: TabPropsType): ReactElement {
    const tabs = useTabs("Tab");
    const chosen = tabs.value === value;
    // An id holds no space, which a value may.
    const id = `${tabs.id}-tab-${encodeURIComponent(value)}`;

    return (
        <button
            {...props}
            // Last, because the TabList finds its tabs by it.
            data-slot="tab"
            type="button"
            role="tab"
            id={id}
            aria-selected={chosen}
            aria-controls={
                chosen && tabs.panel === value
                    ? `${tabs.id}-panel-${encodeURIComponent(value)}`
                    : undefined
            }
            // With no chosen tab each one is a stop, so the row can be reached.
            tabIndex={chosen || tabs.value === "" || tabs.stop === id ? 0 : -1}
            disabled={disabled}
            className={cn(tabClassName(tabs.variant), className)}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented) tabs.choose(value);
            }}
        />
    );
}
