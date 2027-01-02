"use client";

import { type JSX, useState } from "react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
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
} from "@/components/ui/questionnaire";
import { SelectModule } from "@/components/ui/select-module";
import { Text } from "@/components/ui/text";

const REVIEWERS = [
    { name: "Theme Designer", role: "Colors", image: IMAGES.USER[0] },
    { name: "Page Builder", role: "Components", image: IMAGES.USER[1] },
    { name: "Docs Writer", role: "Guides", image: IMAGES.USER[2] },
];

export function QuestionnaireValidationDemo(): JSX.Element {
    const [answers, setAnswers] = useState<
        Readonly<Record<string, readonly string[]>>
    >({});
    const [sent, setSent] = useState(false);

    return (
        <div className="flex w-full max-w-md flex-col gap-3">
            <Questionnaire
                answers={answers}
                onAnswersChange={setAnswers}
                onComplete={() => setSent(true)}
            >
                <QuestionnaireProgress variant="bar" />
                <QuestionnaireItem
                    name="checks"
                    multiple
                    required
                    validate={(answer) =>
                        answer.length < 2 ? "Choose at least two." : undefined
                    }
                >
                    <QuestionnaireTitle>
                        Which checks must pass?
                    </QuestionnaireTitle>
                    <QuestionnaireDescription>
                        Choose at least two.
                    </QuestionnaireDescription>
                    <QuestionnaireOptions className="grid mobile:grid-cols-2">
                        <QuestionnaireOption value="lint">
                            Lint
                        </QuestionnaireOption>
                        <QuestionnaireOption value="types">
                            Types
                        </QuestionnaireOption>
                        <QuestionnaireOption value="tests">
                            Tests
                        </QuestionnaireOption>
                        <QuestionnaireOption value="size">
                            Page size
                        </QuestionnaireOption>
                    </QuestionnaireOptions>
                </QuestionnaireItem>
                <QuestionnaireItem
                    name="base"
                    required
                    requiredMessage="Choose a branch to start from."
                >
                    <QuestionnaireTitle>
                        Which branch do I start from?
                    </QuestionnaireTitle>
                    <SelectModule
                        aria-label="Branch"
                        placeholder="Choose a branch"
                        className="w-full border"
                        options={["main", "develop", "release/1.2"]}
                        value={answers["base"]?.[0] ?? ""}
                        onValueChange={(branch) =>
                            setAnswers({ ...answers, base: [branch] })
                        }
                    />
                </QuestionnaireItem>
                <QuestionnaireItem
                    name="branch"
                    required
                    validate={([name = ""]) =>
                        /\s/.test(name)
                            ? "A branch has no spaces in its name."
                            : undefined
                    }
                >
                    <QuestionnaireTitle>
                        What do I call the new one?
                    </QuestionnaireTitle>
                    <QuestionnaireDescription>
                        Write it without spaces.
                    </QuestionnaireDescription>
                    <QuestionnaireInput placeholder="feature/search" />
                </QuestionnaireItem>
                <QuestionnaireItem name="reviewer">
                    <QuestionnaireTitle>Who reviews it?</QuestionnaireTitle>
                    <QuestionnaireDescription>
                        You can skip this one.
                    </QuestionnaireDescription>
                    <QuestionnaireOptions>
                        {REVIEWERS.map(({ name, role, image }) => (
                            <QuestionnaireOption key={name} value={name}>
                                <span className="flex items-center gap-1.5">
                                    <AvatarModule
                                        name={name}
                                        src={image}
                                        size="sm"
                                        aria-hidden="true"
                                    />
                                    <span className="flex flex-col">
                                        {name}
                                        <span className="text-xs text-muted-foreground">
                                            {role}
                                        </span>
                                    </span>
                                </span>
                            </QuestionnaireOption>
                        ))}
                    </QuestionnaireOptions>
                </QuestionnaireItem>
                <QuestionnaireNavigation>
                    <QuestionnairePrevious />
                    <QuestionnaireSkip />
                    <QuestionnaireNext />
                </QuestionnaireNavigation>
            </Questionnaire>
            {sent && (
                <Text variant="small" role="status">
                    Thanks, your answers are in.
                </Text>
            )}
        </div>
    );
}
