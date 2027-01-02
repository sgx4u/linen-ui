import type { JSX } from "react";

import { Agent, AgentTestResults } from "@/components/ui/agent";

export function AgentTestResultsDemo(): JSX.Element {
    return (
        <Agent className="max-w-lg">
            <AgentTestResults
                suites={[
                    {
                        title: "theme.test.ts",
                        tests: [
                            {
                                title: "sets the theme",
                                status: "passed",
                                duration: 4,
                            },
                            {
                                title: "keeps the choice",
                                status: "failed",
                                duration: 9,
                                error: "expected 'light' to be 'dark'",
                            },
                            { title: "follows the system", status: "skipped" },
                        ],
                    },
                    {
                        title: "dialog.test.ts",
                        tests: [
                            {
                                title: "closes on Escape",
                                status: "passed",
                                duration: 22,
                            },
                        ],
                    },
                ]}
            />
        </Agent>
    );
}
