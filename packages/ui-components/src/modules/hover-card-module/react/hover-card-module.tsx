/**
 * The module of the HoverCard: its Parts, arranged from a few Props. A
 * HoverCard Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { Link } from "../../../elements/link/react/link.js";
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
    type HoverCardContentPropsType,
    type HoverCardPropsType,
} from "../../../elements/hover-card/react/hover-card.js";

/** What a HoverCard is about: a control of yours, or a link it draws. */
type HoverCardTriggerType =
    | {
          /** The link or the button the card is about. */
          readonly trigger: ReactNode;
          /** Not allowed with a `trigger`. */
          readonly label?: never;
          /** Not allowed with a `trigger`. */
          readonly href?: never;
      }
    | {
          /** Left out: `label` and `href` make the link. */
          readonly trigger?: never;
          /** The words of the link the card is about. */
          readonly label: string;
          /** Where the link goes. */
          readonly href: string;
      };

/**
 * The Props of a `HoverCardModule`: what the card is about, its delays, and what
 * the card shows.
 */
export type HoverCardModulePropsType = HoverCardTriggerType &
    Pick<HoverCardPropsType, "openDelay" | "closeDelay"> & {
        /** What the card shows. */
        readonly children?: ReactNode;
        /** More Props for the card, such as its `side`. */
        readonly contentProps?: HoverCardContentPropsType | undefined;
    };

/**
 * Renders a link, and a card with more about it while the pointer or keyboard
 * focus is on it.
 *
 * A finger does not reach the card, so it only repeats what is behind the link.
 * Escape hides it.
 *
 * @example
 * <HoverCardModule label="@ada" href="/ada">
 *     The library for people and AI agents.
 * </HoverCardModule>
 * @see {@link HoverCard} Composes the Parts by hand.
 * @see TooltipModule, for a few words about a control.
 * @see PopoverModule, for controls.
 */
export function HoverCardModule({
    trigger,
    label,
    href,
    openDelay,
    closeDelay,
    contentProps,
    children,
}: HoverCardModulePropsType): ReactElement {
    return (
        <HoverCard openDelay={openDelay} closeDelay={closeDelay}>
            <HoverCardTrigger>
                {href === undefined ? (
                    trigger
                ) : (
                    <Link variant="inline" label={label} href={href} />
                )}
            </HoverCardTrigger>
            <HoverCardContent {...contentProps}>{children}</HoverCardContent>
        </HoverCard>
    );
}
