"use client";

import { type JSX, useState } from "react";

import {
    QuestionnaireItemModule,
    QuestionnaireModule,
} from "@/components/ui/questionnaire";

export function QuestionnaireModuleDemo(): JSX.Element {
    const [isSent, setIsSent] = useState(false);

    return isSent ? (
        <p role="status" className="text-sm">
            Thanks, your answers are in.
        </p>
    ) : (
        <QuestionnaireModule
            variant="bar"
            submitLabel="Send"
            onComplete={() => setIsSent(true)}
            className="max-w-md"
        >
            <QuestionnaireItemModule
                name="team"
                title="How large is your team?"
                options={["Only me", "2 to 10", "More than 10"]}
                required
            />
            <QuestionnaireItemModule
                name="tools"
                title="What do you build with today?"
                description="Choose all that fit."
                options={["Plain CSS", "Tailwind CSS", "A UI kit"]}
                multiple
                other
            />
            <QuestionnaireItemModule
                name="start"
                title="When do you want to start?"
                options={["Today", "This week", "Later"]}
            />
            <QuestionnaireItemModule
                name="notes"
                title="Anything else?"
                description="The field grows as you write."
            />
        </QuestionnaireModule>
    );
}
