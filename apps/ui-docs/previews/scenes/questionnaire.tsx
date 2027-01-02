import type { JSX } from "react";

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

import { Cursor, Panel, Plane, Scene } from "../frame";

export default function QuestionnaireScene(): JSX.Element {
    return (
        <Scene tone={7} toneEnd={10} pattern="grid">
            <Plane x={600} y={345} scale={1.95}>
                <Panel className="w-112">
                    <Questionnaire
                        defaultStep="build"
                        defaultAnswers={{ build: ["theme"] }}
                    >
                        <QuestionnaireProgress variant="bar" />
                        <QuestionnaireItem name="build">
                            <QuestionnaireTitle>
                                What should I build?
                            </QuestionnaireTitle>
                            <QuestionnaireDescription>
                                Choose one.
                            </QuestionnaireDescription>
                            <QuestionnaireOptions>
                                <QuestionnaireOption value="page">
                                    A docs page
                                </QuestionnaireOption>
                                <QuestionnaireOption value="theme">
                                    A new theme
                                </QuestionnaireOption>
                                <QuestionnaireOption value="form">
                                    A settings form
                                </QuestionnaireOption>
                            </QuestionnaireOptions>
                        </QuestionnaireItem>
                        <QuestionnaireItem name="style">
                            <QuestionnaireTitle>Style?</QuestionnaireTitle>
                        </QuestionnaireItem>
                        <QuestionnaireItem name="notes">
                            <QuestionnaireTitle>Notes?</QuestionnaireTitle>
                        </QuestionnaireItem>
                        <QuestionnaireNavigation>
                            <QuestionnairePrevious />
                            <QuestionnaireNext />
                        </QuestionnaireNavigation>
                    </Questionnaire>
                </Panel>
            </Plane>
            <Cursor x={620} y={385} />
        </Scene>
    );
}
