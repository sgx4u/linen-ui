/**
 * The styled Form, on TanStack Form: the library holds the values and the checks,
 * and these Components draw them.
 */

import {
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import {
    createFormHook,
    createFormHookContexts,
    defaultValidationLogic,
    type AnyFieldApi,
    type AnyFormApi,
    type ValidationLogicFn,
} from "@tanstack/react-form";
import { cn, focusFirst } from "linen-ui";
import { formClassName, formProps } from "../core/form-definition.js";
import { isDrawn, safeUrl } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import {
    Field,
    FieldControl,
    FieldError,
    FieldHint,
    FieldLabel,
    type FieldControlPropsType,
    type FieldLabelPropsType,
    type FieldMessagePropsType,
    type FieldPropsType,
} from "../../field/react/field.js";

const { fieldContext, formContext, useFieldContext, useFormContext } =
    /* @__PURE__ */ createFormHookContexts();

/** The Props of a Form, and every other one of a `form`. */
export type FormPropsType = Omit<
    ComponentPropsWithRef<"form">,
    "action" | "method"
> & {
    /** The accessible name, when no heading around it gives one. */
    readonly label?: string | undefined;
    /**
     * Where the browser sends a Form that is not of `useAppForm`. Without it such
     * a Form is not sent.
     */
    readonly action?: string | undefined;
    /**
     * How the browser sends it to `action`: `post` or `get`.
     * @defaultValue `"post"`
     */
    readonly method?: "post" | "get" | undefined;
};

/**
 * The Props of a `FormField`: those of a `Field`, so every other one of the `div`
 * around it, and what its Parts show. The form gives the error.
 */
export type FormFieldPropsType = Omit<FieldPropsType, "children"> & {
    /** The words of the Label. */
    readonly label: ReactNode;
    /** What to know before typing. */
    readonly hint?: ReactNode;
    /** The control, or a function that draws it, as in a `FieldControl`. */
    readonly children: FieldControlPropsType["children"];
    /** More Props for the Label. */
    readonly labelProps?: FieldLabelPropsType | undefined;
    /** More Props for the hint. */
    readonly hintProps?: FieldMessagePropsType | undefined;
    /** More Props for the error. */
    readonly errorProps?: FieldMessagePropsType | undefined;
};

/**
 * The Props of `FormSubmit`: those of a Button that sends the form. It has no
 * `asChild`, because another element would not send it.
 */
export type FormSubmitPropsType = Omit<
    ButtonPropsType,
    "type" | "onClick" | "asChild"
>;

/**
 * Renders the `form` element of a form of `useAppForm`. Your `onSubmit` runs
 * first, and its `preventDefault` keeps such a form from being sent.
 *
 * Sending it runs the checks. When one fails, focus goes to the first field that
 * is wrong, and otherwise the `onSubmit` of the form runs.
 *
 * Outside the `AppForm` of a form it is a plain form: the browser checks the
 * fields and sends their values to `action`. One that holds a file field is sent
 * by `post` as `multipart/form-data`, or the files would stay behind, unless you
 * give `encType`.
 *
 * @example
 * const form = useAppForm({
 *     defaultValues: { email: "" },
 *     onSubmit: ({ value }) => save(value),
 * });
 *
 * return (
 *     <form.AppForm>
 *         <form.Form>
 *             <form.AppField
 *                 name="email"
 *                 validators={{
 *                     onSubmit: ({ value }) =>
 *                         value === "" ? "Enter your email" : undefined,
 *                 }}
 *             >
 *                 {(field) => (
 *                     <field.FormField label="Email">
 *                         <Input
 *                             value={field.state.value}
 *                             onBlur={field.handleBlur}
 *                             onChange={(event) =>
 *                                 field.handleChange(event.target.value)
 *                             }
 *                         />
 *                     </field.FormField>
 *                 )}
 *             </form.AppField>
 *             <form.FormSubmit>Save</form.FormSubmit>
 *         </form.Form>
 *     </form.AppForm>
 * );
 * @example
 * <Form action="/subscribe">
 *     <Input label="Email" name="email" type="email" required />
 *     <Button type="submit" label="Subscribe" />
 * </Form>
 * @see {@link useAppForm} Makes the form.
 */
export function Form({
    label,
    action,
    method = formProps.method.default,
    className,
    onSubmit,
    ...props
}: FormPropsType): ReactElement {
    const form = useContext(formContext) as ReturnType<
        typeof useFormContext
    > | null;

    if (form === null) {
        const address = safeUrl(action, "action");

        return (
            <form
                data-slot="form"
                aria-label={label}
                {...props}
                action={address}
                method={method}
                className={cn(formClassName(), className)}
                onSubmit={(event) => {
                    onSubmit?.(event);
                    // It would load the page again, and lose what is typed.
                    if (address === undefined) event.preventDefault();

                    const element = event.currentTarget;
                    if (
                        method === "post" &&
                        props.encType === undefined &&
                        [...element.elements].some((field) =>
                            field.matches("[type=file]"),
                        )
                    ) {
                        element.enctype = "multipart/form-data";
                    }
                }}
            />
        );
    }

    return (
        <form
            data-slot="form"
            aria-label={label}
            {...props}
            // The messages are drawn here, and not by the browser.
            noValidate
            className={cn(formClassName(), className)}
            onSubmit={(event) => {
                onSubmit?.(event);
                const kept = event.defaultPrevented;
                const element = event.currentTarget;
                event.preventDefault();
                event.stopPropagation();
                if (kept) return;

                void send(form).then(() => {
                    if (!form.state.isValid) focusWrong(element);
                });
            }}
        />
    );
}

/**
 * Sends a form, and runs every check first. On the first send alone, TanStack Form
 * runs none while a value is wrong or still being checked, so this send is not
 * counted as the first until it has begun.
 */
function send(form: AnyFormApi): Promise<void> {
    /** Changes the number of times the form was sent. */
    const count = (by: number): void => {
        form.baseStore.setState((state) => ({
            ...state,
            submissionAttempts: state.submissionAttempts + by,
        }));
    };
    count(1);
    const sent = form.handleSubmit();
    count(-1);

    return sent;
}

/** Moves focus to the first field of a form that is wrong. */
function focusWrong(form: HTMLFormElement): void {
    const first = form.querySelector<HTMLElement>("[aria-invalid=true], [data-slot=field][data-invalid]");
    // A group of buttons says nothing about itself, but its Field does.
    const wrong =
        first?.querySelector<HTMLElement>("[aria-invalid=true]") ??
        first?.querySelector<HTMLElement>(":scope > [data-slot=field-label] ~ *") ??
        first;
    wrong?.focus();
    // A group takes no focus itself.
    if (wrong && !wrong.contains(document.activeElement)) focusFirst(wrong);
}

/**
 * Renders the control of a field with its Label, a hint and the first thing that is
 * wrong with its value.
 *
 * @throws {Error} When it is not inside the `AppField` of a form.
 * @example
 * <field.FormField label="Email" hint="We never share it.">
 *     <Input value={field.state.value} onBlur={field.handleBlur} />
 * </field.FormField>
 * @see {@link Field} The same without a form.
 */
export function FormField({
    label,
    hint,
    children,
    labelProps,
    hintProps,
    errorProps,
    ...root
}: FormFieldPropsType): ReactElement {
    const { errors } = useFieldContext().state.meta;

    return (
        <Field {...root}>
            <FieldLabel {...labelProps}>{label}</FieldLabel>
            <FieldControl>{children}</FieldControl>
            {isDrawn(hint) && <FieldHint {...hintProps}>{hint}</FieldHint>}
            <FieldError {...errorProps}>{messageOf(errors[0])}</FieldError>
        </Field>
    );
}

/** The words of an error: itself, or the `message` of one from a schema. */
function messageOf(error: unknown): string | undefined {
    if (typeof error === "string" || error === undefined) return error;

    return String((error as { readonly message?: unknown }).message);
}

/**
 * Renders the Button that sends the form. It is blocked while the form is on its
 * way.
 *
 * @throws {Error} When it is not inside the `AppForm` of a form.
 * @example
 * <form.FormSubmit>Save</form.FormSubmit>
 * @see {@link Form}
 */
export function FormSubmit({
    disabled = false,
    focusableWhenDisabled = false,
    ...props
}: FormSubmitPropsType): ReactElement {
    const form = useFormContext();

    return (
        <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
                <Button
                    data-slot="form-submit"
                    {...props}
                    type="submit"
                    disabled={disabled || isSubmitting}
                    // It keeps the focus while the form is sent.
                    focusableWhenDisabled={!disabled || focusableWhenDisabled}
                    aria-busy={isSubmitting || undefined}
                />
            )}
        </form.Subscribe>
    );
}

/** The parts of a field that `useAppForm` gives. */
type FieldPartsType = {
    /** Draws the control with its Label and messages. */
    readonly FormField: typeof FormField;
};

/** The parts of a form that `useAppForm` gives. */
type FormPartsType = {
    /** Draws the `form` element. */
    readonly Form: typeof Form;
    /** Draws the Button that sends it. */
    readonly FormSubmit: typeof FormSubmit;
};

const formHook = /* @__PURE__ */ createFormHook({
    fieldContext,
    formContext,
    fieldComponents: { FormField },
    formComponents: { Form, FormSubmit },
});

/**
 * The error that sending the form left on a field, or on the form and the fields
 * its own checks named. Each is given back to the one that made it, or the next
 * send would not clear it.
 */
function errorOfLastSend(input: {
    readonly fieldApi?: AnyFieldApi;
    readonly formApi?: AnyFormApi;
}): unknown {
    if (input.fieldApi !== undefined) {
        const { errorMap, errorSourceMap } = input.fieldApi.state.meta;

        return errorSourceMap.onSubmit === "form"
            ? undefined
            : errorMap.onSubmit;
    }

    const { errorMap, fieldMeta } = (input.formApi as AnyFormApi).state;
    const fields: Record<string, unknown> = {};
    for (const [name, meta] of Object.entries(
        fieldMeta as Record<string, AnyFieldApi["state"]["meta"]>,
    )) {
        if (meta.errorSourceMap.onSubmit === "form") {
            fields[name] = meta.errorMap.onSubmit;
        }
    }
    const form: unknown = errorMap.onSubmit;

    return form === undefined && Object.keys(fields).length === 0
        ? undefined
        : { form, fields };
}

/**
 * The checks of TanStack Form, but leaving a field keeps the errors of the last
 * send. TanStack Form clears them there, though the value is as wrong as it was.
 */
// TanStack Form reads the checks from what this returns, though its type says it
// returns nothing.
const checksThatKeepErrors: ValidationLogicFn = (props) =>
    defaultValidationLogic({
        ...props,
        runValidation: ({ validators, form }) =>
            props.runValidation({
                form,
                validators:
                    props.event.type === "blur" && !props.event.async
                        ? [
                              ...validators,
                              { fn: errorOfLastSend, cause: "submit" },
                          ]
                        : validators,
            }),
    });

/**
 * Makes a form with its values, its checks and what sending it does, as `useForm`
 * of TanStack Form does. The form it returns holds `Form` and `FormSubmit`, and
 * each field `FormField`.
 *
 * An error that sending finds stays until the value changes or the form is sent
 * again. A `validationLogic` of your own takes the place of that rule.
 *
 * @example
 * const form = useAppForm({
 *     defaultValues: { email: "" },
 *     onSubmit: ({ value }) => save(value),
 * });
 * @see {@link Form} Shows a whole form.
 */
export const useAppForm: ReturnType<
    typeof createFormHook<FieldPartsType, FormPartsType>
>["useAppForm"] = (options) =>
    formHook.useAppForm({ validationLogic: checksThatKeepErrors, ...options });
