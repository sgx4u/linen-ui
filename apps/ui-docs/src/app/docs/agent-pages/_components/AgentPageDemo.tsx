"use client";

import { type JSX, useState } from "react";

import {
    applyScript,
    createPageDocument,
    createPageHistory,
    pageCatalog,
    undoBatch,
} from "linen-ui";
import { renderPage } from "linen-ui/react";

import type { ANSWERS } from "../_data/agent-answers.data";

import { SiteText } from "@/app/_components/site/SiteText";
import { Badge, badgeDefinition } from "@/components/ui/badge";
import { Button, buttonDefinition } from "@/components/ui/button";
import { cardDefinition } from "@/components/ui/card";
import { CardModule } from "@/components/ui/card-module";
import { Text, textDefinition } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";

/** What an agent may use here, and what draws it. */
const definitions = [
    cardDefinition,
    textDefinition,
    badgeDefinition,
    buttonDefinition,
];
const registry = { Card: CardModule, Text, Badge, Button };

/** The page and its history as they are at the start. */
function createSession(): Parameters<typeof applyScript>[0]["session"] {
    const catalog = pageCatalog(definitions);
    const session = {
        document: createPageDocument({
            catalog,
            type: "Card",
            props: { title: "Release notes" },
        }),
        catalog,
        components: definitions,
        history: createPageHistory(50),
    };

    const { session: filled } = applyScript({
        session,
        script: 'add into Card:first\n Text text="Every component you add is a file in your project."',
    });

    // The text is part of the start, so Undo does not take it away.
    return { ...filled, history: createPageHistory(50) };
}

/** Renders a page that is data, with a field for the lines that change it. */
export function AgentPageDemo({
    answers,
}: {
    /** The answers a reader can press. */
    answers: typeof ANSWERS;
}): JSX.Element {
    const [session, setSession] = useState(createSession);
    const [script, setScript] = useState(answers[0]?.script ?? "");
    const [answer, setAnswer] = useState<{
        text: string;
        isApplied: boolean;
    }>();
    const { element } = renderPage({ document: session.document, registry });

    const run = (next: string): void => {
        const result = applyScript({ session, script: next });
        setScript(next);
        setSession(result.session);
        setAnswer({ text: result.output, isApplied: result.applied });
    };
    const undo = (): void => {
        if (session.history === undefined) return;

        const { document, history, result } = undoBatch({
            document: session.document,
            history: session.history,
        });
        if (!result.ok) return;
        setSession({ ...session, document, history });
        setAnswer({ text: "The last change is undone.", isApplied: true });
    };

    return (
        <div className="mbs-3 grid gap-6 rounded-xl border p-6 tablet:grid-cols-2">
            <div className="flex min-w-0 flex-col items-start gap-3">
                <SiteText as="body-small" className="font-semibold">
                    What the model answers
                </SiteText>
                <div className="flex flex-wrap gap-2">
                    {answers.map((one) => (
                        <Button
                            key={one.request}
                            variant="outline"
                            size="xs"
                            onClick={() => run(one.script)}
                        >
                            {one.request}
                        </Button>
                    ))}
                </div>
                <Textarea
                    name="agent-script"
                    aria-label="Script"
                    value={script}
                    onChange={(event) => setScript(event.target.value)}
                    rows={4}
                    spellCheck={false}
                    className="w-full font-mono text-sm"
                />
                <div className="flex gap-2">
                    <Button size="sm" onClick={() => run(script)}>
                        Apply
                    </Button>
                    <Button size="sm" variant="ghost" onClick={undo}>
                        Undo
                    </Button>
                </div>
            </div>

            <div className="flex min-w-0 flex-col gap-3">
                <SiteText as="body-small" className="font-semibold">
                    The page
                </SiteText>
                {element}
                <div role="status" className="min-h-10 min-w-0">
                    {answer !== undefined && (
                        <pre
                            className={`font-mono text-xs wrap-anywhere whitespace-pre-wrap ${answer.isApplied ? "text-muted-foreground" : "text-danger-dark"}`}
                        >
                            {answer.text}
                        </pre>
                    )}
                </div>
            </div>
        </div>
    );
}
