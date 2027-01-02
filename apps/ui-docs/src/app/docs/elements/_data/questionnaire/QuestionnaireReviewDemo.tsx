"use client";

import { type JSX, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CircleCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Questionnaire,
    QuestionnaireDescription,
    QuestionnaireItem,
    QuestionnaireNavigation,
    QuestionnaireNext,
    QuestionnaireOption,
    QuestionnaireOptions,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireTitle,
} from "@/components/ui/questionnaire";

const QUESTIONS = [
    {
        name: "Color",
        title: "Which color leads your theme?",
        options: ["Violet", "Green", "Orange"],
    },
    {
        name: "Corners",
        title: "How round are the corners?",
        options: ["Sharp", "Soft", "Round"],
    },
    {
        name: "Mode",
        title: "Which mode opens first?",
        options: ["Light", "Dark", "Automatic"],
    },
];

export function QuestionnaireReviewDemo(): JSX.Element {
    const form = useRef<HTMLFormElement>(null);
    const [answers, setAnswers] = useState<
        Readonly<Record<string, readonly string[]>>
    >({});
    const [step, setStep] = useState("Color");
    const [isSent, setIsSent] = useState(false);

    /** Opens a question again, with focus on its answer. */
    const edit = (name: string): void => {
        flushSync(() => setStep(name));
        form.current
            ?.querySelector<HTMLInputElement>("fieldset:not([hidden]) input:checked")
            ?.focus();
    };

    if (isSent) {
        return (
            <div className="flex flex-col items-center gap-3 text-center text-sm">
                <CircleCheckIcon
                    className="size-8 text-success-dark"
                    aria-hidden="true"
                />
                <p role="status">Your theme is on its way.</p>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        setAnswers({});
                        setStep("Color");
                        setIsSent(false);
                    }}
                >
                    Start again
                </Button>
            </div>
        );
    }

    return (
        <Questionnaire
            ref={form}
            className="max-w-md"
            autoAdvance
            answers={answers}
            onAnswersChange={setAnswers}
            step={step}
            onStepChange={setStep}
            onComplete={() => setIsSent(true)}
        >
            <QuestionnaireProgress />
            {QUESTIONS.map(({ name, title, options }) => (
                <QuestionnaireItem key={name} name={name} required>
                    <QuestionnaireTitle>{title}</QuestionnaireTitle>
                    <QuestionnaireOptions>
                        {options.map((option) => (
                            <QuestionnaireOption key={option} value={option}>
                                {option}
                            </QuestionnaireOption>
                        ))}
                    </QuestionnaireOptions>
                </QuestionnaireItem>
            ))}
            <QuestionnaireItem name="review">
                <QuestionnaireTitle>Is this right?</QuestionnaireTitle>
                <QuestionnaireDescription>
                    You can still change every answer.
                </QuestionnaireDescription>
                <ul className="divide-y rounded-md border">
                    {QUESTIONS.map(({ name }) => (
                        <li
                            key={name}
                            className="flex items-center gap-2 py-2 ps-3 pe-2 text-sm"
                        >
                            <span className="w-16 shrink-0">{name}</span>
                            <span className="min-w-0 flex-1 truncate font-medium">
                                {answers[name]?.[0]}
                            </span>
                            <Button
                                variant="ghost"
                                size="sm"
                                aria-label={`Change ${name}`}
                                onClick={() => edit(name)}
                            >
                                Change
                            </Button>
                        </li>
                    ))}
                </ul>
            </QuestionnaireItem>
            <QuestionnaireNavigation>
                <QuestionnairePrevious />
                <QuestionnaireNext submitLabel="Create theme" />
            </QuestionnaireNavigation>
        </Questionnaire>
    );
}
