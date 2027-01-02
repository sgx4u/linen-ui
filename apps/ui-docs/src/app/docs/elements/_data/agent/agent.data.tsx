import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Agent. */
const element: DocsElementType = {
    demo: { file: "AgentDefaultDemo.tsx" },
    examples: [
        {
            title: "Reasoning",
            file: "AgentReasoningDemo.tsx",
        },
        {
            title: "Tool",
            file: "AgentToolDemo.tsx",
        },
        {
            title: "Confirmation",
            file: "AgentConfirmationDemo.tsx",
        },
        {
            title: "Chain of thought",
            file: "AgentStepsDemo.tsx",
        },
        {
            title: "Plan",
            file: "AgentPlanDemo.tsx",
        },
        {
            title: "Queue",
            file: "AgentQueueDemo.tsx",
        },
        {
            title: "Task",
            file: "AgentTaskDemo.tsx",
        },
        {
            title: "Sources",
            file: "AgentSourcesDemo.tsx",
        },
        {
            title: "Subagent",
            file: "AgentSubagentDemo.tsx",
        },
        {
            title: "Terminal",
            file: "AgentTerminalDemo.tsx",
        },
        {
            title: "Stack trace",
            file: "AgentStackTraceDemo.tsx",
        },
        {
            title: "Test results",
            file: "AgentTestResultsDemo.tsx",
        },
        {
            title: "In another language",
            file: "AgentLabelsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "AgentLineModule",
            file: "AgentLineModuleDemo.tsx",
        },
    ],
    api: [
        "Agent",
        "AgentReasoning",
        "AgentTool",
        "AgentConfirmation",
        "AgentSteps",
        "AgentPlan",
        "AgentQueue",
        "AgentTask",
        "AgentSources",
        "AgentSubagent",
        "AgentTerminal",
        "AgentStackTrace",
        "AgentTestResults",
        "AgentLineModule",
    ],
    changelog: [{ version: "v1.2.0", description: "Added the Agent module." }],
};

export default element;
