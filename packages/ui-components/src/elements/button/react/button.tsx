/**
 * The styled Button. Markup, classes, and Press wiring only.
 * The Behavior lives in `linen-ui`.
 */

import {
    isValidElement,
    useState,
    type ComponentPropsWithoutRef,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
import { cn, createChangePipeline } from "linen-ui";
import type { PressInputType } from "linen-ui";
import {
    fromServer,
    isAnchorChild,
    Part,
    useEffects,
    usePointerFocus,
    usePress,
    type EffectsByNameType,
} from "linen-ui/react";
import { ripple } from "linen-ui/effects/ripple";
import { shine } from "linen-ui/effects/shine";
import { glow } from "linen-ui/effects/glow";
import { magnet } from "linen-ui/effects/magnet";
import { squish } from "linen-ui/effects/squish";
import { confetti } from "linen-ui/effects/confetti";
import {
    buttonClassName,
    buttonProps,
    type ButtonEffectType,
    type ButtonSizeType,
    type ButtonVariantType,
} from "../core/button-definition.js";

/**
 * The Props of a Button: its own, and the other attributes of a `button`, such as
 * `id`, `aria-controls` or `onKeyDown`.
 */
export type ButtonPropsType = Omit<
    ComponentPropsWithoutRef<"button">,
    "onClick" | "disabled" | "type" | "children"
> & {
    /**
     * The look. `primary`, `secondary`, `success`, `warn`, `danger` and `muted`
     * fill the box with that color. Each also has a `-ghost`, which colors only
     * the words, a `-light`, which has a light wash, and an `-outline`, which
     * colors the border and the words, such as `primary-outline`. `dark` is a
     * dark box, `outline` and `ghost` have no color, `link` looks like a link,
     * and `plain` has no look at all, for content of your own.
     * @defaultValue `"primary"`
     */
    readonly variant?: ButtonVariantType;
    /**
     * The height, the space at the sides and the size of the words: `xs`, `sm`,
     * `md`, `lg` or `xl`. `icon-xs`, `icon-sm`, `icon`, `icon-lg` and `icon-xl`
     * are squares of the same heights, for an icon alone. Give one an
     * `aria-label`. `link` and `wrapper` are only as high as what is in them, with
     * a little space around it: `link` has larger words, and `wrapper` is for
     * content of your own.
     * @defaultValue `"md"`
     */
    readonly size?: ButtonSizeType;
    /**
     * What it does on top of its look, one or more. `ripple` sends a wave from
     * the place of each press, `squish` presses it in and lets it spring back,
     * and `confetti` throws small pieces. Under the pointer, `shine` runs a
     * band of light over it, `glow` has a light that follows, and `magnet`
     * pulls it towards the mouse.
     */
    readonly effects?: readonly ButtonEffectType[] | undefined;
    /**
     * Blocks Press and takes the Button out of the Tab order.
     * @defaultValue `false`
     */
    readonly disabled?: boolean;
    /** The words of the Button, used when there are no `children`. */
    readonly label?: string;
    /**
     * Runs on each click, tap, Enter or Space, with the event of React. While a
     * promise it returns is unsettled, a second Press is blocked.
     */
    readonly onClick?:
        | ((event: MouseEvent<HTMLButtonElement>) => void | Promise<void>)
        | undefined;
    /**
     * Puts the look and the Press of the Button on its single child element, in
     * place of drawing a `button`. A child that is text or a fragment stays
     * inside a `button`. A child that is a Component has to put the
     * `className`, the event handlers, the other attributes and the `ref` it is
     * given on the element it draws, as the link of a router does. A `Link` does
     * not, so give an `a` instead: around a `Link`, the look, `disabled` and
     * `onClick` of the Button are lost. A child link keeps its `href` when
     * `disabled`, which a middle click still follows.
     * @defaultValue `false`
     */
    readonly asChild?: boolean;
    /**
     * Keeps the Button in the Tab order while it is `disabled`. Set it on one that
     * its own press can disable, such as Next on the last page, so that focus is
     * not lost.
     * A disabled link is out of the Tab order either way.
     * @defaultValue `false`
     */
    readonly focusableWhenDisabled?: boolean | undefined;
    /**
     * What a screen reader hears when a press is still pending after a second.
     * @defaultValue `"Busy"`
     */
    readonly busyLabel?: string | undefined;
    /**
     * What the Button does in a form. `button` does nothing; `submit` sends the
     * form and `reset` clears it, after `onClick`. A Press that is blocked, as
     * while pending, blocks both. It is not passed to the child of `asChild`.
     * @defaultValue `"button"`
     */
    readonly type?: "button" | "submit" | "reset";
    /** What the Button shows, and its accessible name. It wins over `label`. */
    readonly children?: ReactNode;
    /** Receives the element that is drawn, the child when `asChild` uses it. */
    readonly ref?: Ref<HTMLElement>;
    /** The accessible name, for a Button that shows no words. */
    readonly "aria-label"?: string | undefined;
    /** More classes. They win over those of the look. */
    readonly className?: string | undefined;
};

/** The effects of a Button. An app adds one of its own here. */
const buttonEffects: EffectsByNameType<ButtonEffectType> = {
    ripple,
    shine,
    glow,
    magnet,
    squish,
    confetti,
};

/**
 * Stands in for a missing `onClick`, so a Button without one still runs
 * Press.
 */
function noop(): undefined {
    return undefined;
}

/**
 * Tells Press what it is bound to. A Button that draws its own element is a
 * native button, and so are text, a fragment and a child `button` of
 * `asChild`. A child that is a link keeps its own semantics, so Enter follows
 * it, and any other child gets the button role and keys from Press.
 */
function pressKind(
    props: Pick<ButtonPropsType, "asChild" | "children">,
): Pick<PressInputType, "element"> {
    const child = fromServer(props.children);
    // Text, a fragment and the like stay inside a `button`.
    const isDrawn =
        props.asChild === true &&
        isValidElement(child) &&
        typeof child.type !== "symbol";
    if (!isDrawn || child.type === "button") return { element: "button" };

    return isAnchorChild(child) ? { element: "link" } : {};
}

/**
 * Renders a Button, which starts an action on Press.
 *
 * The accessible name is `aria-label` when given, or else the text of the
 * children, or of `label` when there are no children. With none of the three
 * the Button has no name. While `onClick` is unsettled the element is
 * `aria-busy`, a second Press is blocked, and after one second a screen reader
 * hears `busyLabel`. `disabled` blocks Press. An error
 * `onClick` throws is rethrown on a microtask, so the page reports it.
 *
 * @decision The words stay on one line, also when they are wider than the page.
 * An app that wants them to wrap adds `h-auto whitespace-normal wrap-anywhere`
 * to `className`.
 * @decision A `Link` does not work as the child of `asChild`, because an `a` or
 * a router's link does the same, and a `Link` would have to take styles and
 * handlers from outside.
 * @example
 * <Button variant="outline" onClick={() => save()}>
 *     Save
 * </Button>
 * @example
 * <Button variant="danger-light" size="icon" aria-label="Delete">
 *     <Trash className="size-4" aria-hidden="true" />
 * </Button>
 * @see {@link ButtonModule} Shows a loader or a bar while the work runs, copies, downloads or cancels.
 */
export function Button({
    variant = buttonProps.variant.default,
    size = buttonProps.size.default,
    effects,
    disabled = buttonProps.disabled.default,
    label,
    onClick = noop,
    asChild = false,
    focusableWhenDisabled = false,
    busyLabel = "Busy",
    type = "button",
    children,
    ref,
    "aria-label": ariaLabel,
    className,
    ...attributes
}: ButtonPropsType): ReactElement {
    usePointerFocus();
    const target = useEffects({ effects, byName: buttonEffects, ref });
    const content = children ?? label;
    const [pipeline] = useState(() => createChangePipeline({ pending: false }));
    const bindings = usePress({
        pipeline,
        onPress: onClick,
        busyAnnouncement: busyLabel,
        focusableWhenDisabled,
        ...pressKind({ asChild, children }),
        ...(disabled ? { disabled } : {}),
    });

    return (
        <Part
            element="button"
            bindings={bindings}
            className={cn(buttonClassName({ variant, size }), className)}
            asChild={asChild}
            type={type}
            ref={target}
            ariaLabel={ariaLabel}
            attributes={{ "data-slot": "button", ...attributes }}
        >
            {/* In a fragment, a change of the words leaves the layers of the
                effects: React clears an element whose only child is a text. */}
            {asChild ? content : <>{content}</>}
        </Part>
    );
}
