import type { JSX } from "react";

import { CodeBlock } from "@/components/ui/code-block";
import { TabPanel, TabList, Tab, Tabs } from "@/components/ui/tabs";

const samples = [
    {
        language: "python",
        title: "Python",
        code: `def add_command(names: list[str]) -> str:
    """Gives the command that adds some components."""
    if not names:
        raise ValueError("Name at least one component.")

    return "npx linen-ui add " + " ".join(names)`,
    },
    {
        language: "sql",
        title: "SQL",
        code: `-- The folders with the most files you did not change.
SELECT folder, COUNT(*) AS files
FROM components
WHERE changed = false
GROUP BY folder
ORDER BY files DESC;`,
    },
    {
        language: "css",
        title: "CSS",
        code: `.button {
    color: var(--primary-foreground);
    background: var(--primary);
    border-radius: 0.5rem;
    padding: 0.5rem 1rem;
}`,
    },
    {
        language: "json",
        title: "JSON",
        code: `{
    "component": "button",
    "isAdded": true,
    "sizes": ["xs", "sm", "md", "lg", "xl"],
    "files": 3
}`,
    },
    {
        language: "bash",
        title: "Bash",
        code: `# Set up the project, then add two components.
pnpm dlx linen-ui@latest init
pnpm dlx linen-ui@latest add button card`,
    },
];

export function CodeBlockLanguagesDemo(): JSX.Element {
    return (
        <Tabs defaultValue="python" className="w-full max-w-xl">
            <TabList label="Language">
                {samples.map(({ language, title }) => (
                    <Tab key={language} value={language}>
                        {title}
                    </Tab>
                ))}
            </TabList>
            {samples.map(({ language, title, code }) => (
                <TabPanel key={language} value={language}>
                    <CodeBlock code={code} language={language} label={title} />
                </TabPanel>
            ))}
        </Tabs>
    );
}
