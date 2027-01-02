/**
 * The module of the Tabs: its Parts, arranged from a list of tabs. A Tabs Node in
 * a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { optionsOf, useValue } from "linen-ui/react";
import {
    TabPanel,
    type TabPanelPropsType,
} from "../../../elements/tabs/react/tab-panel.js";
import {
    Tab,
    TabList,
    Tabs,
    type TabListPropsType,
    type TabPropsType,
    type TabsPropsType,
} from "../../../elements/tabs/react/tabs.js";

/** One tab of a `TabsModule`, and its panel. */
export type TabsModuleItemType = {
    /** The value of the tab, different from the others. */
    readonly value: string;
    /** What the tab shows. */
    readonly label: ReactNode;
    /** What the panel shows while the tab is chosen. */
    readonly content: ReactNode;
    /** More Props for this tab. */
    readonly triggerProps?:
        Omit<TabPropsType, "value" | "children"> | undefined;
    /** More Props for its panel. */
    readonly contentProps?:
        Omit<TabPanelPropsType, "value" | "children"> | undefined;
};

/** The row a `TabsModule` draws, or none when the `children` hold it. */
type TabsRowPropsType =
    | {
          /** The accessible name of the row of tabs. */
          readonly label: string;
          /**
           * The tabs, each with its words as its value. One given twice is one
           * tab. The first one starts chosen, unless `defaultValue` names
           * another. It is also chosen when the tabs come later, or the chosen
           * one goes away.
           */
          readonly tabs: readonly string[];
          /** Not allowed with `tabs`, which make the row. */
          readonly items?: never;
      }
    | {
          /** The accessible name of the row of tabs. */
          readonly label: string;
          /** Not allowed with `items`, which make the row. */
          readonly tabs?: never;
          /**
           * The tabs and their panels, in order. The first one that is not
           * disabled starts chosen, unless `defaultValue` names another. It is
           * also chosen when the items come later, or the chosen one goes away.
           */
          readonly items: readonly TabsModuleItemType[];
      }
    | {
          /** Not allowed without a row: the `TabList` has the name. */
          readonly label?: never;
          /** Left out: a `TabList` in the children holds the tabs. */
          readonly tabs?: never;
          /** Left out: the children hold the tabs and the panels. */
          readonly items?: never;
      };

/**
 * The Props of a `TabsModule`: those of a `Tabs`, and its row. The `children`
 * come after the row and the panels of the `items`.
 */
export type TabsModulePropsType = TabsRowPropsType &
    TabsPropsType & {
        /** More Props for the row of tabs. */
        readonly listProps?:
            Omit<TabListPropsType, "label" | "children"> | undefined;
        /** More Props for every tab of the row. Those of an item come last. */
        readonly triggerProps?:
            Omit<TabPropsType, "value" | "children"> | undefined;
        /**
         * More Props for every panel of the `items`. Those of an item come last.
         */
        readonly contentProps?:
            Omit<TabPanelPropsType, "value" | "children"> | undefined;
    };

/**
 * Renders a whole Tabs: a row of tabs and the panel of the chosen one.
 *
 * @example
 * <TabsModule
 *     label="Settings"
 *     items={[
 *         { value: "account", label: "Account", content: "Your name." },
 *         { value: "billing", label: "Billing", content: "Your cards." },
 *     ]}
 * />
 * @example
 * <TabsModule label="Settings" tabs={["Account", "Billing"]}>
 *     <TabPanel value="Account">Your name and email.</TabPanel>
 *     <TabPanel value="Billing">Your cards.</TabPanel>
 * </TabsModule>
 * @see {@link Tabs} Composes the Parts by hand.
 */
export function TabsModule({
    label,
    tabs,
    items,
    listProps,
    triggerProps,
    contentProps,
    value: valueProp,
    defaultValue,
    onValueChange,
    children,
    ...root
}: TabsModulePropsType): ReactElement {
    // Without it a TabList in the children has the tabs.
    const row:
        | readonly Pick<
              TabsModuleItemType,
              "value" | "label" | "triggerProps"
          >[]
        | undefined = items ?? (tabs && optionsOf([...new Set(tabs)]));
    // A disabled tab cannot be chosen, so the first one that can be is.
    const first =
        row?.find((item) => item.triggerProps?.disabled !== true)?.value ?? "";
    const [held, setValue] = useValue({
        value: valueProp,
        defaultValue: defaultValue ?? first,
        onChange: onValueChange,
    });
    // The tabs may come later, or change.
    const isThere =
        valueProp !== undefined ||
        row === undefined ||
        row.some((item) => item.value === held);

    return (
        <Tabs {...root} value={isThere ? held : first} onValueChange={setValue}>
            {label === undefined ? null : (
                <TabList label={label} {...listProps}>
                    {row?.map((item) => (
                        <Tab
                            key={item.value}
                            value={item.value}
                            {...triggerProps}
                            {...item.triggerProps}
                        >
                            {item.label}
                        </Tab>
                    ))}
                </TabList>
            )}
            {items?.map((item) => (
                <TabPanel
                    key={item.value}
                    value={item.value}
                    {...contentProps}
                    {...item.contentProps}
                >
                    {item.content}
                </TabPanel>
            ))}
            {children}
        </Tabs>
    );
}
