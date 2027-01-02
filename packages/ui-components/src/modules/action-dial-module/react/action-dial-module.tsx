/**
 * The module of the ActionDial: its Parts, arranged from a few Props and a list
 * of actions. An ActionDial Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { atString } from "@sgx4u/string";
import { safeUrl } from "linen-ui/react";
import { type FloatingActionButtonPositionType } from "../../../elements/floating-action-button/core/floating-action-button-definition.js";
import {
    ActionDial,
    ActionDialContent,
    ActionDialItem,
    ActionDialTrigger,
    type ActionDialContentPropsType,
    type ActionDialItemPropsType,
    type ActionDialPropsType,
    type ActionDialTriggerPropsType,
} from "../../../elements/action-dial/react/action-dial.js";

export { ActionDialItem } from "../../../elements/action-dial/react/action-dial.js";
export type { ActionDialItemPropsType } from "../../../elements/action-dial/react/action-dial.js";

/**
 * One action of an `ActionDialModule`: the Props of an `ActionDialItem`. Its
 * `label` is different from the others.
 */
export type ActionDialModuleItemType = Omit<
    ActionDialItemPropsType,
    "children" | "content"
> & {
    /** What the round button shows, such as an icon. */
    readonly content: ReactNode;
};

/** The Props of an `ActionDialModule`: those of an `ActionDial`, its button and its actions. */
export type ActionDialModulePropsType = Omit<
    ActionDialPropsType,
    "children"
> & {
    /** The accessible name of the button. */
    readonly label: string;
    /** What the button shows in place of a plus, which turns as it opens. */
    readonly icon?: ReactNode;
    /**
     * The edge of the window the button is at.
     * @defaultValue `"bottom-end"`
     */
    readonly position?: FloatingActionButtonPositionType | undefined;
    /** The words of actions that are links, which show their first character. */
    readonly links?: readonly string[] | undefined;
    /** The address of each of `links`, in their order. An empty one leads nowhere. */
    readonly hrefs?: readonly string[] | undefined;
    /** The actions, in order. They come after `links`, and `children` after them. */
    readonly items?: readonly ActionDialModuleItemType[] | undefined;
    /** More actions, each an `ActionDialItem`. */
    readonly children?: ReactNode;
    /** More Props for the round button. */
    readonly triggerProps?:
        | Omit<
              ActionDialTriggerPropsType,
              "aria-label" | "position" | "children"
          >
        | undefined;
    /** More Props for the list of actions. */
    readonly contentProps?:
        Omit<ActionDialContentPropsType, "aria-label"> | undefined;
};

/**
 * Renders a round button at an edge of the window that shows and hides a few
 * actions beside it.
 *
 * It also shows them while the pointer is on it. Escape, a press outside and an
 * action close it.
 *
 * @example
 * <ActionDialModule
 *     label="Create"
 *     items={[{ label: "New page", content: <File />, onClick: addPage }]}
 * />
 * @see {@link ActionDial} Composes the Parts by hand.
 * @see FloatingActionButton, for one action.
 */
export function ActionDialModule({
    label,
    icon,
    position,
    links = [],
    hrefs = [],
    items = [],
    triggerProps,
    contentProps,
    children,
    ...dial
}: ActionDialModulePropsType): ReactElement {
    return (
        <ActionDial {...dial}>
            <ActionDialTrigger
                position={position}
                aria-label={label}
                {...triggerProps}
            >
                {icon}
            </ActionDialTrigger>
            <ActionDialContent aria-label={label} {...contentProps}>
                {links.map((link, place) => (
                    <ActionDialItem key={place} label={link} asChild>
                        <a href={safeUrl(hrefs[place] || undefined, "href")}>
                            {atString({ text: link, index: 0 })}
                        </a>
                    </ActionDialItem>
                ))}
                {items.map(({ content, ...item }) => (
                    <ActionDialItem key={item.label} {...item}>
                        {content}
                    </ActionDialItem>
                ))}
                {children}
            </ActionDialContent>
        </ActionDial>
    );
}
