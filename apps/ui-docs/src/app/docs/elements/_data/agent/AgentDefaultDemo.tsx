"use client";

import { useState, type JSX } from "react";
import { BookOpen, FilePen, FileText, Search } from "lucide-react";

import {
    Agent,
    AgentConfirmation,
    AgentPlan,
    AgentQueue,
    AgentReasoning,
    AgentSources,
    AgentStackTrace,
    AgentSteps,
    AgentSubagent,
    AgentTask,
    AgentTerminal,
    AgentTestResults,
    AgentTool,
} from "@/components/ui/agent";

const HEADER = `export function Header() {
    const theme = localStorage.getItem("theme");

    return <header data-theme={theme}>…</header>;
}`;

const TRACE = `ReferenceError: localStorage is not defined
    at Header (/my-app/src/header.tsx:2:19)
    at renderWithHooks (/my-app/node_modules/react-dom/cjs/react-dom.js:5529:24)
    at Layout (/my-app/src/layout.tsx:14:9)`;

export function AgentDefaultDemo(): JSX.Element {
    const [answer, setAnswer] = useState<"approved" | "denied">();

    return (
        <Agent className="max-w-lg">
            <AgentReasoning duration={4000}>
                The header reads the theme only once, so a change does not reach
                it. It should listen to the setting instead.
            </AgentReasoning>
            <AgentSteps
                title="Researched in 2 steps"
                items={[
                    {
                        icon: <Search />,
                        title: "Searched for ways to follow a setting",
                    },
                    {
                        icon: <BookOpen />,
                        title: "Read about useSyncExternalStore",
                    },
                ]}
            />
            <AgentPlan
                title="Fix the theme in the header"
                items={[
                    { title: "Find where the theme is read" },
                    { title: "Listen to the setting" },
                    {
                        title: "Open a pull request",
                        status: answer === "approved" ? "done" : "pending",
                    },
                ]}
            />
            <AgentTool
                icon={<FileText />}
                title="Read header.tsx"
                input={{ path: "src/header.tsx" }}
                output={HEADER}
                language="tsx"
            />
            <AgentTerminal
                command="pnpm test header"
                output={
                    "\u001B[31m✗\u001B[0m header.test.tsx (2 tests, 1 failed) 82ms"
                }
                exitCode={1}
            />
            <AgentStackTrace trace={TRACE} />
            <AgentTask title="Updated the header" description="2 files">
                <AgentTool
                    icon={<FilePen />}
                    title="Edited header.tsx"
                    description="+6 −2"
                />
                <AgentTool
                    icon={<FilePen />}
                    title="Created use-theme.ts"
                    description="+18"
                />
            </AgentTask>
            <AgentSubagent
                title="Reviewed the change"
                model="SGX4U Mini"
                toolCount={2}
                duration={12_000}
                task="Look for bugs in the new header. Do not change files."
                result="No bugs found. The header follows the theme in every tab."
            />
            <AgentTestResults
                suites={[
                    {
                        title: "header.test.tsx",
                        tests: [
                            {
                                title: "shows the name",
                                status: "passed",
                                duration: 12,
                            },
                            {
                                title: "follows the theme",
                                status: "passed",
                                duration: 31,
                            },
                        ],
                    },
                ]}
            />
            <AgentSources
                sources={[
                    {
                        url: "https://react.dev/reference/react/useSyncExternalStore",
                        title: "useSyncExternalStore",
                    },
                    {
                        url: "https://developer.mozilla.org/docs/Web/API/Window/matchMedia",
                    },
                ]}
            />
            <AgentConfirmation
                title="Open a pull request?"
                description="It has 2 changed files."
                answer={answer}
                onAnswer={(isApproved) => {
                    setAnswer(isApproved ? "approved" : "denied");
                }}
            />
            <AgentQueue
                items={[
                    { title: "Check the theme on a phone", status: "pending" },
                    { title: "Write the release notes", status: "pending" },
                ]}
            />
        </Agent>
    );
}
