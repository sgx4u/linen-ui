import type { JSX } from "react";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";

const MESSAGES = [
    {
        status: "neutral",
        title: "Tip: press K with Ctrl to search",
        description: "It finds pages, components, their props and examples.",
    },
    {
        status: "info",
        title: "The theme lives in one file",
        description: "Every color comes from a variable in globals.css.",
    },
    {
        status: "success",
        title: "Card is in your project",
        description: "Import it from @/components/ui/card.",
    },
    {
        status: "warn",
        title: "You changed the Button",
        description: "An update keeps your version unless you ask for ours.",
    },
    {
        status: "danger",
        title: "The build failed",
        description: "The Dialog is imported, and it is not in the project.",
    },
] as const;

export function AlertStatusDemo(): JSX.Element {
    return (
        <div className="grid w-full max-w-lg gap-4">
            {MESSAGES.map(({ status, title, description }) => (
                <Alert key={status} status={status} role="note">
                    <AlertIcon />
                    <AlertContent>
                        <AlertTitle>{title}</AlertTitle>
                        <AlertDescription>{description}</AlertDescription>
                    </AlertContent>
                </Alert>
            ))}
        </div>
    );
}
