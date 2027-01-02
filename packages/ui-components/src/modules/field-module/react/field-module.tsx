/**
 * The module of the Field: a control with its Label, a hint and an error, wired
 * together. It knows nothing of a form library. A Field Node in a Page document
 * renders through it.
 */

import {
    Children,
    cloneElement,
    isValidElement,
    type ReactElement,
    type ReactNode,
} from "react";
import { fromServer, isDrawn } from "linen-ui/react";
import {
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
    Field,
    type FieldControlPropsType,
    type FieldLabelPropsType,
    type FieldMessagePropsType,
    type FieldPropsType,
} from "../../../elements/field/react/field.js";

/** The Props of the `div` that `renderPage` puts around a Node. */
type NodeBoxPropsType = {
    readonly "data-ui-node"?: string;
    readonly children?: ReactNode;
};

/**
 * Gives the control inside the box of a Node, wired to its Field. Its own Label
 * is not drawn when it has the words of the Field, which every Node of a control
 * has to repeat.
 */
function nodeControl(
    box: ReactElement<NodeBoxPropsType>,
    label: ReactNode,
): ReactElement {
    const [first, ...rest] = Children.toArray(box.props.children);
    const control = fromServer(first) as ReactElement<{
        readonly label?: string;
    }>;
    const isSame = control.props.label === label;

    return cloneElement(
        box,
        undefined,
        <FieldControl key="control">
            {isSame
                ? cloneElement(
                      control as ReactElement<Record<string, unknown>>,
                      {
                          label: undefined,
                          "aria-label": label,
                      },
                  )
                : control}
        </FieldControl>,
        ...rest,
    );
}

/** The Props of a `FieldModule`: those of a `Field`, and what its Parts show. */
export type FieldModulePropsType = Omit<FieldPropsType, "children"> & {
    /** The words of the Label. */
    readonly label: ReactNode;
    /** What to know before typing. */
    readonly hint?: ReactNode;
    /** What is wrong with the value. A screen reader reads it as it comes. */
    readonly error?: ReactNode;
    /** The control, or a function that draws it, as in a `FieldControl`. */
    readonly children?: FieldControlPropsType["children"] | undefined;
    /** More Props for the Label. */
    readonly labelProps?: FieldLabelPropsType | undefined;
    /** More Props for the hint. */
    readonly hintProps?: FieldMessagePropsType | undefined;
    /** More Props for the error. */
    readonly errorProps?: FieldMessagePropsType | undefined;
};

/**
 * Renders a control under its Label, with a hint and an error.
 *
 * @example
 * <FieldModule label="Email" hint="We never share it." error={error}>
 *     <Input type="email" name="email" />
 * </FieldModule>
 * @see {@link Field} Composes the Parts by hand.
 * @see FormField, the same for a field of a Form.
 */
export function FieldModule({
    label,
    hint,
    error,
    children,
    labelProps,
    hintProps,
    errorProps,
    ...root
}: FieldModulePropsType): ReactElement {
    // A Field Node can hold several, of which the first is the control.
    const [first, ...rest] = Children.toArray(children as ReactNode);
    const box = fromServer(first);
    const isNode =
        isValidElement<NodeBoxPropsType>(box) && "data-ui-node" in box.props;
    const control = isNode
        ? [nodeControl(box, label), ...rest]
        : children !== undefined && <FieldControl>{children}</FieldControl>;

    return (
        <Field {...root}>
            <FieldLabel {...labelProps}>{label}</FieldLabel>
            {control}
            {isDrawn(hint) && <FieldHint {...hintProps}>{hint}</FieldHint>}
            <FieldError {...errorProps}>{error}</FieldError>
        </Field>
    );
}
