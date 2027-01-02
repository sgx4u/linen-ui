"use client";

import { type JSX, useState } from "react";
import { TagIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

export function InputGroupButtonDemo(): JSX.Element {
    const [topics, setTopics] = useState(["Colors", "Dark mode"]);
    const [topic, setTopic] = useState("");
    const next = topic.trim();

    const addTopic = (): void => {
        if (next === "") return;
        if (!topics.includes(next)) setTopics([...topics, next]);
        setTopic("");
    };

    return (
        <div className="w-full max-w-sm space-y-3">
            <InputGroup>
                <InputGroupAddon>
                    <TagIcon className="size-4" aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                    name="input-group-topic"
                    aria-label="Topic of the guide"
                    placeholder="Add a topic"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key !== "Enter") return;
                        event.preventDefault();
                        addTopic();
                    }}
                />
                <InputGroupAddon place="end" className="pe-1.5">
                    <Button size="xs" onClick={addTopic}>
                        Add
                    </Button>
                </InputGroupAddon>
            </InputGroup>
            <ul aria-label="Topics" className="flex min-h-7 flex-wrap gap-2">
                {topics.map((name) => (
                    <li key={name}>
                        <Badge variant="primary-light" className="gap-1 pe-1">
                            {name}
                            <button
                                type="button"
                                aria-label={`Remove ${name}`}
                                className="flex size-4 cursor-pointer items-center justify-center rounded-full hover:bg-muted-light"
                                onClick={() =>
                                    setTopics(
                                        topics.filter((one) => one !== name),
                                    )
                                }
                            >
                                <XIcon className="size-3" aria-hidden="true" />
                            </button>
                        </Badge>
                    </li>
                ))}
            </ul>
        </div>
    );
}
