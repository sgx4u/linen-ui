/**
 * The styled Link. Markup, classes, and Press wiring only. The
 * Behavior lives in `linen-ui`, and the browser follows the `href`.
 */

import {
    createContext,
    isValidElement,
    useContext,
    useState,
    type ComponentPropsWithoutRef,
    type Context,
    type HTMLAttributeAnchorTarget,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
import { cn, createChangePipeline } from "linen-ui";
import {
    fromServer,
    Part,
    safeUrl,
    textBefore,
    usePress,
} from "linen-ui/react";
import {
    linkClassName,
    linkProps,
    type LinkButtonType,
    type LinkMarkSideType,
    type LinkMarkType,
    type LinkVariantType,
} from "../core/link-definition.js";
import { type ButtonSizeType } from "../../button/core/button-definition.js";

/** The Props of a Link, whether it draws its own element or not. */
type LinkOwnPropsType = Omit<
    ComponentPropsWithoutRef<"a">,
    "onClick" | "href" | "children" | "aria-label"
> & {
    /**
     * The look: `plain` has the color of the text and no underline;
     * `hover-underline` is the same, and `muted` is quieter, and both are
     * underlined under the pointer; `inline` is colored and underlined, for
     * a link in a sentence. In a Breadcrumb, a `plain` one is quiet.
     * @defaultValue `"plain"`
     */
    readonly variant?: LinkVariantType;
    /**
     * Marks the link to the page that is open now, with `aria-current`.
     * @defaultValue `false`
     */
    readonly active?: boolean;
    /**
     * How an `active` Link looks: `underline`, a `dot` or a `bar` at its
     * `markSide`, or a `fill` behind it.
     * @defaultValue `"underline"`
     */
    readonly mark?: LinkMarkType;
    /**
     * Where a `dot` or a `bar` is: `bottom`, `top`, `start` or `end`.
     * @defaultValue `"bottom"`
     */
    readonly markSide?: LinkMarkSideType;
    /**
     * Draws the Link as a Button of this variant, with its `size`. `variant` and `mark` then do not count.
     * @defaultValue `"none"`
     */
    readonly button?: LinkButtonType;
    /**
     * The size of that Button. The `icon` ones are squares, for an icon alone.
     * @defaultValue `"md"`
     */
    readonly size?: ButtonSizeType;
    /**
     * Leaves the destination out, so nothing can follow the Link.
     * @defaultValue `false`
     */
    readonly disabled?: boolean;
    /**
     * Where the destination opens. `_blank` is a new tab, which cannot reach back
     * to this page unless the Link has a `rel` of its own.
     * @defaultValue `"_self"`
     */
    readonly target?: HTMLAttributeAnchorTarget | undefined;
    /** The words of the Link, before its children. */
    readonly label?: string;
    /**
     * Runs on each click, tap or Enter, with the event of React. The browser
     * still follows the `href`, unless it calls `preventDefault`. While a promise
     * it returns is unsettled, a second Press is blocked and not followed. A
     * click with Ctrl, Shift, Alt or the Command key does not run it, because the
     * browser opens that one in its own way. A plain click on a `_blank` Link does.
     */
    readonly onClick?:
        | ((event: MouseEvent<HTMLAnchorElement>) => void | Promise<void>)
        | undefined;
    /**
     * What a screen reader hears when a press is still pending after a second.
     * @defaultValue `"Busy"`
     */
    readonly busyLabel?: string;
    /**
     * The content of the Link. With `asChild`, the single element that
     * becomes the link.
     */
    readonly children?: ReactNode;
    /** Receives the element that is drawn. */
    readonly ref?: Ref<HTMLElement>;
    /** The accessible name, in place of the words. */
    readonly "aria-label"?: string;
};

/**
 * The props of Link: its own, and every one of an `a`. The Definition requires `href`, and so does the
 * Component. With `asChild` the child may carry the destination instead,
 * as a router's link does.
 */
export type LinkPropsType = LinkOwnPropsType &
    (
        | {
              /**
               * Where the Link goes. A URL that can run script is left
               * out.
               */
              readonly href: string;
              /**
               * Draws the Link's own `a` element.
               *
               * @defaultValue `false`
               */
              readonly asChild?: false;
          }
        | {
              /**
               * Where the Link goes, in place of the child's own `href`.
               * A URL that can run script is left out.
               */
              readonly href?: string;
              /** Makes the single child element the link. */
              readonly asChild: true;
          }
    );

/** The look a Component gives the Links in it. */
export type LinkLookType = {
    /** The classes of each of them. */
    readonly className: string;
};

/**
 * The look of each Link inside a Component that gives its Links a look, such
 * as a Breadcrumb. Only a `plain` Link that is no `button` takes it. A page Node
 * always has a `variant`, so the default has to count as no choice.
 */
export const LinkLookContext: Context<LinkLookType | undefined> = createContext<
    LinkLookType | undefined
>(undefined);

/** Stands in for `onClick` when a Link has none, as Press needs one. */
function noop(): undefined {
    return undefined;
}

/**
 * Renders a Link in an `a` element.
 *
 * The words are `label`, then the children, such as an Icon. They are
 * the accessible name unless `aria-label` is given, which also names a
 * Link that shows no words. With none of the three the Link has no name.
 *
 * `asChild` merges the Link onto its child element and keeps Press on it;
 * `label` is then not drawn. A disabled Link is always its own `a` with
 * no `href`, holding the words and the `aria-label` of that child, so nothing
 * can follow it.
 *
 * @example
 * <Link href="/docs">Docs</Link>
 *
 * <Link asChild>
 *     <a href="/docs">Docs</a>
 * </Link>
 */
export function Link({ ref, ...props }: LinkPropsType): ReactElement {
    const {
        variant = linkProps.variant.default,
        active,
        mark = linkProps.mark.default,
        markSide = linkProps.markSide.default,
        button = linkProps.button.default,
        size = linkProps.size.default,
        disabled: isDisabled,
        target: _target,
        rel: _rel,
        label,
        onClick = noop,
        busyLabel = "Busy",
        children,
        asChild: isChild,
        href,
        "aria-label": ariaLabel,
        className,
        ...attributes
    } = props;
    const look = useContext(LinkLookContext);
    const [pipeline] = useState(() => createChangePipeline({ pending: false }));

    const disabled = isDisabled === true;
    const asChild = isChild === true;
    // A disabled Link draws its own `a`, so it takes only the words of the child.
    const words = asChild && disabled ? wordsOf(children) : undefined;

    const bindings = usePress({
        pipeline,
        onPress: onClick,
        busyAnnouncement: busyLabel,
        element: "link",
        ...(disabled ? { disabled: true } : {}),
    });

    return (
        <Part
            element="a"
            bindings={bindings}
            className={cn(
                linkClassName({
                    variant,
                    mark,
                    markSide,
                    button,
                    size,
                }),
                variant === linkProps.variant.default &&
                    button === "none" &&
                    look?.className,
                className,
            )}
            asChild={asChild && !disabled}
            attributes={{
                "data-slot": "link",
                ...attributes,
                ...linkAttributes(props),
            }}
            ref={ref}
            ariaLabel={ariaLabel ?? words?.["aria-label"]}
        >
            {asChild
                ? words === undefined
                    ? children
                    : words.children
                : textBefore(label, children)}
        </Part>
    );
}

/**
 * Returns the `href`, `target`, `rel` and `aria-current` attributes of a Link.
 * One that opens a new tab gets a safe `rel`, unless the app gives its own. A
 * disabled Link gets none of the first three.
 */
function linkAttributes(
    props: LinkPropsType,
): Readonly<Record<string, string>> {
    const attributes: Record<string, string> = {};

    if (props.disabled !== true) {
        const href = safeUrl(props.href, "href");
        if (href !== undefined) attributes["href"] = href;

        const { target, rel } = props;
        if (target !== undefined) attributes["target"] = target;
        if (rel !== undefined) attributes["rel"] = rel;
        else if (target === "_blank") attributes["rel"] = "noopener noreferrer";
    }

    if (props.active === true) attributes["aria-current"] = "page";

    return attributes;
}

/** What names a link: its content, or an `aria-label` in place of that. */
type WordsType = {
    readonly children?: ReactNode;
    readonly "aria-label"?: string;
};

/**
 * Returns the words of the child element a disabled `asChild` Link does
 * not draw. Children that are not one element are the words themselves.
 */
function wordsOf(children: ReactNode): WordsType {
    const child = fromServer(children);

    return isValidElement<WordsType>(child) ? child.props : { children };
}
