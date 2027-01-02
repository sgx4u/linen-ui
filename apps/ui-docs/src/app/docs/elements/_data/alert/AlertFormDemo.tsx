"use client";

import { type JSX, useState } from "react";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";

type ProblemType = { field: string; text: string };

/** Says what is wrong with the name and the folder of a new project. */
function findProblems(data: FormData): Array<ProblemType> {
    const name = String(data.get("name"));
    const folder = String(data.get("folder"));

    return [
        ...(/^[a-z][a-z0-9-]*$/.test(name)
            ? []
            : [{ field: "name", text: "Write the name in small letters" }]),
        ...(folder.startsWith("src/")
            ? []
            : [{ field: "folder", text: "Start the folder with src/" }]),
    ];
}

export function AlertFormDemo(): JSX.Element {
    const [problems, setProblems] = useState<Array<ProblemType>>();
    const isWrong = (field: string): boolean =>
        problems?.some((problem) => problem.field === field) ?? false;

    return (
        <form
            className="flex w-full max-w-sm flex-col gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                setProblems(findProblems(new FormData(event.currentTarget)));
            }}
        >
            {problems !== undefined && problems.length > 0 && (
                <Alert status="danger" variant="tinted">
                    <AlertIcon />
                    <AlertContent>
                        <AlertTitle>The project cannot be made yet</AlertTitle>
                        <AlertDescription>
                            <ul className="ms-4 list-disc">
                                {problems.map(({ field, text }) => (
                                    <li key={field}>
                                        <Link href={`#project-${field}`}>
                                            {text}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </AlertDescription>
                    </AlertContent>
                </Alert>
            )}
            {problems?.length === 0 && (
                <Alert status="success" variant="tinted">
                    <AlertIcon />
                    <AlertContent>
                        <AlertTitle>The project is ready</AlertTitle>
                        <AlertDescription>
                            Add your first component to it.
                        </AlertDescription>
                    </AlertContent>
                </Alert>
            )}
            <Input
                id="project-name"
                name="name"
                label="Project name"
                defaultValue="My App"
                state={isWrong("name") ? "danger" : "none"}
            />
            <Input
                id="project-folder"
                name="folder"
                label="Folder of the components"
                defaultValue="components/ui"
                state={isWrong("folder") ? "danger" : "none"}
            />
            <Button type="submit">Create the project</Button>
        </form>
    );
}
