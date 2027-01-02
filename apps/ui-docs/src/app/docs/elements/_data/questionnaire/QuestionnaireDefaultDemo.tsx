"use client";

import { type JSX, useState } from "react";
import {
    ChartLineIcon,
    CircleCheckIcon,
    GitCommitHorizontalIcon,
    ListChecksIcon,
    ShieldCheckIcon,
    TriangleAlertIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DatePicker,
    DatePickerCalendar,
    DatePickerContent,
    DatePickerTrigger,
} from "@/components/ui/date-time-picker";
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

const STYLES = [
    { value: "calm", name: "Calm", colors: "from-secondary to-success" },
    { value: "bold", name: "Bold", colors: "from-danger to-warn" },
    { value: "warm", name: "Warm", colors: "from-warn to-danger" },
    { value: "plain", name: "Plain", colors: "from-muted-light to-muted" },
];

const UPDATES = [
    { value: "progress", name: "Progress", icon: ChartLineIcon },
    { value: "commits", name: "Commits", icon: GitCommitHorizontalIcon },
    { value: "decisions", name: "Decisions", icon: CircleCheckIcon },
    { value: "risks", name: "Risks", icon: TriangleAlertIcon },
];

type AnswersType = Readonly<Record<string, readonly string[]>>;

const START: AnswersType = { hours: ["12"] };

export function QuestionnaireDefaultDemo(): JSX.Element {
    const [answers, setAnswers] = useState(START);
    const [isDone, setIsDone] = useState(false);

    const answer = (name: string, value: string): void => {
        setAnswers({ ...answers, [name]: [value] });
    };

    if (isDone) {
        return (
            <div className="flex w-full max-w-md flex-col items-start gap-3">
                <Text variant="small">The agent got these answers:</Text>
                <pre className="w-full overflow-x-auto rounded-xl bg-muted-accent p-3 text-xs">
                    {JSON.stringify(answers, null, 2)}
                </pre>
                <Button
                    variant="outline"
                    onClick={() => {
                        setAnswers(START);
                        setIsDone(false);
                    }}
                >
                    Answer again
                </Button>
            </div>
        );
    }

    return (
        <Questionnaire
            className="max-w-md"
            answers={answers}
            onAnswersChange={setAnswers}
            onComplete={() => setIsDone(true)}
        >
            <QuestionnaireProgress />
            <QuestionnaireItem name="direction" required>
                <QuestionnaireTitle>What should I build?</QuestionnaireTitle>
                <QuestionnaireDescription>
                    Choose one, or describe another task.
                </QuestionnaireDescription>
                <QuestionnaireOptions>
                    <QuestionnaireOption
                        value="timeline"
                        description="Show what ran and what came back."
                    >
                        <ListChecksIcon
                            className="me-1.5 inline size-4 text-secondary-dark"
                            aria-hidden="true"
                        />
                        Tool call timeline
                    </QuestionnaireOption>
                    <QuestionnaireOption
                        value="approvals"
                        description="Ask before a risky action."
                    >
                        <ShieldCheckIcon
                            className="me-1.5 inline size-4 text-success-dark"
                            aria-hidden="true"
                        />
                        Approval checkpoints
                    </QuestionnaireOption>
                    <QuestionnaireInput />
                </QuestionnaireOptions>
            </QuestionnaireItem>
            <QuestionnaireItem name="style" required>
                <QuestionnaireTitle>How should it look?</QuestionnaireTitle>
                <QuestionnaireDescription>
                    You can change the colors later.
                </QuestionnaireDescription>
                <QuestionnaireOptions className="grid grid-cols-2">
                    {STYLES.map(({ value, name, colors }) => (
                        <QuestionnaireOption
                            key={value}
                            value={value}
                            className="items-end"
                        >
                            <span
                                className={`mb-1.5 block h-12 rounded-[calc(var(--radius-md)/2)] bg-linear-to-br ${colors}`}
                            />
                            {name}
                        </QuestionnaireOption>
                    ))}
                </QuestionnaireOptions>
            </QuestionnaireItem>
            <QuestionnaireItem name="hours">
                <QuestionnaireTitle>
                    How long may I work on it?
                </QuestionnaireTitle>
                <QuestionnaireDescription>
                    I stop and ask when the time is up.
                </QuestionnaireDescription>
                <div className="rounded-md border p-3">
                    <p className="flex items-baseline gap-1.5 text-sm text-muted-foreground">
                        <span className="text-2xl font-semibold text-foreground tabular-nums">
                            {answers["hours"]?.[0]}
                        </span>
                        hours
                    </p>
                    <Slider
                        label="Hours"
                        labelHidden
                        min={1}
                        max={24}
                        value={Number(answers["hours"]?.[0])}
                        valueText={(hours) => `${hours} hours`}
                        onValueChange={(hours) =>
                            answer("hours", String(hours))
                        }
                    />
                    <p className="flex justify-between text-xs text-muted-foreground">
                        <span>An hour</span>
                        <span>A whole day</span>
                    </p>
                </div>
            </QuestionnaireItem>
            <QuestionnaireItem name="updates" multiple>
                <QuestionnaireTitle>
                    What should each update include?
                </QuestionnaireTitle>
                <QuestionnaireDescription>
                    Choose all that apply.
                </QuestionnaireDescription>
                <QuestionnaireOptions className="grid mobile:grid-cols-2">
                    {UPDATES.map(({ value, name, icon: Icon }) => (
                        <QuestionnaireOption key={value} value={value}>
                            <Icon
                                className="me-1.5 inline size-4 text-muted-foreground"
                                aria-hidden="true"
                            />
                            {name}
                        </QuestionnaireOption>
                    ))}
                </QuestionnaireOptions>
            </QuestionnaireItem>
            <QuestionnaireItem name="day">
                <QuestionnaireTitle>When do you need it?</QuestionnaireTitle>
                <QuestionnaireDescription>
                    Leave it empty when there is no hurry.
                </QuestionnaireDescription>
                <DatePicker
                    aria-label="Day"
                    placeholder="Pick a day"
                    value={answers["day"]?.[0] ?? ""}
                    onValueChange={(day) => answer("day", day)}
                >
                    <DatePickerTrigger className="w-full border" />
                    <DatePickerContent align="center">
                        <DatePickerCalendar />
                    </DatePickerContent>
                </DatePicker>
            </QuestionnaireItem>
            <QuestionnaireItem name="notes">
                <QuestionnaireTitle>Anything else?</QuestionnaireTitle>
                <QuestionnaireDescription>
                    Links, examples or things to stay away from.
                </QuestionnaireDescription>
                <QuestionnaireInput
                    multiline
                    placeholder="Keep it close to the page we have…"
                />
            </QuestionnaireItem>
            <QuestionnaireNavigation>
                <QuestionnairePrevious />
                <QuestionnaireNext />
            </QuestionnaireNavigation>
        </Questionnaire>
    );
}
