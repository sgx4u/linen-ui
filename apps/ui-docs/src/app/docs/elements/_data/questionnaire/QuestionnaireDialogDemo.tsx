"use client";

import { type JSX, useState } from "react";
import {
    BookOpenIcon,
    ChartPieIcon,
    CodeXmlIcon,
    MegaphoneIcon,
} from "lucide-react";

import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Questionnaire,
    QuestionnaireItem,
    QuestionnaireNavigation,
    QuestionnaireNext,
    QuestionnaireOption,
    QuestionnaireOptions,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireTitle,
} from "@/components/ui/questionnaire";

const APPS = [
    { value: "docs", name: "Docs site", icon: BookOpenIcon },
    { value: "app", name: "Web app", icon: CodeXmlIcon },
    { value: "landing", name: "Landing page", icon: MegaphoneIcon },
    { value: "dashboard", name: "Dashboard", icon: ChartPieIcon },
];

const TEAMS = ["Only me", "2 to 10", "11 to 50", "More"];

const STARTS = [
    { value: "command", name: "Command", text: "npx linen-ui add" },
    { value: "agent", name: "AI agent", text: "Edits a page document" },
];

export function QuestionnaireDialogDemo(): JSX.Element {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger>Set up your project</DialogTrigger>
            <DialogContent size="sm">
                <DialogTitle className="mbe-3 pe-8">
                    Set up your project
                </DialogTitle>
                <Questionnaire autoAdvance onComplete={() => setOpen(false)}>
                    <QuestionnaireProgress />
                    <QuestionnaireItem name="app" required>
                        <QuestionnaireTitle>
                            What are you building?
                        </QuestionnaireTitle>
                        <QuestionnaireOptions className="grid mobile:grid-cols-2">
                            {APPS.map(({ value, name, icon: Icon }) => (
                                <QuestionnaireOption
                                    key={value}
                                    value={value}
                                    className="items-start"
                                >
                                    <Icon
                                        className="mb-1.5 block size-5 text-secondary-dark"
                                        aria-hidden="true"
                                    />
                                    {name}
                                </QuestionnaireOption>
                            ))}
                        </QuestionnaireOptions>
                    </QuestionnaireItem>
                    <QuestionnaireItem name="team" required>
                        <QuestionnaireTitle>
                            How big is your team?
                        </QuestionnaireTitle>
                        <QuestionnaireOptions className="grid min-[22rem]:grid-cols-2">
                            {TEAMS.map((team) => (
                                <QuestionnaireOption key={team} value={team}>
                                    {team}
                                </QuestionnaireOption>
                            ))}
                        </QuestionnaireOptions>
                    </QuestionnaireItem>
                    <QuestionnaireItem name="start" required>
                        <QuestionnaireTitle>
                            How do you add components?
                        </QuestionnaireTitle>
                        <QuestionnaireOptions>
                            {STARTS.map(({ value, name, text }) => (
                                <QuestionnaireOption
                                    key={value}
                                    value={value}
                                    description={text}
                                >
                                    {name}
                                </QuestionnaireOption>
                            ))}
                        </QuestionnaireOptions>
                    </QuestionnaireItem>
                    <QuestionnaireNavigation>
                        <QuestionnairePrevious />
                        <QuestionnaireNext submitLabel="Finish" />
                    </QuestionnaireNavigation>
                </Questionnaire>
                <DialogClose
                    variant="ghost"
                    size="icon-sm"
                    className="absolute inset-e-3 top-3"
                />
            </DialogContent>
        </Dialog>
    );
}
