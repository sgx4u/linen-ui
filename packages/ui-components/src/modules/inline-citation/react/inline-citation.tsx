/**
 * The styled InlineCitation: a pill in a line of text, and a card about its
 * sources. Everything in it is a `span` or inside one, so it can be written in
 * a paragraph.
 */

import {
    useId,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    holdsVisibleFocus,
    isDrawn,
    useHover,
    usePopup,
    wordsOr,
} from "linen-ui/react";
import { ChevronLeft, ChevronRight, Globe } from "lucide-react";
import {
    inlineCitationClassName,
    inlineCitationPartClassName,
    inlineCitationProps,
} from "../core/inline-citation-definition.js";
import { Button } from "../../../elements/button/react/button.js";
import { hoverCardClassName } from "../../../elements/hover-card/core/hover-card-definition.js";
import { Link } from "../../../elements/link/react/link.js";
import { popoverClassName } from "../../../elements/popover/core/popover-definition.js";
import { tooltipArrowClassName } from "../../../elements/tooltip/core/tooltip-definition.js";
import { VisuallyHidden } from "../../../elements/visually-hidden/react/visually-hidden.js";

/** One source of an `InlineCitation`. */
export type InlineCitationSourceType = {
    /** The address of the source, such as `https://react.dev/learn`. */
    readonly url: string;
    /** The name of the page. Left out, the card shows its site. */
    readonly title?: string | undefined;
    /** A line about the page. */
    readonly description?: string | undefined;
    /** Words of the page that support the sentence. */
    readonly quote?: string | undefined;
};

/** The Props of an `InlineCitation`, and every other one of a `span`. */
export type InlineCitationPropsType = ComponentPropsWithRef<"span"> & {
    /** The sources, one or more. */
    readonly sources: readonly InlineCitationSourceType[];
    /**
     * The words on the pill. Left out or blank, they are the site of the first source,
     * and how many more there are.
     */
    readonly label?: string | undefined;
    /**
     * The name of the button to the source before.
     * @defaultValue `"Previous source"`
     */
    readonly previousLabel?: string | undefined;
    /**
     * The name of the button to the source after.
     * @defaultValue `"Next source"`
     */
    readonly nextLabel?: string | undefined;
    /**
     * What a screen reader reads after the title of a source.
     * @defaultValue `"(opens in a new tab)"`
     */
    readonly newTabLabel?: string | undefined;
};

/** The site of an address, without `www.`, or the address when it has none. */
function siteOf(url: string): string {
    if (!URL.canParse(url)) return url;

    // An address such as `mailto:` has an empty one.
    return new URL(url).hostname.replace(/^www\./, "") || url;
}

/**
 * Renders a small pill after the words a source supports. The children are those
 * words, which are highlighted while the card is open.
 *
 * The card shows while the pointer or keyboard focus is on the pill, and on a
 * press of it. Escape and a press outside hide it. With several sources it has
 * buttons to go from one to the next, and with none there is no pill.
 *
 * @example
 * <p>
 *     <InlineCitation sources={[{ url: "https://react.dev", title: "React" }]}>
 *         React draws the interface.
 *     </InlineCitation>
 * </p>
 * @see {@link HoverCard} A card about a link of your own.
 */
export function InlineCitation({
    sources,
    label,
    previousLabel = inlineCitationProps.previousLabel.default,
    nextLabel = inlineCitationProps.nextLabel.default,
    newTabLabel = inlineCitationProps.newTabLabel.default,
    className,
    children,
    ...props
}: InlineCitationPropsType): ReactElement {
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    const [pill, setPill] = useState<HTMLButtonElement | null>(null);
    const cardId = useId();
    const { handlers, ask } = useHover({
        onOpenChange: setOpen,
        openDelay: 200,
        closeDelay: 200,
    });
    const popup = usePopup({
        open,
        anchor: pill,
        gap: 8,
        onClose() {
            ask(false);
        },
    });
    const count = sources.length;
    const at = Math.min(index, count - 1);
    const source = sources[at];
    const first = sources[0];
    const site = siteOf(source?.url ?? "");

    return (
        <span
            data-slot="inline-citation"
            data-state={open ? "open" : "closed"}
            {...props}
            className={cn(inlineCitationClassName(), className)}
        >
            {isDrawn(children) && (
                <span
                    data-slot="inline-citation-text"
                    className={inlineCitationPartClassName("text")}
                >
                    {children}
                </span>
            )}
            {source !== undefined && first !== undefined && (
                <span
                    className={inlineCitationPartClassName("anchor")}
                    onPointerEnter={handlers.onPointerEnter}
                    onPointerLeave={(event) => {
                        // Keyboard focus on it keeps it open, as the pointer does.
                        if (!holdsVisibleFocus(event.currentTarget)) {
                            handlers.onPointerLeave(event);
                        }
                    }}
                    onFocus={(event) => {
                        // Focus that comes back from the card does not open it again.
                        if (
                            !event.currentTarget.contains(
                                event.relatedTarget,
                            ) &&
                            event.target.matches(":focus-visible")
                        ) {
                            ask(true);
                        }
                    }}
                    onBlur={(event) => {
                        if (
                            !event.currentTarget.contains(
                                event.relatedTarget,
                            ) &&
                            !event.currentTarget.matches(":hover")
                        ) {
                            ask(false);
                        }
                    }}
                >
                    <button
                        data-slot="inline-citation-pill"
                        type="button"
                        ref={setPill}
                        aria-expanded={open}
                        aria-controls={popup.mounted ? cardId : undefined}
                        className={inlineCitationPartClassName("pill")}
                        onClick={() => {
                            ask(true);
                        }}
                    >
                        {/* An address such as `/docs` starts with its slash, also
                            on a page read right to left. */}
                        <bdi className={inlineCitationPartClassName("host")}>
                            {wordsOr(label, siteOf(first.url))}
                        </bdi>
                        {!label?.trim() && count > 1 ? (
                            <span dir="ltr">+{count - 1}</span>
                        ) : null}
                    </button>
                    {popup.mounted ? (
                        <span
                            {...popup.props}
                            id={cardId}
                            data-slot="inline-citation-card"
                            className={cn(
                                popoverClassName(),
                                hoverCardClassName(),
                                tooltipArrowClassName(),
                                inlineCitationPartClassName("card"),
                            )}
                        >
                            <span
                                className={inlineCitationPartClassName("site")}
                            >
                                <Globe
                                    className={inlineCitationPartClassName("globe")}
                                    aria-hidden="true"
                                />
                                <bdi>{site}</bdi>
                            </span>
                            <Link
                                href={source.url}
                                variant="inline"
                                target="_blank"
                                className={inlineCitationPartClassName("title")}
                            >
                                <bdi>{wordsOr(source.title, site)}</bdi>
                                <VisuallyHidden>{` ${newTabLabel}`}</VisuallyHidden>
                            </Link>
                            {isDrawn(source.description) && (
                                <span
                                    className={inlineCitationPartClassName("description")}
                                >
                                    {source.description}
                                </span>
                            )}
                            {isDrawn(source.quote) && (
                                <span
                                    className={inlineCitationPartClassName("quote")}
                                >
                                    “{source.quote}”
                                </span>
                            )}
                            {count > 1 ? (
                                <span
                                    className={inlineCitationPartClassName("pager")}
                                >
                                    <span
                                        aria-live="polite"
                                        className={inlineCitationPartClassName("count")}
                                    >
                                        {at + 1} / {count}
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label={previousLabel}
                                        onClick={() => {
                                            setIndex((at + count - 1) % count);
                                        }}
                                    >
                                        <ChevronLeft
                                            className={inlineCitationPartClassName("arrow")}
                                            aria-hidden="true"
                                        />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon-xs"
                                        aria-label={nextLabel}
                                        onClick={() => {
                                            setIndex((at + 1) % count);
                                        }}
                                    >
                                        <ChevronRight
                                            className={inlineCitationPartClassName("arrow")}
                                            aria-hidden="true"
                                        />
                                    </Button>
                                </span>
                            ) : null}
                        </span>
                    ) : null}
                </span>
            )}
        </span>
    );
}
