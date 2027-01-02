"use client";

import { type JSX, useState } from "react";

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
    QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import { Rating } from "@/components/ui/rating";

export function QuestionnaireResumeDemo(): JSX.Element {
    const [answers, setAnswers] = useState<
        Readonly<Record<string, readonly string[]>>
    >({ project: ["Docs search"], tools: ["tests"], last: ["4"] });
    const [isSent, setIsSent] = useState(false);

    if (isSent) {
        return (
            <p role="status" className="text-sm">
                Thanks, I start right away.
            </p>
        );
    }

    return (
        <Questionnaire
            className="max-w-md"
            defaultStep="tools"
            answers={answers}
            onAnswersChange={setAnswers}
            onComplete={() => setIsSent(true)}
        >
            <QuestionnaireProgress />
            <QuestionnaireItem name="project" required>
                <QuestionnaireTitle>What is the project?</QuestionnaireTitle>
                <QuestionnaireInput />
            </QuestionnaireItem>
            <QuestionnaireItem name="tools" multiple>
                <QuestionnaireTitle>What may I run?</QuestionnaireTitle>
                <QuestionnaireOptions>
                    <QuestionnaireOption
                        value="tests"
                        description="About two minutes each time."
                    >
                        Tests
                    </QuestionnaireOption>
                    <QuestionnaireOption
                        value="build"
                        description="Only before I hand it over."
                    >
                        The build
                    </QuestionnaireOption>
                    <QuestionnaireOption
                        value="deploy"
                        description="An admin has to allow it."
                        disabled
                    >
                        A deployment
                    </QuestionnaireOption>
                </QuestionnaireOptions>
            </QuestionnaireItem>
            <QuestionnaireItem name="last">
                <QuestionnaireTitle>How did I do last time?</QuestionnaireTitle>
                <QuestionnaireDescription>
                    Your answer stays between us.
                </QuestionnaireDescription>
                <Rating
                    label="Last time"
                    labelHidden
                    size="xl"
                    value={Number(answers["last"]?.[0] ?? 0)}
                    onValueChange={(stars) =>
                        setAnswers({ ...answers, last: [String(stars)] })
                    }
                />
            </QuestionnaireItem>
            <QuestionnaireItem name="notes">
                <QuestionnaireTitle>Anything else?</QuestionnaireTitle>
                <QuestionnaireInput multiline rows={3} />
            </QuestionnaireItem>
            <QuestionnaireNavigation>
                <QuestionnairePrevious />
                <QuestionnaireNext />
            </QuestionnaireNavigation>
        </Questionnaire>
    );
}
