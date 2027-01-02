"use client";

import { type JSX, useState } from "react";
import { SearchIcon } from "lucide-react";

import {
    DualListbox,
    DualListboxActions,
    DualListboxHeading,
    DualListboxList,
    DualListboxMoveToDestination,
    DualListboxMoveToSource,
    DualListboxPanel,
} from "@/components/ui/dual-listbox";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";

const TOPICS = [
    "Accessibility",
    "Agent pages",
    "Animation",
    "Color variables",
    "Commands",
    "Configuration",
    "Dark mode",
    "Forms",
    "Icons",
    "Installation",
    "Keyboard",
    "Modules",
    "Pictures",
    "Releases",
    "Right to left",
    "Spacing",
    "Typography",
];

export function DualListboxSearchDemo(): JSX.Element {
    const [words, setWords] = useState("");
    const [chosen, setChosen] = useState<readonly string[]>([
        "Dark mode",
        "Keyboard",
    ]);
    // What is chosen stays, so a search never hides it.
    const options = TOPICS.filter(
        (topic) =>
            chosen.includes(topic) ||
            topic.toLowerCase().includes(words.trim().toLowerCase()),
    );

    return (
        <div className="w-full max-w-2xl space-y-3">
            <InputGroup>
                <InputGroupAddon>
                    <SearchIcon aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                    type="search"
                    aria-label="Search the topics"
                    placeholder="Search the topics"
                    value={words}
                    onChange={(event) => setWords(event.currentTarget.value)}
                />
            </InputGroup>
            <DualListbox
                label="Topics you follow"
                options={options}
                value={chosen}
                onValueChange={setChosen}
            >
                <DualListboxPanel side="source">
                    <DualListboxHeading>Topics</DualListboxHeading>
                    <DualListboxList label="Topics" />
                </DualListboxPanel>
                <DualListboxActions>
                    <DualListboxMoveToDestination className="w-24">
                        Follow
                    </DualListboxMoveToDestination>
                    <DualListboxMoveToSource className="w-24">
                        Unfollow
                    </DualListboxMoveToSource>
                </DualListboxActions>
                <DualListboxPanel side="destination">
                    <DualListboxHeading>You follow</DualListboxHeading>
                    <DualListboxList label="You follow" />
                </DualListboxPanel>
            </DualListbox>
        </div>
    );
}
