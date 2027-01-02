/**
 * The Parts of the styled SignaturePad: the root holds the strokes as path data,
 * the area draws them in SVG, and two Buttons take them back.
 */

import {
    createContext,
    useContext,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type KeyboardEvent,
    type PointerEvent,
    type ReactElement,
    type RefObject,
} from "react";
import { Eraser, Undo2 } from "lucide-react";
import { cn } from "linen-ui";
import { isDrawn, useFormValue } from "linen-ui/react";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    GhostButtonType,
    OwnFocusableButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import { FieldRequired } from "../../field/react/field-required.js";
import {
    movePen,
    signatureBox,
    signaturePenWidths,
    signatureStroke,
    undoStroke,
    type SignaturePenSizeType,
    type SignaturePointType,
} from "../core/signature-path.js";
import {
    signaturePadAreaClassName,
    signaturePadClassName,
    signaturePadProps,
} from "../core/signature-pad-definition.js";

/** The words a screen reader gets from a SignaturePad. */
export type SignaturePadLabelsType = {
    /** Nothing is drawn: `Empty`. */
    readonly empty: string;
    /** Something is drawn: `Signed`. */
    readonly signed: string;
    /** The form needs a signature: `Required`. */
    readonly required: string;
    /** The pen draws as the arrow keys move it: `Pen down`. */
    readonly penDown: string;
    /** The pen moves and does not draw: `Pen up`. */
    readonly penUp: string;
    /** How to draw with the keys. */
    readonly keys: string;
};

const englishLabels: SignaturePadLabelsType = {
    empty: "Empty",
    signed: "Signed",
    required: "Required",
    penDown: "Pen down",
    penUp: "Pen up",
    keys: "Press Space to put the pen down or lift it, and the arrow keys to move it.",
};

/** The Props of a `SignaturePad`, and every other one of a `div`. */
export type SignaturePadPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "defaultValue" | "onChange"
> & {
    /** The accessible name, shown above unless `labelHidden`. */
    readonly label: string;
    /**
     * Whether only a screen reader gets the `label`, as in a Field that shows it.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /** The name the form sends the path data under, empty when not signed. */
    readonly name?: string | undefined;
    /**
     * The strokes as SVG path data in a box of 600 by 200, or `null` or an
     * empty text when not signed. Giving it controls the SignaturePad.
     */
    readonly value?: string | null | undefined;
    /**
     * The strokes to start with, and the ones a reset of the form goes back to.
     * @defaultValue `null`
     */
    readonly defaultValue?: string | null | undefined;
    /** Runs when a stroke ends, is taken back, or all are cleared. */
    readonly onValueChange?: ((value: string | null) => void) | undefined;
    /**
     * The color of the line, any CSS color.
     * @defaultValue the color of the text
     */
    readonly penColor?: string | undefined;
    /**
     * The width of the line: `sm`, `md` or `lg`.
     * @defaultValue `"md"`
     */
    readonly penSize?: SignaturePenSizeType | undefined;
    /**
     * Whether it takes no stroke and is left out of its form.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether it shows a signature that cannot be changed, and still sends it.
     * @defaultValue `false`
     */
    readonly readOnly?: boolean | undefined;
    /**
     * Whether the form needs a signature.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether the area has focus as soon as it is drawn. It takes none while the
     * SignaturePad is `disabled` or `readOnly`.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /**
     * What a `Field` says about the value. `danger` colors the border.
     * @defaultValue `"none"`
     */
    readonly state?: "none" | "danger" | undefined;
    /**
     * The words a screen reader gets, for an app in another language. The ones
     * you leave out are in English.
     */
    readonly labels?: Partial<SignaturePadLabelsType> | undefined;
};

/** What a SignaturePad shares with its Parts. */
type SignaturePadSharedType = {
    /** The strokes. */
    readonly value: string | null;
    /** Changes the strokes. */
    readonly setValue: (value: string | null) => void;
    /** The name of the surface. */
    readonly label: string;
    /** `Empty` or `Signed`, in the words of the app. */
    readonly status: string;
    /** Whether the form needs a signature. */
    readonly required: boolean;
    /** The words for a screen reader. */
    readonly words: SignaturePadLabelsType;
    /** The color of the line. */
    readonly penColor: string;
    /** The width of the line. */
    readonly penSize: SignaturePenSizeType;
    /** Whether it takes no stroke. */
    readonly disabled: boolean;
    /** Whether the strokes cannot be changed. */
    readonly readOnly: boolean;
    /** The surface, which gets focus when the form misses the signature. */
    readonly surface: RefObject<HTMLDivElement | null>;
    /** What wires the surface to a Label and messages. */
    readonly wiring: ComponentPropsWithRef<"div">;
    /** What a `Field` says about the value. */
    readonly state: "none" | "danger";
};

const SignaturePadContext = createContext<SignaturePadSharedType | null>(null);

/**
 * Gives what the SignaturePad around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `SignaturePad`.
 */
function useSignaturePad(part: string): SignaturePadSharedType {
    const shared = useContext(SignaturePadContext);
    if (shared === null) {
        throw new Error(`${part} must be inside a SignaturePad.`);
    }

    return shared;
}

/**
 * Holds a signature that is drawn, as SVG path data, and sends it with its form.
 *
 * A pointer draws, and so do the keys: the space bar puts the pen down and lifts
 * it, and the arrow keys move it, by less with Shift. For a person who cannot see
 * the line, offer another way beside it, such as an Input for the typed name.
 *
 * @example
 * <SignaturePad label="Signature" name="signature" required>
 *     <SignaturePadArea />
 *     <SignaturePadUndo />
 *     <SignaturePadClear />
 * </SignaturePad>
 * @see {@link signatureToSvg} Gives the value as a file.
 */
export function SignaturePad({
    label,
    labelHidden = false,
    name,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    penColor = "currentColor",
    penSize = signaturePadProps.penSize.default,
    disabled = signaturePadProps.disabled.default,
    readOnly = signaturePadProps.readOnly.default,
    required = signaturePadProps.required.default,
    autoFocus = false,
    state = "none",
    labels,
    id,
    "aria-label": ariaLabel = label,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-required": ariaRequired,
    "aria-invalid": invalid = state === "danger" || undefined,
    className,
    children,
    ...props
}: SignaturePadPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue<string | null>({
        // A form sends an empty text for no signature.
        value: valueProp === "" ? null : valueProp,
        defaultValue: defaultValue || null,
        onChange: onValueChange,
    });
    const surface = useRef<HTMLDivElement>(null);
    // An area is no field, so React does not focus it.
    const [startsFocused] = useState(autoFocus && !disabled && !readOnly);
    useLayoutEffect(() => {
        if (!startsFocused) return;

        surface.current?.focus();
    }, [startsFocused]);
    const words = { ...englishLabels, ...labels };
    const status = value === null ? words.empty : words.signed;
    const isRequired = required || ariaRequired === true;

    return (
        <SignaturePadContext
            value={{
                value,
                setValue,
                label: ariaLabel,
                status,
                required: isRequired,
                words,
                penColor,
                penSize,
                disabled,
                readOnly,
                surface,
                state,
                wiring: {
                    id,
                    "aria-labelledby": labelledBy,
                    "aria-describedby": describedBy,
                    "aria-invalid": invalid,
                },
            }}
        >
            <div
                data-slot="signature-pad"
                {...props}
                className={cn(signaturePadClassName(), className)}
            >
                {!labelHidden && isDrawn(label) && (
                    // The area has the name, so a screen reader skips this.
                    <span
                        data-slot="signature-pad-label"
                        className="text-sm font-medium"
                        aria-hidden="true"
                    >
                        {label}
                        {isRequired && <FieldRequired />}
                    </span>
                )}
                {children}
                <input
                    data-slot="signature-pad-field"
                    ref={resets}
                    // Not `hidden`: the browser checks `required` on it.
                    className="pointer-events-none absolute bottom-0 left-1/2 size-px opacity-0"
                    tabIndex={-1}
                    aria-hidden="true"
                    name={name}
                    value={value ?? ""}
                    required={isRequired}
                    readOnly={readOnly}
                    disabled={disabled}
                    onChange={() => {}}
                    onFocus={() => {
                        surface.current?.focus();
                    }}
                />
            </div>
            <span role="status" className="sr-only">
                {status}
            </span>
        </SignaturePadContext>
    );
}

/** The Props of a `SignaturePadArea`, and every other one of a `div`. */
export type SignaturePadAreaPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * The words shown while it is empty.
     * @defaultValue `"Sign here"`
     */
    readonly placeholder?: string | undefined;
};

/** A stroke being drawn: its pointer, or `keys`, and its points. */
type StrokeType = {
    readonly id: number | "keys";
    readonly points: SignaturePointType[];
};

/** Where the pen of the keys starts: at the start of the baseline. */
const penStart: SignaturePointType = [60, 150];

/** Gives the place of a pointer in the box of the drawing. */
function placeIn(
    drawing: SVGSVGElement,
    { clientX, clientY }: { clientX: number; clientY: number },
): SignaturePointType {
    const point = new DOMPoint(clientX, clientY).matrixTransform(
        (drawing.getScreenCTM() as DOMMatrix).inverse(),
    );

    return [point.x, point.y];
}

/**
 * Renders the surface with its baseline, and draws the strokes as smooth SVG
 * paths, so they stay sharp at any size and take the colors of the theme.
 *
 * A pen, a finger or a mouse draws one stroke at a time; more fingers are left
 * out. A finger on it does not scroll the page. The space bar or Enter puts the
 * pen of the keys down and lifts it, and Escape drops the stroke it draws. In a
 * disabled `fieldset` nothing is drawn, and a stroke that is not done is dropped.
 *
 * @throws {Error} When it is not inside a `SignaturePad`.
 * @example
 * <SignaturePadArea placeholder="Sign your name" />
 * @see {@link SignaturePad}
 */
export function SignaturePadArea({
    placeholder = "Sign here",
    className,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onKeyDown,
    onFocus,
    onBlur,
    ref,
    ...props
}: SignaturePadAreaPropsType): ReactElement {
    const shared = useSignaturePad("SignaturePadArea");
    const { value, disabled, readOnly, surface, words } = shared;
    const isFixed = disabled || readOnly;
    const hintId = useId();
    useImperativeHandle(ref, () => surface.current as HTMLDivElement, [
        surface,
    ]);
    const [drawing, setDrawing] = useState(false);
    /** The pen of the keys, while focus shows. */
    const [pen, setPen] = useState(penStart);
    const [isPenShown, setIsPenShown] = useState(false);
    /** What the pen does, for a screen reader. */
    const [said, setSaid] = useState("");
    const sheet = useRef<SVGSVGElement>(null);
    const live = useRef<SVGPathElement>(null);
    const stroke = useRef<StrokeType | null>(null);
    const line = {
        fill: "none",
        stroke: shared.penColor,
        strokeWidth: signaturePenWidths[shared.penSize],
        strokeLinecap: "round",
        strokeLinejoin: "round",
    } as const;
    /** Starts a stroke. */
    const start = (id: StrokeType["id"], point: SignaturePointType): void => {
        stroke.current = { id, points: [point] };
        live.current?.setAttribute("d", signatureStroke([point]));
        setDrawing(true);
    };
    /** Tells whether nothing is drawn. A `fieldset` around it can disable it too. */
    const isOff = (): boolean =>
        isFixed ||
        (surface.current as HTMLElement).closest("fieldset:disabled") !== null;
    /** Ends the stroke, and keeps it unless it is dropped or the pad is off. */
    const end = (id: StrokeType["id"], isKept = true): void => {
        const done = stroke.current;
        if (done === null || done.id !== id) return;

        stroke.current = null;
        setDrawing(false);
        live.current?.setAttribute("d", "");
        if (isKept && !isOff()) {
            shared.setValue((value ?? "") + signatureStroke(done.points));
        }
    };
    /** Keeps the stroke of the pointer that ends. */
    const finish = (event: PointerEvent<HTMLDivElement>): void => {
        end(event.pointerId);
    };
    /** Draws with the keys. */
    const drawByKey = (event: KeyboardEvent<HTMLDivElement>): void => {
        const { key, ctrlKey, metaKey, altKey } = event;
        if (ctrlKey || metaKey || altKey) return;

        const current = stroke.current;
        const isDown = current?.id === "keys";
        const moved = movePen(pen, event);
        if (moved !== undefined) {
            setPen(moved);
            if (isDown) {
                current.points.push(moved);
                live.current?.setAttribute(
                    "d",
                    signatureStroke(current.points),
                );
            }
        } else if (key === " " || key === "Enter") {
            // A key that is held down presses once.
            if (!event.repeat) {
                if (isDown) {
                    end("keys");
                    setSaid(words.penUp);
                } else if (current === null) {
                    // Not while a pointer draws.
                    start("keys", pen);
                    setSaid(words.penDown);
                }
            }
        } else if (key === "Escape" && isDown) {
            end("keys", false);
            setSaid(words.penUp);
        } else return;

        event.preventDefault();
        setIsPenShown(true);
    };

    return (
        <div
            data-slot="signature-pad-area"
            // A drag here is not one of a Carousel or a Drawer around it.
            data-swipe="off"
            data-status={shared.state}
            data-disabled={disabled || undefined}
            data-readonly={readOnly || undefined}
            data-drawing={drawing || undefined}
            // A screen reader hands the arrow keys to an `application`.
            role={isFixed ? "img" : "application"}
            tabIndex={isFixed ? -1 : 0}
            {...shared.wiring}
            aria-invalid={isFixed ? undefined : shared.wiring["aria-invalid"]}
            aria-describedby={
                [shared.wiring["aria-describedby"], !isFixed && hintId]
                    .filter(Boolean)
                    .join(" ") || undefined
            }
            aria-label={[
                shared.label,
                shared.status,
                ...(shared.required ? [words.required] : []),
            ].join(", ")}
            {...props}
            ref={surface}
            className={cn(signaturePadAreaClassName(), className)}
            onPointerDown={(event) => {
                onPointerDown?.(event);
                if (isOff() || event.button !== 0) return;
                end("keys");
                if (stroke.current !== null || !event.isPrimary) return;

                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                start(
                    event.pointerId,
                    placeIn(sheet.current as SVGSVGElement, event),
                );
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event);
                const current = stroke.current;
                if (current === null || current.id !== event.pointerId) return;

                // The browser holds back moves between two frames. A page
                // without HTTPS cannot ask for them.
                const native = event.nativeEvent;
                const held = native.getCoalescedEvents?.() ?? [];
                for (const move of held.length > 0 ? held : [native]) {
                    const point = placeIn(sheet.current as SVGSVGElement, move);
                    const [x, y] = current.points[
                        current.points.length - 1
                    ] as SignaturePointType;
                    if (Math.hypot(point[0] - x, point[1] - y) >= 1) {
                        current.points.push(point);
                    }
                }
                live.current?.setAttribute(
                    "d",
                    signatureStroke(current.points),
                );
            }}
            onPointerUp={(event) => {
                onPointerUp?.(event);
                finish(event);
            }}
            onPointerCancel={(event) => {
                onPointerCancel?.(event);
                finish(event);
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (!event.defaultPrevented && !isOff()) drawByKey(event);
            }}
            onFocus={(event) => {
                onFocus?.(event);
                setIsPenShown(
                    !isFixed && event.target.matches(":focus-visible"),
                );
            }}
            onBlur={(event) => {
                onBlur?.(event);
                end("keys");
                setIsPenShown(false);
                setSaid("");
            }}
        >
            <span
                data-slot="signature-pad-baseline"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-3/4 border-b border-dashed"
            />
            {value === null && !drawing && !isFixed && (
                <span
                    data-slot="signature-pad-placeholder"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-1/4 pb-2 text-center text-sm text-muted-foreground"
                >
                    {placeholder}
                </span>
            )}
            <svg
                ref={sheet}
                data-slot="signature-pad-drawing"
                aria-hidden="true"
                viewBox={`0 0 ${String(signatureBox.width)} ${String(signatureBox.height)}`}
                className="pointer-events-none absolute inset-0 size-full"
            >
                <path {...line} d={value ?? ""} />
                <path {...line} ref={live} />
                {isPenShown && (
                    <circle
                        data-slot="signature-pad-pen"
                        data-state={drawing ? "down" : "up"}
                        cx={pen[0]}
                        cy={pen[1]}
                        r={6}
                        className="fill-background stroke-primary stroke-2 data-[state=down]:fill-primary"
                    />
                )}
            </svg>
            {!isFixed && (
                <>
                    <VisuallyHidden id={hintId}>{words.keys}</VisuallyHidden>
                    <VisuallyHidden role="status">{said}</VisuallyHidden>
                </>
            )}
        </div>
    );
}

/** The Props of `SignaturePadClear` and `SignaturePadUndo`: those of a Button. */
type StrokeButtonPropsType = Omit<
    ButtonPropsType,
    "variant" | "size" | "focusableWhenDisabled"
> &
    GhostButtonType &
    SmallButtonType &
    OwnFocusableButtonType;

/**
 * A Button of the pad that changes the strokes. It is off while there is nothing
 * to change, and keeps the focus.
 */
function StrokeButton({
    part,
    next,
    disabled: disabledProp = false,
    onClick,
    ...props
}: Omit<StrokeButtonPropsType, "label"> & {
    /** The name of the Part. */
    readonly part: string;
    /** Gives the strokes after a press. */
    readonly next: (value: string | null) => string | null;
}): ReactElement {
    const { value, setValue, disabled, readOnly } = useSignaturePad(part);

    return (
        <Button
            size="sm"
            variant="ghost"
            // A press can leave nothing more to do, and must not lose the focus.
            focusableWhenDisabled={!disabledProp && !disabled}
            {...props}
            disabled={disabledProp || disabled || readOnly || value === null}
            onClick={(event) => {
                setValue(next(value));

                return onClick?.(event);
            }}
        />
    );
}

/**
 * Renders a Button that clears the whole signature. Your own `onClick` runs after
 * the signature is cleared, and cannot stop that. An icon alone as its children is
 * named Clear.
 *
 * @throws {Error} When it is not inside a `SignaturePad`.
 * @example
 * <SignaturePadClear />
 * @see {@link SignaturePadUndo}
 */
export function SignaturePadClear({
    label,
    children,
    ...props
}: StrokeButtonPropsType): ReactElement {
    const words = isDrawn(children) ? children : label;

    return (
        <StrokeButton
            data-slot="signature-pad-clear"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, "Clear", label)}
            part="SignaturePadClear"
            next={() => null}
        >
            {isDrawn(words) ? (
                words
            ) : (
                <>
                    <Eraser className="size-4" aria-hidden="true" />
                    Clear
                </>
            )}
        </StrokeButton>
    );
}

/**
 * Renders a Button that takes back the last stroke. Your own `onClick` runs after
 * the stroke is taken back, and cannot stop that. An icon alone as its children is
 * named Undo.
 *
 * @throws {Error} When it is not inside a `SignaturePad`.
 * @example
 * <SignaturePadUndo />
 * @see {@link SignaturePadClear}
 */
export function SignaturePadUndo({
    label,
    children,
    ...props
}: StrokeButtonPropsType): ReactElement {
    const words = isDrawn(children) ? children : label;

    return (
        <StrokeButton
            data-slot="signature-pad-undo"
            {...props}
            aria-label={props["aria-label"] ?? nameFor(words, "Undo", label)}
            part="SignaturePadUndo"
            next={undoStroke}
        >
            {isDrawn(words) ? (
                words
            ) : (
                <>
                    <Undo2 className="size-4" aria-hidden="true" />
                    Undo
                </>
            )}
        </StrokeButton>
    );
}
