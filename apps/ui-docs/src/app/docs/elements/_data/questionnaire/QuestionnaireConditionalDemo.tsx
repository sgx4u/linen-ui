"use client";

import { type JSX, useState } from "react";
import { GitPullRequestIcon, RocketIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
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
import { Slider } from "@/components/ui/slider";
import { Text } from "@/components/ui/text";

export function QuestionnaireConditionalDemo(): JSX.Element {
    const [answers, setAnswers] = useState<
        Readonly<Record<string, readonly string[]>>
    >({ share: ["10"] });
    const [summary, setSummary] = useState<string>();
    const deploys = answers["deploy"]?.[0] === "yes";
    const isLive = answers["target"]?.[0] === "production";

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Questionnaire
                answers={answers}
                onAnswersChange={setAnswers}
                onComplete={(sent) => setSummary(JSON.stringify(sent))}
            >
                <QuestionnaireProgress />
                <QuestionnaireItem name="deploy" required>
                    <QuestionnaireTitle>
                        Should I deploy when I am done?
                    </QuestionnaireTitle>
                    <QuestionnaireDescription>
                        A yes brings one or two more questions.
                    </QuestionnaireDescription>
                    <QuestionnaireOptions className="grid mobile:grid-cols-2">
                        <QuestionnaireOption
                            value="yes"
                            description="Deploy it"
                            className="items-start"
                        >
                            <RocketIcon
                                className="mb-1.5 block size-5 text-secondary-dark"
                                aria-hidden="true"
                            />
                            Yes
                        </QuestionnaireOption>
                        <QuestionnaireOption
                            value="no"
                            description="Only open a pull request"
                            className="items-start"
                        >
                            <GitPullRequestIcon
                                className="mb-1.5 block size-5 text-muted-foreground"
                                aria-hidden="true"
                            />
                            No
                        </QuestionnaireOption>
                    </QuestionnaireOptions>
                </QuestionnaireItem>
                {deploys && (
                    <QuestionnaireItem name="target" required>
                        <QuestionnaireTitle>Where to?</QuestionnaireTitle>
                        <QuestionnaireDescription>
                            Production asks how many people see it first.
                        </QuestionnaireDescription>
                        <QuestionnaireOptions>
                            <QuestionnaireOption
                                value="preview"
                                description="A link for you and your team."
                            >
                                Preview{" "}
                                <Badge
                                    size="sm"
                                    variant="success-light"
                                    className="ms-1.5"
                                >
                                    Safe
                                </Badge>
                            </QuestionnaireOption>
                            <QuestionnaireOption
                                value="production"
                                description="Everyone who visits the site."
                            >
                                Production{" "}
                                <Badge
                                    size="sm"
                                    variant="danger-light"
                                    className="ms-1.5"
                                >
                                    Live
                                </Badge>
                            </QuestionnaireOption>
                        </QuestionnaireOptions>
                    </QuestionnaireItem>
                )}
                {deploys && isLive && (
                    <QuestionnaireItem name="share">
                        <QuestionnaireTitle>
                            How many people see it first?
                        </QuestionnaireTitle>
                        <QuestionnaireDescription>
                            {answers["share"]?.[0]}% of the visitors
                        </QuestionnaireDescription>
                        <Slider
                            label="Visitors"
                            labelHidden
                            step={5}
                            min={5}
                            value={Number(answers["share"]?.[0])}
                            valueText={(share) => `${share}%`}
                            onValueChange={(share) =>
                                setAnswers({
                                    ...answers,
                                    share: [String(share)],
                                })
                            }
                        />
                    </QuestionnaireItem>
                )}
                <QuestionnaireItem name="notes">
                    <QuestionnaireTitle>Anything to add?</QuestionnaireTitle>
                    <QuestionnaireInput multiline placeholder="Write a note…" />
                </QuestionnaireItem>
                <QuestionnaireNavigation>
                    <QuestionnairePrevious />
                    <QuestionnaireNext />
                </QuestionnaireNavigation>
            </Questionnaire>
            {summary !== undefined && (
                <Text variant="small" className="wrap-break-word">
                    Sent: {summary}
                </Text>
            )}
        </div>
    );
}
