import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    TimePicker,
    TimePickerInput,
} from "../../../../elements/time-picker/react/time-picker.js";
import { NumberInput } from "../../../number-input/react/number-input.js";
import { SelectModule } from "../../../select-module/react/select-module.js";
import {
    Questionnaire,
    QuestionnaireDescription,
    QuestionnaireInput,
    QuestionnaireItem,
    QuestionnaireNavigation,
    QuestionnaireNext,
    QuestionnaireOption,
    QuestionnaireOptions,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireSkip,
    QuestionnaireTitle,
    type QuestionnaireAnswersType,
    type QuestionnairePropsType,
} from "../questionnaire.js";
import {
    QuestionnaireItemModule,
    QuestionnaireModule,
} from "../questionnaire-module.js";

/** Three questions: one answer, many, and words. */
function Survey(props: QuestionnairePropsType): ReactElement {
    return (
        <Questionnaire {...props}>
            <QuestionnaireProgress />
            <QuestionnaireItem name="plan" required>
                <QuestionnaireTitle>Which plan?</QuestionnaireTitle>
                <QuestionnaireDescription>Pick one.</QuestionnaireDescription>
                <QuestionnaireOptions>
                    <QuestionnaireOption value="free" description="No cost">
                        Free
                    </QuestionnaireOption>
                    <QuestionnaireOption value="pro">Pro</QuestionnaireOption>
                    <QuestionnaireInput />
                </QuestionnaireOptions>
            </QuestionnaireItem>
            <QuestionnaireItem name="tools" multiple>
                <QuestionnaireTitle>Which tools?</QuestionnaireTitle>
                <QuestionnaireOptions>
                    <QuestionnaireOption value="chat">Chat</QuestionnaireOption>
                    <QuestionnaireOption value="code">Code</QuestionnaireOption>
                    <QuestionnaireInput />
                </QuestionnaireOptions>
            </QuestionnaireItem>
            <QuestionnaireItem name="notes">
                <QuestionnaireTitle>Anything else?</QuestionnaireTitle>
                <QuestionnaireInput multiline />
            </QuestionnaireItem>
            <QuestionnaireNavigation>
                <QuestionnairePrevious />
                <QuestionnaireSkip />
                <QuestionnaireNext />
            </QuestionnaireNavigation>
        </Questionnaire>
    );
}

const next = page.getByRole("button", { name: "Next" });
const previous = page.getByRole("button", { name: "Previous" });
const skip = page.getByRole("button", { name: "Skip" });
const submit = page.getByRole("button", { name: "Submit" });
/** The title of the question that shows. */
const title = (): string =>
    document.querySelector("fieldset:not([hidden]) legend")?.firstChild
        ?.textContent ?? "";
/** The words of the control that has focus. */
const focused = (): string =>
    (document.activeElement as HTMLInputElement).value;
/** The position a screen reader hears. */
const heard = (): string =>
    document.querySelector("[role=status]")?.textContent ?? "";
const radio = (name: string) => page.getByRole("radio", { name });
const checkbox = (name: string) => page.getByRole("checkbox", { name });
const other = page.getByRole("textbox", { name: "Other" });

test("keys choose, Enter goes on and the answers come at the end", async () => {
    const onComplete = vi.fn();
    const onStepChange = vi.fn();
    mount(<Survey onComplete={onComplete} onStepChange={onStepChange} />);
    expect(title()).toBe("Which plan?");
    expect(heard()).toBe("");
    expect(document.body.textContent).toContain("1 of 3");
    await expect.element(radio("Free")).toHaveAccessibleDescription("No cost");
    await expect
        .element(page.getByRole("group", { name: "Which plan?" }))
        .toHaveAccessibleDescription("Pick one. This question needs an answer.");
    await expect.element(previous).toHaveAttribute("aria-disabled", "true");

    radio("Free").element().focus();
    await userEvent.keyboard("2");
    await expect.element(radio("Pro")).toBeChecked();
    // A key with no option does nothing.
    await userEvent.keyboard("9");
    await userEvent.keyboard("{Enter}");
    expect(title()).toBe("Which tools?");
    expect(focused()).toBe("chat");
    expect(heard()).toBe("Question 2 of 3");
    expect(onStepChange).toHaveBeenLastCalledWith("tools");

    await userEvent.keyboard("12");
    await expect.element(checkbox("Chat")).toBeChecked();
    await userEvent.keyboard("1");
    await expect.element(checkbox("Chat")).not.toBeChecked();
    // On a checkbox too, Enter goes on and does not turn it on.
    await userEvent.keyboard("{Enter}");
    expect(title()).toBe("Anything else?");

    const notes = page.getByRole("textbox", { name: "Anything else?" });
    await userEvent.type(notes, "Line 1{Enter}2");
    expect(title()).toBe("Anything else?");
    await userEvent.keyboard("{Control>}{Enter}{/Control}");
    expect(onComplete).toHaveBeenLastCalledWith({
        plan: ["pro"],
        tools: ["code"],
        notes: ["Line 1\n2"],
    });
    const data = new FormData(
        document.querySelector("form") as HTMLFormElement,
    );
    expect([...data.entries()]).toEqual([
        ["plan", "pro"],
        ["tools", "code"],
        ["notes", "Line 1\n2"],
    ]);
});

test("the other answer replaces one choice, and joins many", async () => {
    const onAnswersChange = vi.fn();
    mount(<Survey onAnswersChange={onAnswersChange} />);
    await userEvent.click(radio("Free"));
    await userEvent.type(other, "Team 1");
    await expect.element(radio("Free")).not.toBeChecked();
    expect(onAnswersChange).toHaveBeenLastCalledWith({ plan: ["Team 1"] });
    await userEvent.click(radio("Pro"));
    await expect.element(other).toHaveValue("");
    await userEvent.type(other, "a");
    await userEvent.clear(other);
    expect(onAnswersChange).toHaveBeenLastCalledWith({ plan: [] });
    await userEvent.type(other, "Team{Enter}");

    expect(title()).toBe("Which tools?");
    await userEvent.click(checkbox("Chat"));
    await userEvent.type(other, "chats");
    await userEvent.click(checkbox("Code"));
    await userEvent.type(other, "!");
    await expect.element(checkbox("Chat")).toBeChecked();
    expect(onAnswersChange).toHaveBeenLastCalledWith({
        plan: ["Team"],
        tools: ["chat", "code", "chats!"],
    });
    await userEvent.click(checkbox("Code"));
    await expect.element(other).toHaveValue("chats!");
});

test("a missing or wrong answer is shown with focus on the first option", async () => {
    const onComplete = vi.fn();
    mount(
        <Questionnaire onComplete={onComplete}>
            <QuestionnaireItem
                name="size"
                required
                validate={([size]) =>
                    size === "l" ? "No large ones left." : undefined
                }
            >
                <QuestionnaireTitle>Size?</QuestionnaireTitle>
                <QuestionnaireOption value="s">S</QuestionnaireOption>
                <QuestionnaireOption value="l">L</QuestionnaireOption>
            </QuestionnaireItem>
            <QuestionnaireItem
                name="name"
                required
                requiredMessage="Type a name."
            >
                <QuestionnaireTitle>Name?</QuestionnaireTitle>
                <QuestionnaireInput />
            </QuestionnaireItem>
            <QuestionnairePrevious />
            <QuestionnaireSkip />
            <QuestionnaireNext />
        </Questionnaire>,
    );
    const alert = page.getByRole("alert");
    expect(skip.query()).toBeNull();
    await userEvent.click(next);
    await expect
        .element(alert)
        .toHaveTextContent("This question needs an answer.");
    expect(focused()).toBe("s");
    await expect
        .element(page.getByRole("group", { name: "Size?" }))
        .toHaveAccessibleDescription("This question needs an answer.");
    await userEvent.click(radio("L"));
    expect(alert.query()).toBeNull();
    await userEvent.click(next);
    await expect.element(alert).toHaveTextContent("No large ones left.");

    await userEvent.click(radio("S"));
    await userEvent.click(next);
    const name = page.getByRole("textbox", { name: "Name?" });
    await userEvent.type(name, "  {Enter}");
    await expect.element(alert).toHaveTextContent("Type a name.");
    await expect.element(name).toHaveAttribute("aria-invalid", "true");

    // Back to a question that is then made wrong: the end checks it again.
    await userEvent.click(previous);
    expect(focused()).toBe("s");
    await userEvent.click(radio("L"));
    await userEvent.click(next);
    await expect.element(alert).toHaveTextContent("No large ones left.");
    expect(onComplete).not.toHaveBeenCalled();
});

test("a required question has a star, and a screen reader hears it once", async () => {
    /** One question of each kind. */
    const survey = (required: boolean, message?: string): ReactElement => (
        <QuestionnaireModule>
            <QuestionnaireItemModule
                name="plan"
                title="Which plan?"
                required={required}
                requiredMessage={message}
            />
        </QuestionnaireModule>
    );
    const { host, redraw } = mount(survey(true));
    const star = (): Element | null =>
        host.querySelector("legend [data-slot=field-required]");
    // The name is the title alone, so neither it nor the field reads the star.
    const group = page.getByRole("group", { name: "Which plan?", exact: true });
    const field = page.getByRole("textbox", {
        name: "Which plan?",
        exact: true,
    });
    expect(star()?.textContent).toBe(" *");
    expect(star()?.getAttribute("aria-hidden")).toBe("true");
    await expect
        .element(group)
        .toHaveAccessibleDescription("This question needs an answer.");
    await expect.element(field).toHaveAccessibleDescription("");
    await expect
        .element(page.getByText("This question needs an answer."))
        .not.toBeVisible();

    redraw(survey(true, "Réponse requise."));
    await expect.element(group).toHaveAccessibleDescription("Réponse requise.");

    // The error has the same words, so they are not read twice.
    await userEvent.click(submit);
    await expect.element(page.getByRole("alert")).toBeVisible();
    await expect.element(group).toHaveAccessibleDescription("Réponse requise.");

    redraw(survey(false));
    expect(star()).toBeNull();
    await userEvent.type(field, "x");
    await expect.element(group).toHaveAccessibleDescription("");
});

test("the end goes back to the first question that is wrong", async () => {
    const onComplete = vi.fn();
    mount(<Survey defaultStep="notes" onComplete={onComplete} />);
    await userEvent.click(submit);
    expect(title()).toBe("Which plan?");
    expect(focused()).toBe("free");
    await expect.element(page.getByRole("alert")).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
});

test("a skip takes the answer away and goes on, to the end", async () => {
    const onComplete = vi.fn();
    mount(
        <Survey
            defaultStep="tools"
            defaultAnswers={{ plan: ["pro"], tools: ["chat"], notes: ["x"] }}
            onComplete={onComplete}
        />,
    );
    await expect.element(checkbox("Chat")).toBeChecked();
    await userEvent.click(skip);
    expect(title()).toBe("Anything else?");
    await userEvent.click(skip);
    expect(onComplete).toHaveBeenLastCalledWith({ plan: ["pro"] });
});

test("a single choice goes on by itself only when asked, and not for arrows", async () => {
    const { redraw } = mount(<Survey />);
    await userEvent.click(radio("Pro"));
    expect(title()).toBe("Which plan?");

    redraw(<Survey key="auto" autoAdvance />);
    await userEvent.click(radio("Free"));
    expect(title()).toBe("Which tools?");
    await userEvent.click(previous);
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(radio("Pro")).toBeChecked();
    expect(title()).toBe("Which plan?");
    await userEvent.keyboard("1");
    expect(title()).toBe("Which tools?");
    // A question of many stays.
    await userEvent.click(checkbox("Chat"));
    expect(title()).toBe("Which tools?");
});

test("the parent may hold the step, and a question that is not drawn is left out", async () => {
    const onComplete = vi.fn();
    function Held(): ReactElement {
        const [step, setStep] = useState("pet");
        const [answers, setAnswers] = useState<QuestionnaireAnswersType>({
            extra: ["kept"],
        });
        const dog = answers["pet"]?.[0] === "dog";

        return (
            <>
                <button type="button" onClick={() => setStep("end")}>
                    Jump
                </button>
                <Questionnaire
                    step={step}
                    onStepChange={setStep}
                    answers={answers}
                    onAnswersChange={setAnswers}
                    onComplete={onComplete}
                    announcement={(at, of) => `${String(at)}/${String(of)}`}
                >
                    <QuestionnaireProgress variant="bar" />
                    <QuestionnaireItem name="pet">
                        <QuestionnaireTitle>Pet?</QuestionnaireTitle>
                        <QuestionnaireOption value="dog">
                            Dog
                        </QuestionnaireOption>
                        <QuestionnaireOption value="cat">
                            Cat
                        </QuestionnaireOption>
                    </QuestionnaireItem>
                    {dog && (
                        <QuestionnaireItem name="walk">
                            <QuestionnaireTitle>Walks?</QuestionnaireTitle>
                            <QuestionnaireInput />
                        </QuestionnaireItem>
                    )}
                    <QuestionnaireItem name="end">
                        <QuestionnaireTitle>End</QuestionnaireTitle>
                        <QuestionnaireInput aria-label="Last words" />
                    </QuestionnaireItem>
                    <QuestionnaireNext />
                </Questionnaire>
            </>
        );
    }
    mount(<Held />);
    const bar = page.getByRole("progressbar");
    await expect.element(bar).toHaveAttribute("aria-valuemax", "2");
    await userEvent.click(radio("Dog"));
    await expect.element(bar).toHaveAttribute("aria-valuemax", "3");
    await expect.element(bar).toHaveAttribute("aria-valuetext", "1 of 3");
    await userEvent.click(radio("Cat"));
    await expect.element(bar).toHaveAttribute("aria-valuemax", "2");

    // A move of the parent takes no focus.
    const jump = page.getByRole("button", { name: "Jump" });
    await userEvent.click(jump);
    expect(title()).toBe("End");
    expect(document.activeElement).toBe(jump.element());
    await userEvent.click(submit);
    expect(onComplete).toHaveBeenLastCalledWith({ pet: ["cat"] });
});

test("an action gets the form after onComplete, and handlers of the app come first", async () => {
    const action = vi.fn();
    const onComplete = vi.fn();
    const ref = { current: null as HTMLFieldSetElement | null };
    let stop = true;
    mount(
        <Questionnaire
            action={action}
            onComplete={onComplete}
            onSubmit={(event) => {
                if (stop) event.preventDefault();
            }}
        >
            <QuestionnaireItem
                ref={ref}
                name="a"
                onKeyDown={(event) => {
                    if (event.key === "1") event.preventDefault();
                }}
            >
                <QuestionnaireTitle>A?</QuestionnaireTitle>
                <QuestionnaireOption value="y">Yes</QuestionnaireOption>
            </QuestionnaireItem>
            <QuestionnaireNext />
        </Questionnaire>,
    );
    expect(ref.current?.tagName).toBe("FIELDSET");
    radio("Yes").element().focus();
    await userEvent.keyboard("1");
    await expect.element(radio("Yes")).not.toBeChecked();
    await userEvent.click(submit);
    expect(onComplete).not.toHaveBeenCalled();

    stop = false;
    await act(() => userEvent.click(submit));
    expect(onComplete).toHaveBeenCalledWith({});
    expect(action).toHaveBeenCalledOnce();
});

test("a disabled one takes nothing", async () => {
    mount(<Survey disabled />);
    await expect.element(radio("Free")).toBeDisabled();
    await expect.element(next).toHaveAttribute("aria-disabled", "true");
});

test("a Part outside its place says so", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => mount(<QuestionnaireNext />)).toThrow("QuestionnaireNext must be inside a Questionnaire.");
    expect(() => mount(<QuestionnaireTitle />)).toThrow("QuestionnaireTitle must be inside a QuestionnaireItem.");
    error.mockRestore();
});

test("a question with another control has focus on its button", async () => {
    mount(
        <Questionnaire>
            <QuestionnaireItem name="first">
                <QuestionnaireTitle>First</QuestionnaireTitle>
                <QuestionnaireInput />
            </QuestionnaireItem>
            <QuestionnaireItem name="second">
                <QuestionnaireTitle>Second</QuestionnaireTitle>
                <button type="button">Pick a day</button>
            </QuestionnaireItem>
            <QuestionnaireNext />
        </Questionnaire>,
    );
    await userEvent.click(page.getByRole("button", { name: "Next" }));
    await expect
        .element(page.getByRole("button", { name: "Pick a day" }))
        .toHaveFocus();
});

test("skipping the last question sends the form without its answer", async () => {
    let sent: FormData | undefined;
    const onComplete = vi.fn();
    mount(
        <div
            onSubmit={(event) => {
                if (!event.defaultPrevented) {
                    sent = new FormData(event.target as HTMLFormElement);
                }
                event.preventDefault();
            }}
        >
            <QuestionnaireModule
                action="/save"
                defaultAnswers={{ notes: ["Old"] }}
                onComplete={onComplete}
            >
                <QuestionnaireItemModule
                    name="kind"
                    title="Kind"
                    options={["App"]}
                    other
                    otherLabel="Autre"
                />
                <QuestionnaireItemModule name="notes" title="Notes" />
            </QuestionnaireModule>
        </div>,
    );
    await userEvent.fill(page.getByRole("textbox", { name: "Autre" }), "Site");
    await userEvent.click(next);
    await userEvent.click(skip);

    expect(onComplete).toHaveBeenCalledExactlyOnceWith({ kind: ["Site"] });
    expect([...(sent as FormData)]).toEqual([["kind", "Site"]]);
});

test("a reset of the form leaves the answers and the step of the parent", () => {
    const onAnswersChange = vi.fn();
    const onStepChange = vi.fn();
    const { host } = mount(
        <Survey
            answers={{ plan: ["pro"] }}
            step="tools"
            onAnswersChange={onAnswersChange}
            onStepChange={onStepChange}
        />,
    );

    act(() => {
        (host.querySelector("form") as HTMLFormElement).reset();
    });

    expect(title()).toBe("Which tools?");
    expect(onAnswersChange).not.toHaveBeenCalled();
    expect(onStepChange).not.toHaveBeenCalled();
});

test("an other answer with the words of an option is given and sent once", async () => {
    const onAnswersChange = vi.fn();
    mount(<Survey defaultStep="tools" onAnswersChange={onAnswersChange} />);
    const sent = (): FormDataEntryValue[] =>
        new FormData(document.querySelector("form") as HTMLFormElement).getAll("tools");

    // With the option chosen before, which the field leaves as it is.
    await userEvent.click(checkbox("Chat"));
    await userEvent.type(other, "chat");
    await expect.element(other).toHaveValue("chat");
    expect(onAnswersChange).toHaveBeenLastCalledWith({ tools: ["chat"] });
    expect(sent()).toEqual(["chat"]);
    await userEvent.type(other, "s");
    expect(onAnswersChange).toHaveBeenLastCalledWith({
        tools: ["chat", "chats"],
    });

    // With the option not chosen, more words are another answer.
    await userEvent.clear(other);
    await userEvent.click(checkbox("Chat"));
    await userEvent.type(other, "code");
    expect(sent()).toEqual(["code"]);
    await userEvent.type(other, "x");
    expect(onAnswersChange).toHaveBeenLastCalledWith({ tools: ["codex"] });
    expect(sent()).toEqual(["codex"]);
});

test("an other answer with the words of an option that is off is sent by the field", async () => {
    mount(
        <Questionnaire>
            <QuestionnaireItem name="tool">
                <QuestionnaireTitle>Which tool?</QuestionnaireTitle>
                <QuestionnaireOption value="chat" disabled>
                    Chat
                </QuestionnaireOption>
                <QuestionnaireInput />
            </QuestionnaireItem>
        </Questionnaire>,
    );
    await userEvent.type(page.getByRole("textbox"), "chat");

    expect(
        new FormData(document.querySelector("form") as HTMLFormElement).getAll("tool"),
    ).toEqual(["chat"]);
});

test("a ref function of a question runs once, and not for each render", () => {
    const ref = vi.fn();
    const question = (title: string): ReactElement => (
        <Questionnaire>
            <QuestionnaireItem ref={ref} name="a">
                <QuestionnaireTitle>{title}</QuestionnaireTitle>
            </QuestionnaireItem>
        </Questionnaire>
    );
    const { redraw } = mount(question("One"));
    redraw(question("Two"));

    expect(ref).toHaveBeenCalledExactlyOnceWith(
        document.querySelector("fieldset"),
    );
});

test("every word of a QuestionnaireModule can be given", async () => {
    mount(
        <QuestionnaireModule
            labels={{
                previous: "Retour",
                skip: "Passer",
                next: "Suivant",
                progress: (position, total) =>
                    `${String(position)} sur ${String(total)}`,
            }}
        >
            <QuestionnaireItemModule name="a" title="A" options={["1"]} other />
            <QuestionnaireItemModule
                name="b"
                title="B"
                description="Any words."
            />
        </QuestionnaireModule>,
    );

    for (const name of ["Retour", "Passer", "Suivant"]) {
        await expect
            .element(page.getByRole("button", { name }))
            .toBeInTheDocument();
    }
    await expect.element(page.getByText("1 sur 2")).toBeInTheDocument();
    // Without a name of its own, the field for another answer is named Other.
    await expect.element(other).toHaveAttribute("placeholder", "Other…");
    await userEvent.click(page.getByRole("button", { name: "Suivant" }));
    await expect
        .element(page.getByRole("group", { name: "B" }))
        .toHaveAccessibleDescription("Any words.");
});

test("Enter goes on with the number that is still being typed", async () => {
    const onComplete = vi.fn();
    /** One question whose answer is a number. */
    function Seats(): ReactElement {
        const [answers, setAnswers] = useState<QuestionnaireAnswersType>({});

        return (
            <Questionnaire
                answers={answers}
                onAnswersChange={setAnswers}
                onComplete={onComplete}
            >
                <QuestionnaireItem name="seats" required>
                    <QuestionnaireTitle>How many seats?</QuestionnaireTitle>
                    <NumberInput
                        label="Seats"
                        value={Number(answers["seats"]?.[0] ?? 0)}
                        onValueChange={(seats) => {
                            setAnswers({ seats: [String(seats)] });
                        }}
                    />
                </QuestionnaireItem>
            </Questionnaire>
        );
    }
    mount(<Seats />);

    await userEvent.fill(page.getByLabelText("Seats"), "5");
    await userEvent.keyboard("{Enter}");

    expect(onComplete).toHaveBeenCalledExactlyOnceWith({ seats: ["5"] });
});

test("Enter goes on with the part of a time that is still being typed", async () => {
    const onComplete = vi.fn();
    /** One question whose answer is a time. */
    function Start(): ReactElement {
        const [answers, setAnswers] = useState<QuestionnaireAnswersType>({
            start: ["09:30"],
        });

        return (
            <Questionnaire answers={answers} onComplete={onComplete}>
                <QuestionnaireItem name="start">
                    <QuestionnaireTitle>When?</QuestionnaireTitle>
                    <TimePicker
                        label="Start"
                        value={answers["start"]?.[0]}
                        onValueChange={(start) => {
                            setAnswers({ start: [start] });
                        }}
                    >
                        <TimePickerInput />
                    </TimePicker>
                </QuestionnaireItem>
            </Questionnaire>
        );
    }
    mount(<Start />);

    await userEvent.click(page.getByRole("spinbutton", { name: "Minute" }));
    await userEvent.keyboard("5{Enter}");

    expect(onComplete).toHaveBeenCalledExactlyOnceWith({ start: ["09:05"] });
});

test.each([false, true])(
    "a disabled button in an option does not make it look disabled, but its own state does (multiple: %s)",
    async (multiple) => {
        const { host } = mount(
            <Questionnaire>
                <QuestionnaireItem name="theme" multiple={multiple}>
                    <QuestionnaireOption
                        value="light"
                        description={
                            <button type="button" disabled>
                                Save
                            </button>
                        }
                    >
                        Light
                    </QuestionnaireOption>
                    <QuestionnaireOption value="dark" disabled>
                        Dark
                    </QuestionnaireOption>
                </QuestionnaireItem>
            </Questionnaire>,
        );
        await stylePage();
        const [light, dark] = [
            ...host.querySelectorAll("[data-slot=questionnaire-option]"),
        ].map((one) => getComputedStyle(one));

        expect(light?.opacity).toBe("1");
        expect(light?.cursor).toBe("pointer");
        expect(dark?.opacity).toBe("0.5");
        expect(dark?.cursor).toBe("not-allowed");
    },
);

/** Three questions, and one more after the second while its answer is yes. */
function Release(props: QuestionnairePropsType): ReactElement {
    const [answers, setAnswers] = useState<QuestionnaireAnswersType>(
        props.defaultAnswers ?? {},
    );

    return (
        <Questionnaire
            {...props}
            answers={answers}
            onAnswersChange={setAnswers}
        >
            <QuestionnaireItemModule name="name" title="Name?" />
            <QuestionnaireItemModule
                name="deploy"
                title="Deploy?"
                options={["yes", "no"]}
            />
            {answers["deploy"]?.[0] === "yes" && (
                <QuestionnaireItemModule
                    name="target"
                    title="Where to?"
                    options={["preview"]}
                />
            )}
            {props.children}
            <QuestionnaireSkip />
        </Questionnaire>
    );
}

test("a choice that goes on by itself goes to the question it adds, and past the one it takes away", async () => {
    mount(
        <Release autoAdvance defaultStep="deploy">
            <QuestionnaireItemModule name="notes" title="Notes?" />
            <QuestionnairePrevious />
        </Release>,
    );
    await userEvent.click(radio("yes"));
    expect(title()).toBe("Where to?");
    expect(focused()).toBe("preview");

    await userEvent.click(previous);
    await userEvent.click(radio("no"));
    expect(title()).toBe("Notes?");
});

test("a choice on the last question goes on by itself only to one it adds", async () => {
    const onComplete = vi.fn();
    mount(<Release autoAdvance defaultStep="deploy" onComplete={onComplete} />);
    await userEvent.click(radio("no"));
    expect(title()).toBe("Deploy?");
    await userEvent.click(radio("yes"));
    expect(title()).toBe("Where to?");
    expect(onComplete).not.toHaveBeenCalled();
});

test("a skip goes past the question it takes away, or sends the form when none is left", async () => {
    const onComplete = vi.fn();
    const start = {
        defaultStep: "deploy",
        defaultAnswers: { deploy: ["yes"] },
        onComplete,
    };
    const { redraw } = mount(
        <Release {...start}>
            <QuestionnaireItemModule name="notes" title="Notes?" />
        </Release>,
    );
    await userEvent.click(skip);
    expect(title()).toBe("Notes?");
    expect(onComplete).not.toHaveBeenCalled();

    redraw(<Release key="last" {...start} />);
    await userEvent.click(skip);
    expect(onComplete).toHaveBeenCalledExactlyOnceWith({});
});

/** Questions with these names, each with the options 1 and 2. */
const choices = (...names: string[]): ReactElement[] =>
    names.map((name) => (
        <QuestionnaireItemModule
            key={name}
            name={name}
            title={name}
            options={["1", "2"]}
        />
    ));

/** Presses a key on what has focus, and holds it until it repeats twice. */
function hold(key: string): void {
    for (const repeat of [false, true, true]) {
        act(() => {
            document.activeElement?.dispatchEvent(
                new KeyboardEvent("keydown", {
                    key,
                    repeat,
                    bubbles: true,
                    cancelable: true,
                }),
            );
        });
    }
}

test("focus goes to the button of a Select that has a value for the form", async () => {
    mount(
        <Questionnaire>
            <QuestionnaireItemModule name="first" title="First" />
            <QuestionnaireItem name="branch">
                <QuestionnaireTitle>Branch?</QuestionnaireTitle>
                <SelectModule
                    name="branch"
                    aria-label="Branch"
                    options={["main", "develop"]}
                    defaultValue="main"
                />
            </QuestionnaireItem>
            <QuestionnaireNext />
        </Questionnaire>,
    );
    await userEvent.click(next);

    expect(title()).toBe("Branch?");
    expect(document.activeElement?.getAttribute("data-slot")).toBe("select-trigger");
});

test("questions that the app moves or adds are asked in the order of the page", async () => {
    const { redraw } = mount(
        <QuestionnaireModule>{choices("a", "b", "c")}</QuestionnaireModule>,
    );
    redraw(
        <QuestionnaireModule>
            {choices("a", "c", "new", "b")}
        </QuestionnaireModule>,
    );
    const asked = [title()];
    for (let left = 3; left > 0; left -= 1) {
        await userEvent.click(next);
        asked.push(title());
    }

    expect(asked).toEqual(["a", "c", "new", "b"]);
    await expect.element(submit).toBeInTheDocument();
});

test.each([false, true])(
    "Enter that is held down goes on once (multiple: %s)",
    (multiple) => {
        const onComplete = vi.fn();
        mount(
            <QuestionnaireModule onComplete={onComplete}>
                {["a", "b", "c"].map((name) => (
                    <QuestionnaireItemModule
                        key={name}
                        name={name}
                        title={name}
                        options={["1"]}
                        multiple={multiple}
                    />
                ))}
            </QuestionnaireModule>,
        );
        document.querySelector("input")?.focus();
        hold("Enter");

        expect(title()).toBe("b");
        expect(onComplete).not.toHaveBeenCalled();
    },
);

test("a number key that is held down answers one question", () => {
    const onAnswersChange = vi.fn();
    mount(
        <QuestionnaireModule autoAdvance onAnswersChange={onAnswersChange}>
            {choices("a", "b", "c")}
        </QuestionnaireModule>,
    );
    document.querySelector("input")?.focus();
    hold("1");

    expect(title()).toBe("b");
    expect(onAnswersChange).toHaveBeenCalledExactlyOnceWith({ a: ["1"] });
});

test("a number key that is held down types nothing in the question after", async () => {
    const onKeyDownCapture = vi.fn();
    mount(
        <QuestionnaireModule autoAdvance onKeyDownCapture={onKeyDownCapture}>
            {choices("a")}
            <QuestionnaireItemModule name="words" title="Words" />
        </QuestionnaireModule>,
    );
    document.querySelector("input")?.focus();
    await userEvent.keyboard("{1>4/}");
    expect(title()).toBe("Words");
    expect(focused()).toBe("");
    expect(onKeyDownCapture).toHaveBeenCalledTimes(4);

    // Held again, now in the field, it types as anywhere.
    await userEvent.keyboard("{1>4/}");
    expect(focused()).toBe("1111");
});

test("a number key that is held down opens no Select after it", async () => {
    mount(
        <QuestionnaireModule autoAdvance>
            {choices("a")}
            <QuestionnaireItem name="days">
                <QuestionnaireTitle>Days?</QuestionnaireTitle>
                <SelectModule label="Days" options={["1 day", "2 days"]} />
            </QuestionnaireItem>
        </QuestionnaireModule>,
    );
    document.querySelector("input")?.focus();
    await userEvent.keyboard("{1>4/}");

    expect(title()).toBe("Days?");
    expect(document.activeElement?.getAttribute("aria-expanded")).toBe("false");
});

test("an answer that was made empty is left out at the end", async () => {
    const onComplete = vi.fn();
    mount(
        <QuestionnaireModule
            // What a DatePicker of the app gives when it is cleared.
            defaultAnswers={{ day: [""], notes: ["x"] }}
            defaultStep="notes"
            onComplete={onComplete}
        >
            <QuestionnaireItemModule name="day" title="Day" />
            <QuestionnaireItemModule name="notes" title="Notes" />
        </QuestionnaireModule>,
    );
    await userEvent.click(submit);

    expect(onComplete).toHaveBeenCalledExactlyOnceWith({ notes: ["x"] });
});

test("a reset of the form brings back the first answers and the first question", async () => {
    const { host } = mount(
        <Survey defaultAnswers={{ plan: ["pro"], notes: ["x"] }} />,
    );
    const form = host.querySelector("form") as HTMLFormElement;
    await userEvent.type(other, "Team");
    await userEvent.click(next);
    expect(title()).toBe("Which tools?");
    act(() => {
        form.reset();
    });

    await vi.waitFor(() => {
        expect(title()).toBe("Which plan?");
    });
    await expect.element(radio("Pro")).toBeChecked();
    await expect.element(other).toHaveValue("");
    expect([...new FormData(form)]).toEqual([
        ["plan", "pro"],
        ["notes", "x"],
    ]);
});

/** A question, a closing text with no control, and a last question. */
const withText = (onComplete?: () => void): ReactElement => (
    <QuestionnaireModule onComplete={onComplete}>
        {choices("first")}
        <QuestionnaireItem name="text">
            <QuestionnaireTitle>Almost done</QuestionnaireTitle>
        </QuestionnaireItem>
        {choices("last")}
    </QuestionnaireModule>
);

test("a question with no control has focus on the Next button, so Enter goes on", async () => {
    mount(withText());
    document.querySelector("input")?.focus();
    await userEvent.keyboard("{Enter}");
    expect(title()).toBe("Almost done");
    await expect.element(next).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    expect(title()).toBe("last");
});

test("Enter that is held down presses no button of the questions after", async () => {
    const onComplete = vi.fn();
    const onKeyDown = vi.fn();
    const { host } = mount(withText(onComplete));
    host.querySelector("form")?.addEventListener("keydown", onKeyDown);
    document.querySelector("input")?.focus();
    // The browser presses a button again for each repeat.
    await userEvent.keyboard("{Enter>4/}");

    expect(title()).toBe("Almost done");
    expect(onComplete).not.toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalledTimes(4);
});

test("Enter held on the Next button does not open the Select after it", async () => {
    mount(
        <QuestionnaireModule>
            {choices("first")}
            <QuestionnaireItem name="branch">
                <QuestionnaireTitle>Branch?</QuestionnaireTitle>
                <SelectModule label="Branch" options={["main", "next"]} />
            </QuestionnaireItem>
        </QuestionnaireModule>,
    );
    (next.element() as HTMLElement).focus();
    await userEvent.keyboard("{Enter>4/}");

    expect(title()).toBe("Branch?");
    expect(document.activeElement?.getAttribute("aria-expanded")).toBe("false");
});

test("an error goes away when a control of the app answers the question", async () => {
    /** One question that a Select of the app answers. */
    function Branch(): ReactElement {
        const [answers, setAnswers] = useState<QuestionnaireAnswersType>({});

        return (
            <QuestionnaireModule answers={answers} onAnswersChange={setAnswers}>
                <QuestionnaireItem name="base" required>
                    <QuestionnaireTitle>Branch?</QuestionnaireTitle>
                    <SelectModule
                        label="Branch"
                        options={["main", "develop"]}
                        value={answers["base"]?.[0] ?? ""}
                        onValueChange={(branch) => {
                            setAnswers({ base: [branch] });
                        }}
                    />
                </QuestionnaireItem>
            </QuestionnaireModule>
        );
    }
    mount(<Branch />);
    const alert = page.getByRole("alert");
    await userEvent.click(submit);
    await expect.element(alert).toBeInTheDocument();

    await userEvent.keyboard("{Enter}");
    await userEvent.click(page.getByRole("option", { name: "main" }));
    await expect.element(alert).not.toBeInTheDocument();
    await expect
        .element(page.getByRole("group", { name: "Branch?" }))
        .toHaveAttribute(
            "aria-describedby",
            expect.stringMatching(/^\S+-required$/),
        );
});
