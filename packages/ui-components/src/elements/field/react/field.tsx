/**
 * The Parts of the styled Field: a Label, a control, a hint and an error, wired
 * together by the ids their root gives.
 */

import {
    Children,
    createContext,
    isValidElement,
    useContext,
    useId,
    useLayoutEffect,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import { fromServer, isDrawn, Slot } from "linen-ui/react";
import {
    fieldClassName,
    fieldMessageClassName,
} from "../core/field-definition.js";
import { type InputStateType } from "../../input/core/input-definition.js";
import {
    labelClassName,
    labelProps,
} from "../../label/core/label-definition.js";
import { FieldRequired } from "./field-required.js";

/** What a Field gives its control. */
export type FieldControlType = {
    /** The id the Label points at. */
    readonly id: string;
    /** The ids of the hint and the error that are shown. */
    readonly "aria-describedby": string | undefined;
    /** Whether the value is wrong, for the look and a screen reader. */
    readonly state: Extract<InputStateType, "none" | "danger">;
    /** Tells a screen reader that the Field is `required`. */
    readonly "aria-required": true | undefined;
};

/** The Props of a `Field`, and every other one of a `div`. */
export type FieldPropsType = Omit<ComponentPropsWithRef<"div">, "id"> & {
    /** The id of the control, or one of its own when left out. */
    readonly id?: string | undefined;
    /**
     * Whether the Label shows that a value is needed.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
};

/** The Props of a `FieldLabel`: those of a `label`. */
export type FieldLabelPropsType = Omit<
    ComponentPropsWithRef<"label">,
    "htmlFor"
>;

/** The Props of a `FieldControl`. */
export type FieldControlPropsType = {
    /**
     * The control, which gets what wires it to the Label and the messages. A
     * function draws it by hand, for a control inside another element.
     */
    readonly children:
        ReactElement | ((control: FieldControlType) => ReactNode);
};

/** The Props of a `FieldHint` and of a `FieldError`: those of a `p`. */
export type FieldMessagePropsType = Omit<ComponentPropsWithRef<"p">, "id">;

/** What a Field shares with its Parts. */
type FieldSharedType = {
    /** The id of the control. */
    readonly id: string;
    /** Whether the Label shows that a value is needed. */
    readonly required: boolean;
    /** Whether a hint is drawn. */
    readonly hasHint: boolean;
    /** Whether an error is drawn. */
    readonly hasError: boolean;
    /** Tells whether a hint is drawn. */
    readonly setHasHint: (drawn: boolean) => void;
    /** Tells whether an error is drawn. */
    readonly setHasError: (drawn: boolean) => void;
};

const FieldContext = createContext<FieldSharedType | null>(null);

/**
 * Gives what the Field around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Field`.
 */
function useFieldShared(part: string): FieldSharedType {
    const field = useContext(FieldContext);
    if (field === null) throw new Error(`${part} must be inside a Field.`);

    return field;
}

/**
 * Holds a Label, a control and its messages, and wires them together.
 *
 * The server HTML names a hint and an error that are direct children. One inside
 * another element or Component is named once the page runs.
 *
 * @example
 * <Field required>
 *     <FieldLabel>Email</FieldLabel>
 *     <FieldControl>
 *         <Input type="email" />
 *     </FieldControl>
 *     <FieldHint>We never share it.</FieldHint>
 *     <FieldError>{error}</FieldError>
 * </Field>
 * @see FieldModule, the whole of it from a few Props.
 */
export function Field({
    id: idProp,
    required = false,
    className,
    children,
    ...props
}: FieldPropsType): ReactElement {
    const ownId = useId();
    const id = idProp ?? ownId;
    // What is drawn from the start, so the server HTML names it too.
    const first = Children.toArray(children).filter((child) =>
        isValidElement<{ readonly children?: ReactNode }>(child),
    );
    const [hasHint, setHasHint] = useState(() =>
        first.some((child) => fromServer(child.type) === FieldHint),
    );
    const [hasError, setHasError] = useState(() =>
        first.some(
            (child) =>
                fromServer(child.type) === FieldError &&
                isDrawn(child.props.children),
        ),
    );

    return (
        <FieldContext
            value={{
                id,
                required,
                hasHint,
                hasError,
                setHasHint,
                setHasError,
            }}
        >
            <div
                data-invalid={hasError || undefined}
                {...props}
                data-slot="field"
                className={cn(fieldClassName(), className)}
            >
                {children}
            </div>
        </FieldContext>
    );
}

/**
 * Renders the Label of the control, with a mark when a value is needed.
 *
 * @throws {Error} When it is not inside a `Field`.
 * @example
 * <FieldLabel>Email</FieldLabel>
 * @see {@link FieldControl}
 */
export function FieldLabel({
    className,
    children,
    ...props
}: FieldLabelPropsType): ReactElement {
    const { id, required } = useFieldShared("FieldLabel");

    return (
        <label
            {...props}
            data-slot="field-label"
            htmlFor={id}
            className={cn(
                labelClassName({
                    size: labelProps.size.default,
                    color: labelProps.color.default,
                }),
                className,
            )}
        >
            {children}
            {required && <FieldRequired />}
        </label>
    );
}

/**
 * Draws the control with the id, the ids of the messages and the state that wire
 * it to the rest. It draws no element of its own.
 *
 * An element gets them as Props. The id of the Field replaces its own, its own
 * `aria-describedby` is read before the messages, and its own `state` stays while
 * there is no error. An HTML element gets `aria-invalid` in place of `state`.
 *
 * Give a function when the element is not the control itself, such as an
 * `InputGroup` around an input, and spread what it gets on the control.
 *
 * @throws {Error} When it is not inside a `Field`.
 * @example
 * <FieldControl>
 *     <Input name="email" />
 * </FieldControl>
 * @example
 * <FieldControl>
 *     {({ state, ...control }) => (
 *         <InputGroup state={state}>
 *             <InputGroupInput
 *                 {...control}
 *                 aria-invalid={state === "danger" || undefined}
 *             />
 *         </InputGroup>
 *     )}
 * </FieldControl>
 * @see {@link Field}
 */
export function FieldControl({ children }: FieldControlPropsType): ReactNode {
    const { id, required, hasHint, hasError } = useFieldShared("FieldControl");
    const messages = [hasHint && `${id}-hint`, hasError && `${id}-error`];
    const wiring = {
        id,
        "aria-describedby": messages.filter(Boolean).join(" ") || undefined,
        "aria-required": required || undefined,
    };

    if (typeof children === "function") {
        return children({ ...wiring, state: hasError ? "danger" : "none" });
    }

    const { type, props } = fromServer(children) as ReactElement<
        Partial<FieldControlType>
    >;
    const wrong =
        typeof type === "string"
            ? { "aria-invalid": true }
            : { state: "danger" };

    return (
        <Slot
            {...wiring}
            {...(hasError && wrong)}
            aria-describedby={
                [props["aria-describedby"], ...messages]
                    .filter(Boolean)
                    .join(" ") || undefined
            }
        >
            {children}
        </Slot>
    );
}

/**
 * Renders what to know before typing.
 *
 * @throws {Error} When it is not inside a `Field`.
 * @example
 * <FieldHint>We never share it.</FieldHint>
 * @see {@link FieldError}
 */
export function FieldHint({
    className,
    ...props
}: FieldMessagePropsType): ReactElement {
    const { id, setHasHint } = useFieldShared("FieldHint");

    useLayoutEffect(() => {
        setHasHint(true);

        return () => {
            setHasHint(false);
        };
    }, [setHasHint]);

    return (
        <p
            data-slot="field-hint"
            {...props}
            id={`${id}-hint`}
            className={cn(fieldMessageClassName("hint"), className)}
        />
    );
}

/**
 * Renders what is wrong with the value, which a screen reader reads as it comes.
 * With no children, or only an empty list or `false` in them, it draws nothing and
 * the value counts as right.
 *
 * @throws {Error} When it is not inside a `Field`.
 * @example
 * <FieldError>{error}</FieldError>
 * @see {@link FieldHint}
 */
export function FieldError({
    className,
    ...props
}: FieldMessagePropsType): ReactElement | null {
    const { id, setHasError } = useFieldShared("FieldError");
    const shown = isDrawn(props.children);

    useLayoutEffect(() => {
        if (!shown) return;

        setHasError(true);

        return () => {
            setHasError(false);
        };
    }, [setHasError, shown]);

    if (!shown) return null;

    return (
        <p
            data-slot="field-error"
            role="alert"
            {...props}
            id={`${id}-error`}
            className={cn(fieldMessageClassName("error"), className)}
        />
    );
}
