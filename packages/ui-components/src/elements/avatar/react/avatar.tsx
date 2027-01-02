/**
 * The styled Avatar and its Parts, one component each. The root keeps
 * whether the image has loaded and shares it with the Parts through
 * context. That is not interaction, so it has no Behavior.
 */

import {
    Children,
    createContext,
    useContext,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
import { cn } from "linen-ui";
import {
    avatarClassName,
    avatarFallbackClassName,
    avatarImageClassName,
    avatarInitials,
    type AvatarRadiusType,
    type AvatarSizeType,
    avatarProps,
} from "../core/avatar-definition.js";
import { safeUrl, Slot } from "linen-ui/react";

/** How far the picture of an Avatar has come. */
export type AvatarStatusType = "loading" | "loaded" | "failed";

/** The Props of `Avatar`: its look and name, and every one of a `span`. */
export type AvatarPropsType = ComponentPropsWithRef<"span"> & {
    /**
     * The width and the height, from `xs` to `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: AvatarSizeType | undefined;
    /**
     * How round the corners are, from `none` to `full`.
     * @defaultValue `"full"`
     */
    readonly radius?: AvatarRadiusType | undefined;
    /**
     * The name of the person. With it the whole Avatar is one image with that
     * name, whatever Part shows, and it picks the color of the fallback.
     */
    readonly label?: string | undefined;
};

/** The Props of `AvatarImage`: every one of an `img`, with `alt` required. */
export type AvatarImagePropsType = Omit<
    ComponentPropsWithRef<"img">,
    "src" | "alt"
> & {
    /** Whose picture it is. Required, so the picture always has a name. */
    readonly alt: string;
    /**
     * The address of the picture. With none, an empty one, or one that can run
     * script, no `img` is drawn.
     */
    readonly src?: string | undefined;
};

/** The Props of `AvatarFallback`: its colors, and every one of a `span`. */
export type AvatarFallbackPropsType = ComponentPropsWithRef<"span"> & {
    /**
     * Class names of colors, such as `bg-tone-2-light text-tone-2-dark`. The name
     * of the person picks one of them. With none, the colors of the theme.
     */
    readonly colors?: readonly string[] | undefined;
    /** A name, which is drawn as its initials, or anything else, such as an icon. */
    readonly children?: ReactNode;
};

/** What the root shares with its Parts. */
type AvatarSharedType = {
    /** The name of the person, when the Avatar has one. */
    readonly label: string | undefined;
    /** The status of the picture, `loading` when there is none. */
    readonly status: AvatarStatusType;
    /** Records the status of the picture. */
    readonly setStatus: (status: AvatarStatusType) => void;
};

const AvatarContext = createContext<AvatarSharedType | null>(null);

/**
 * Reads what the nearest `Avatar` shares, and throws an error that
 * names `part` when there is none.
 */
function useAvatar(part: string): AvatarSharedType {
    const shared = useContext(AvatarContext);
    if (shared === null) throw new Error(`${part} must be inside an Avatar.`);

    return shared;
}

/**
 * Renders the shape of an Avatar. Compose an `AvatarImage` and an
 * `AvatarFallback` inside it.
 *
 * It is a `span`: an image named by `label`, or without one an element with
 * no role, where the picture is named by its `alt`. The load
 * status belongs to the `src` of the picture, so a new `src` starts from
 * loading again, after a failure or a load.
 *
 * @example
 * <Avatar size="lg" label="Theme Designer">
 *     <AvatarImage src="/theme-designer.jpg" alt="Theme Designer" />
 *     <AvatarFallback>Theme Designer</AvatarFallback>
 * </Avatar>
 * @see {@link AvatarImage}
 * @see {@link AvatarFallback}
 */
export function Avatar({
    size = avatarProps.size.default,
    radius = avatarProps.radius.default,
    label,
    className,
    ...props
}: AvatarPropsType): ReactElement {
    const [status, setStatus] = useState<AvatarStatusType>("loading");
    const shared = useMemo(
        () => ({ label, status, setStatus }),
        [label, status],
    );

    return (
        <AvatarContext value={shared}>
            <span
                data-slot="avatar"
                className={cn(avatarClassName({ size, radius }), className)}
                role={label === undefined ? undefined : "img"}
                aria-label={label}
                {...props}
            />
        </AvatarContext>
    );
}

/**
 * Renders the picture of an Avatar, named by `alt`.
 *
 * It is drawn, clear, from the start so the browser can load it, and it shows
 * once it has loaded. One the browser already has counts as loaded when it
 * is drawn. One that failed, also before a server-rendered page came alive, is
 * not drawn at all. With no `src`, or one that
 * can run script, it is left out; in development the latter is warned about.
 *
 * @throws {Error} When it is not inside an `Avatar`.
 * @example
 * <AvatarImage src="/theme-designer.jpg" alt="Theme Designer" />
 * @see {@link Avatar}
 * @see {@link AvatarFallback}
 */
export function AvatarImage({
    src: address,
    alt,
    ref,
    className,
    onLoad,
    onError,
    ...props
}: AvatarImagePropsType): ReactElement | null {
    const { status, setStatus } = useAvatar("AvatarImage");
    const src = safeUrl(address, "src");
    const element = useRef<HTMLImageElement>(null);

    // The status is that of one `src`: it starts again with a new one, and when
    // the picture leaves the Avatar.
    useLayoutEffect(
        () => () => {
            setStatus("loading");
        },
        [setStatus, src],
    );
    // A picture the browser already has sends no event any more.
    useLayoutEffect(() => {
        const node = element.current;
        if (!src || node?.complete !== true || status !== "loading") return;
        if (node.naturalWidth > 0) setStatus("loaded");
        // It failed before React took over the page, or is an SVG with no size:
        // loading it again tells which.
        else node.src = src;
    });

    if (!src || status === "failed") return null;

    return (
        // The Slot gives the element to the caller's `ref` too.
        <Slot ref={ref as Ref<HTMLElement> | undefined}>
            <img
                data-slot="avatar-image"
                data-state={status}
                {...props}
                ref={element}
                className={cn(
                    avatarImageClassName(status === "loaded"),
                    className,
                )}
                src={src}
                alt={alt}
                // Before React has taken over the page the `ref` is empty, and
                // it finds out by itself once it is there.
                onLoad={(event) => {
                    onLoad?.(event);
                    if (element.current !== null) setStatus("loaded");
                }}
                onError={(event) => {
                    onError?.(event);
                    if (element.current !== null) setStatus("failed");
                }}
            />
        </Slot>
    );
}

/**
 * Renders what shows while there is no loaded picture: before it loads, when
 * it fails, and when there is none.
 *
 * It is a `span` that covers the Avatar, and it draws nothing once the picture
 * has loaded. Children in words, also in pieces such as `{first} {last}`, are
 * drawn as their initials: of the first and the last word, or the first two
 * letters of a single one. The background is
 * picked by the `label` of the Avatar, or without one by these words, so a person
 * has the same color everywhere.
 *
 * @throws {Error} When it is not inside an `Avatar`.
 * @example
 * <AvatarFallback>Theme Designer</AvatarFallback>
 * @see {@link Avatar}
 * @see {@link AvatarImage}
 */
export function AvatarFallback({
    colors,
    className,
    children,
    ...props
}: AvatarFallbackPropsType): ReactElement | null {
    const { label, status } = useAvatar("AvatarFallback");
    if (status === "loaded") return null;

    const pieces = Children.toArray(children);
    const words = pieces.every(
        (piece) => typeof piece === "string" || typeof piece === "number",
    )
        ? pieces.join("")
        : undefined;

    return (
        <span
            data-slot="avatar-fallback"
            {...props}
            className={cn(
                avatarFallbackClassName({ name: label ?? words ?? "", colors }),
                className,
            )}
        >
            {words === undefined ? children : avatarInitials(words)}
        </span>
    );
}
