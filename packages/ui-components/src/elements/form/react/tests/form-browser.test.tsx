import { act, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { formDefinition } from "../../core/form-definition.js";
import { mount } from "../../../../tests/mount.js";
import { FileInput } from "../../../file-input/react/file-input.js";
import { Input } from "../../../input/react/input.js";
import { RadioGroup } from "../../../radio-group/react/radio-group.js";
import { SignaturePadModule } from "../../../../modules/signature-pad-module/react/signature-pad-module.js";
import { ToggleGroup } from "../../../toggle-group/react/toggle-group.js";
import { DualListboxModule } from "../../../../modules/dual-listbox-module/react/dual-listbox-module.js";
import { useAppForm } from "../form.js";
import { Form } from "../form.js";

/** A form with two fields: one with words as errors, one with an object. */
function SignUp({
    onSubmit,
    disabled,
}: {
    /** Runs with what is sent. */
    readonly onSubmit: (value: unknown) => Promise<void>;
    /** Whether it cannot be sent. */
    readonly disabled?: boolean;
}): ReactElement {
    const form = useAppForm({
        defaultValues: { name: "", email: "" },
        onSubmit: ({ value }) => onSubmit(value),
    });

    return (
        <form.AppForm>
            <form.Form label="Sign up" className="extra">
                {(["name", "email"] as const).map((name) => (
                    <form.AppField
                        key={name}
                        name={name}
                        validators={{
                            onSubmit: ({ value }) => {
                                if (value !== "") return undefined;

                                return name === "name"
                                    ? "Enter your name"
                                    : { message: "Enter your email" };
                            },
                        }}
                    >
                        {(field) => (
                            <field.FormField label={name}>
                                {(control) => (
                                    <Input
                                        {...control}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(event) => {
                                            field.handleChange(
                                                event.target.value,
                                            );
                                        }}
                                    />
                                )}
                            </field.FormField>
                        )}
                    </form.AppField>
                ))}
                <form.FormSubmit disabled={disabled === true}>
                    Save
                </form.FormSubmit>
            </form.Form>
        </form.AppForm>
    );
}

test("sending runs the checks, focuses the first wrong field and then sends the values", async () => {
    let finish = (): void => undefined;
    const onSubmit = vi.fn(
        () =>
            new Promise<void>((resolve) => {
                finish = resolve;
            }),
    );
    const { host } = mount(<SignUp onSubmit={onSubmit} />);
    const name = page.getByRole("textbox", { name: "name" });
    const email = page.getByRole("textbox", { name: "email" });
    const save = page.getByRole("button", { name: "Save" });
    const form = page.getByRole("form", { name: "Sign up" }).element();
    expect(form.classList.contains("extra")).toBe(true);

    await userEvent.click(save);

    await vi.waitFor(() => {
        expect(document.activeElement).toBe(name.element());
    });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(host.textContent).toContain("Enter your name");
    expect(host.textContent).toContain("Enter your email");
    expect(conformanceOf(formDefinition).run({ root: host })).toEqual([]);

    // Sending again while still wrong goes to the wrong field again.
    await userEvent.type(name, "Ada");
    await userEvent.click(save);
    await vi.waitFor(() => {
        expect(document.activeElement).toBe(email.element());
    });

    await userEvent.type(email, "ada@example.com{Enter}");

    await vi.waitFor(() => {
        expect(onSubmit).toHaveBeenCalledExactlyOnceWith({
            name: "Ada",
            email: "ada@example.com",
        });
    });
    await vi.waitFor(() => {
        expect(save.element().matches("[disabled], [aria-disabled=true]")).toBe(
            true,
        );
    });
    await act(async () => {
        finish();
        await Promise.resolve();
    });
    await vi.waitFor(() => {
        expect(save.element().matches("[disabled], [aria-disabled=true]")).toBe(
            false,
        );
    });
});

test.each([
    ["is still being checked", () => undefined, ["Enter a city"]],
    ["is wrong", () => "Taken", ["Taken", "Enter a city"]],
])(
    "the first send runs every check while a value %s",
    async (_, problem, messages) => {
        const check = vi.fn(async () => {
            await new Promise((resolve) => setTimeout(resolve, 50));
        });
        const onSubmit = vi.fn();
        /** A form with a field checked as it changes, and one when it is sent. */
        function Two(): ReactElement {
            const form = useAppForm({
                defaultValues: { name: "", city: "" },
                onSubmit,
            });

            return (
                <form.AppForm>
                    <form.Form>
                        {(["name", "city"] as const).map((name) => (
                            <form.AppField
                                key={name}
                                name={name}
                                validators={
                                    name === "name"
                                        ? {
                                              onChange: problem,
                                              onChangeAsync: check,
                                          }
                                        : {
                                              onSubmit: ({ value }) =>
                                                  value === ""
                                                      ? "Enter a city"
                                                      : undefined,
                                          }
                                }
                            >
                                {(field) => (
                                    <field.FormField label={name}>
                                        <Input
                                            value={field.state.value}
                                            onChange={(event) => {
                                                field.handleChange(
                                                    event.target.value,
                                                );
                                            }}
                                        />
                                    </field.FormField>
                                )}
                            </form.AppField>
                        ))}
                        <form.Subscribe
                            selector={(state) => state.submissionAttempts}
                        >
                            {(count) => <output>{count}</output>}
                        </form.Subscribe>
                        <form.FormSubmit>Save</form.FormSubmit>
                    </form.Form>
                </form.AppForm>
            );
        }
        const { host } = mount(<Two />);
        const shown = (): (string | null)[] =>
            [...host.querySelectorAll("[role=alert]")].map(
                ({ textContent }) => textContent,
            );

        await userEvent.type(
            page.getByRole("textbox", { name: "name" }),
            "a{Enter}",
        );
        await expect.poll(shown).toEqual(messages);
        expect(host.querySelector("output")?.textContent).toBe("1");
        expect(onSubmit).not.toHaveBeenCalled();
    },
);

test("the first send waits for a value that is still being checked, and then sends", async () => {
    const onSubmit = vi.fn();
    /** A form of one field, which is checked as it changes. */
    function One(): ReactElement {
        const form = useAppForm({ defaultValues: { name: "" }, onSubmit });

        return (
            <form.AppForm>
                <form.Form>
                    <form.AppField
                        name="name"
                        validators={{
                            onChangeAsync: async () => {
                                await new Promise((resolve) =>
                                    setTimeout(resolve, 50),
                                );
                            },
                        }}
                    >
                        {(field) => (
                            <field.FormField label="name">
                                <Input
                                    value={field.state.value}
                                    onChange={(event) => {
                                        field.handleChange(event.target.value);
                                    }}
                                />
                            </field.FormField>
                        )}
                    </form.AppField>
                    <form.FormSubmit>Save</form.FormSubmit>
                </form.Form>
            </form.AppForm>
        );
    }
    mount(<One />);

    await userEvent.type(page.getByRole("textbox"), "a{Enter}");
    await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
});

test("a disabled FormSubmit does not send the form", async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    mount(<SignUp onSubmit={onSubmit} disabled />);
    const save = page.getByRole("button", { name: "Save" }).element();

    expect(save.matches("[disabled], [aria-disabled=true]")).toBe(true);
    (save as HTMLElement).click();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(page.getByRole("alert").all()).toHaveLength(0);
});

test("a FormSubmit that its own press disables can keep the focus", () => {
    function Changes({ saved }: { readonly saved: boolean }): ReactElement {
        const form = useAppForm({ defaultValues: { name: "" } });

        return (
            <form.AppForm>
                <form.FormSubmit disabled={saved} focusableWhenDisabled>
                    Save
                </form.FormSubmit>
            </form.AppForm>
        );
    }
    const { redraw } = mount(<Changes saved={false} />);
    const save = page
        .getByRole("button", { name: "Save" })
        .element() as HTMLElement;
    save.focus();
    redraw(<Changes saved />);

    expect(save.getAttribute("aria-disabled")).toBe("true");
    expect(document.activeElement).toBe(save);
});

test("a plain Form takes native props, and runs your onSubmit first", () => {
    const onSubmit = vi.fn();
    mount(
        <Form aria-label="Own" data-kind="own" onSubmit={onSubmit}>
            <button type="submit">Send</button>
        </Form>,
    );
    const form = page.getByRole("form", { name: "Own" }).element();

    expect(form.getAttribute("data-kind")).toBe("own");
    (page.getByRole("button").element() as HTMLButtonElement).click();
    expect(onSubmit).toHaveBeenCalledOnce();
});

test("preventDefault in your onSubmit keeps a form from being sent", async () => {
    const onSubmit = vi.fn(() => Promise.resolve());
    function Kept(): ReactElement {
        const form = useAppForm({
            defaultValues: { name: "" },
            onSubmit: () => onSubmit(),
        });

        return (
            <form.AppForm>
                <form.Form
                    label="Kept"
                    onSubmit={(event) => {
                        event.preventDefault();
                    }}
                >
                    <form.AppField name="name">
                        {(field) => (
                            <field.FormField label="Name" className="extra">
                                {(control) => <Input {...control} />}
                            </field.FormField>
                        )}
                    </form.AppField>
                    <form.FormSubmit>Save</form.FormSubmit>
                </form.Form>
            </form.AppForm>
        );
    }
    const { host } = mount(<Kept />);

    expect(host.querySelector(".extra")).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "Save" }));
    expect(onSubmit).not.toHaveBeenCalled();
});

/** A form whose own checks name a field, beside a field with a check of its own. */
function TwoChecks(): ReactElement {
    const form = useAppForm({
        defaultValues: { city: "", street: "" },
        validators: {
            onSubmit: ({ value }) =>
                value.city === ""
                    ? { form: "Not sent", fields: { city: "Enter a city" } }
                    : undefined,
        },
    });

    return (
        <form.AppForm>
            <form.Form>
                {(["city", "street"] as const).map((name) => (
                    <form.AppField
                        key={name}
                        name={name}
                        validators={
                            name === "city"
                                ? {}
                                : {
                                      onSubmitAsync: ({ value }) =>
                                          Promise.resolve(
                                              value === ""
                                                  ? "Enter a street"
                                                  : undefined,
                                          ),
                                  }
                        }
                    >
                        {(field) => (
                            <field.FormField label={name}>
                                <Input
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(event) => {
                                        field.handleChange(event.target.value);
                                    }}
                                />
                            </field.FormField>
                        )}
                    </form.AppField>
                ))}
                <form.FormSubmit>Save</form.FormSubmit>
            </form.Form>
        </form.AppForm>
    );
}

test("leaving a field keeps the error of the last send, and a right value clears it", async () => {
    await mount(<TwoChecks />);
    const city = page.getByRole("textbox", { name: "city" });
    const street = page.getByRole("textbox", { name: "street" });
    const save = page.getByRole("button", { name: "Save" });

    // The check of the field comes first, and it waits.
    await save.click();
    await expect.element(page.getByText("Enter a street")).toBeVisible();
    await street.click();
    await city.click();
    await street.click();
    await expect.element(page.getByText("Enter a street")).toBeVisible();

    // Then the checks of the form, which name the other field.
    await street.fill("Main");
    await save.click();
    await expect.element(page.getByText("Enter a city")).toBeVisible();
    await city.click();
    await street.click();
    await city.click();
    await expect.element(page.getByText("Enter a city")).toBeVisible();

    await city.fill("Pune");
    await save.click();
    await expect
        .element(page.getByText("Enter a", { exact: false }))
        .not.toBeInTheDocument();
});

test("a wrong group of radio buttons gets the focus on its first one", async () => {
    function Plan(): ReactElement {
        const form = useAppForm({ defaultValues: { plan: "" } });

        return (
            <form.AppForm>
                <form.Form label="Plan">
                    <form.AppField
                        name="plan"
                        validators={{ onSubmit: () => "Choose one" }}
                    >
                        {(field) => (
                            <field.FormField label="Plan">
                                <RadioGroup
                                    label="Plan"
                                    options={["Free", "Pro"]}
                                />
                            </field.FormField>
                        )}
                    </form.AppField>
                    <form.FormSubmit>Save</form.FormSubmit>
                </form.Form>
            </form.AppForm>
        );
    }
    mount(<Plan />);
    await userEvent.click(page.getByRole("button", { name: "Save" }));

    await expect
        .element(page.getByRole("radio", { name: "Free" }))
        .toHaveFocus();
});

/** A form of one field with a hint. */
function Hinted(): ReactElement {
    const form = useAppForm({ defaultValues: { name: "" } });

    return (
        <form.AppForm>
            <form.AppField name="name">
                {(field) => (
                    <field.FormField label="Name" hint="As on your card.">
                        {(control) => <Input {...control} />}
                    </field.FormField>
                )}
            </form.AppField>
        </form.AppForm>
    );
}

test("a hint describes the control", async () => {
    mount(<Hinted />);

    await expect
        .element(page.getByRole("textbox", { name: "Name" }))
        .toHaveAccessibleDescription("As on your card.");
});

test.each([
    [
        "a signature",
        <SignaturePadModule key="" label="It" />,
        "[data-slot=signature-pad-area]",
    ],
    [
        "a group of toggles",
        <ToggleGroup key="" label="It" options={["A", "B"]} />,
        "button",
    ],
    [
        "two lists",
        <DualListboxModule key="" label="It" options={["A"]} />,
        "[role=listbox] [tabindex='0'], [role=listbox]",
    ],
])("%s that is wrong gets the focus", async (_, control, target) => {
    /** A form of one field. */
    function One(): ReactElement {
        const form = useAppForm({ defaultValues: { it: "" } });

        return (
            <form.AppForm>
                <form.Form label="One">
                    <form.AppField
                        name="it"
                        validators={{ onSubmit: () => "It is needed" }}
                    >
                        {(field) => (
                            <field.FormField label="It" hint={false}>
                                {control}
                            </field.FormField>
                        )}
                    </form.AppField>
                    <form.FormSubmit>Save</form.FormSubmit>
                </form.Form>
            </form.AppForm>
        );
    }
    const { host } = mount(<One />);
    expect(host.querySelector("[data-slot=field-hint]")).toBeNull();
    await userEvent.click(page.getByRole("button", { name: "Save" }));
    await expect.poll(() => document.activeElement?.matches(target)).toBe(true);
    expect(host.querySelector("[state]")).toBeNull();
    const field = host.querySelector("[data-slot=field]") as HTMLElement;
    expect(field.contains(document.activeElement)).toBe(true);
});

test("a field of the browser that is wrong gets the focus, and one that is not there none", async () => {
    /** A form of one field that is drawn by hand. */
    function One({ isMarked }: { readonly isMarked: boolean }): ReactElement {
        const form = useAppForm({ defaultValues: { it: "" } });

        return (
            <form.AppForm>
                <form.Form label="One">
                    <form.AppField
                        name="it"
                        validators={{ onSubmit: () => "It is needed" }}
                    >
                        {(field) => (
                            <input
                                aria-label="It"
                                aria-invalid={
                                    isMarked && !field.state.meta.isValid
                                }
                            />
                        )}
                    </form.AppField>
                    <form.FormSubmit>Save</form.FormSubmit>
                </form.Form>
            </form.AppForm>
        );
    }
    const { host, redraw } = mount(<One key="a" isMarked={false} />);
    const save = page.getByRole("button", { name: "Save" });
    await userEvent.click(save);
    await expect.element(save).toHaveFocus();

    redraw(<One key="b" isMarked />);
    await userEvent.click(save);
    await expect
        .poll(() => document.activeElement)
        .toBe(host.querySelector("input"));
});

test.each([
    { props: {}, field: "file", sent: "multipart/form-data" },
    {
        props: {},
        field: "text",
        sent: "application/x-www-form-urlencoded",
    },
    {
        props: { method: "get" as const },
        field: "file",
        sent: "application/x-www-form-urlencoded",
    },
    {
        props: { encType: "text/plain" },
        field: "file",
        sent: "text/plain",
    },
])(
    "a plain Form with $props and a $field field is sent as $sent",
    ({ props, field, sent }) => {
        const { host } = mount(
            <Form action="/x" {...props}>
                {field === "file" ? (
                    <FileInput name="report">Report</FileInput>
                ) : (
                    <Input label="Report" name="report" />
                )}
            </Form>,
        );
        const form = host.querySelector("form") as HTMLFormElement;
        let seen = "";
        document.addEventListener(
            "submit",
            (event) => {
                // Read as the browser would, and the page of the test stays.
                seen = form.enctype;
                event.preventDefault();
            },
            { once: true },
        );
        form.requestSubmit();

        expect(seen).toBe(sent);
    },
);
