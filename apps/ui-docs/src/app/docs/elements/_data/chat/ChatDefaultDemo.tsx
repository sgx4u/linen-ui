"use client";

import { useEffect, useState, type JSX } from "react";
import {
    ArrowUpRight,
    ChartColumn,
    ChevronDown,
    Lightbulb,
    ListChecks,
    Mail,
    RefreshCw,
    Sparkles,
    SquarePen,
    ThumbsDown,
    ThumbsUp,
    TrendingUp,
} from "lucide-react";
import { formatBytes } from "@sgx4u/number";

import { Agent, AgentReasoning, AgentTool } from "@/components/ui/agent";
import { AttachmentModule } from "@/components/ui/attachment-module";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart } from "@/components/ui/chart";
import {
    Chat,
    ChatEmpty,
    ChatFooter,
    ChatHeader,
    ChatMessages,
    ChatTurn,
} from "@/components/ui/chat";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Message,
    MessageAction,
    MessageBody,
    MessageContent,
    MessageCopy,
    MessageFooter,
} from "@/components/ui/message";
import {
    PromptInput,
    PromptInputActions,
    PromptInputAttach,
    PromptInputFiles,
    PromptInputSend,
    PromptInputText,
    type PromptInputMessageType,
} from "@/components/ui/prompt-input";

/** What the assistant can answer, by the kind of the answer. */
type TopicType = "progress" | "plan" | "email" | "ideas";

/** A question and, when its reply was stopped, the step it stopped at. */
type QuestionType = PromptInputMessageType & {
    readonly stoppedAt?: number | undefined;
};

/** A question before it has files. */
const NO_FILES: PromptInputMessageType["files"] = [];

const QUESTIONS: Readonly<Record<TopicType, string>> = {
    progress: "How did week one with linen-ui go?",
    plan: "Plan the next two weeks",
    email: "Write the update for the team",
    ideas: "How do we keep the app consistent?",
};

const SUGGESTIONS = [
    {
        topic: "progress",
        icon: ChartColumn,
        hint: "Components, pages and tests",
    },
    { topic: "plan", icon: ListChecks, hint: "Tasks with a date and an owner" },
    { topic: "email", icon: Mail, hint: "Short, and ready to send" },
    { topic: "ideas", icon: Lightbulb, hint: "Three things to try first" },
] as const;

const TOOLS: Readonly<Record<TopicType, readonly [string, string]>> = {
    progress: ["Read the changes of the week", "24 components, 7 days"],
    plan: ["Looked at the task board", "4 open tasks"],
    email: ["Read the last three updates", "Short, friendly, no jargon"],
    ideas: ["Checked the styles of 6 pages", "2 pages use raw colors"],
};

const REPLIES: Readonly<Record<TopicType, string>> = {
    progress: "It was a strong week. You added 24 components, 4 more than you planned, and Thursday alone brought in 7 of them while you built the settings pages.",
    plan: "You have 6 pages on the new components, so I put dark mode and keyboard checks before the last page. Here are the next two weeks:",
    email: "Here is a short update in the tone of your last three. Change the last line if somebody else sends it.",
    ideas: "2 of your 6 pages still use raw colors, so they look off in dark mode. The other four read the theme, so I would start there:",
};

const NUMBERS = [
    ["Components", "24", "+4"],
    ["Pages", "6", "+2"],
    ["Tests", "212", "+36"],
] as const;

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const ADDED = [2, 3, 4, 7, 4, 2, 2];

const TASKS = [
    ["Check every page in dark mode", "Agent", "Jan 6"],
    ["Test the forms by keyboard", "You", "Jan 9"],
    ["Update the Button and Dialog", "You", "Jan 13"],
    ["Move the last old page over", "Agent", "Jan 16"],
] as const;

const EMAIL = "Hi all,\n\nWhat a week. We added 24 components from linen-ui, 4 more than we planned. Thank you for every review and every kind reply.\n\nNext we check dark mode and the keyboard. The plan is on the board.\n\nThe Linen UI team";

const IDEAS = [
    ["Use the theme colors", "Set them once, as variables in globals.css."],
    ["Reach for a module first", "Ready-made arrangements of the elements."],
    ["Update often", "An update keeps the files you changed."],
] as const;

const MODELS = ["SGX4U Fast", "SGX4U Pro", "SGX4U Deep"];

/** Steps before the words of a reply: thinking, then the call of the tool. */
const WAIT = 24;

/** Finds the answer that fits a question best. */
function topicOf(question: string): TopicType {
    const words = question.toLowerCase();
    if (/plan|task|next/.test(words)) return "plan";
    if (/mail|write|update/.test(words)) return "email";
    if (/keep|idea|how do/.test(words)) return "ideas";

    return "progress";
}

/** Shows what comes with the words of a reply: numbers, tasks or a text. */
function ReplyDetails({
    topic,
}: {
    /** What the reply is about. */
    readonly topic: TopicType;
}): JSX.Element {
    if (topic === "progress") {
        return (
            <div className="overflow-hidden rounded-xl border">
                <dl className="grid grid-cols-[max-content_1fr_1fr] divide-x divide-border border-b @md:grid-cols-3">
                    {NUMBERS.map(([label, value, change]) => (
                        <div key={label} className="p-3">
                            <dt className="text-xs text-muted-foreground">
                                {label}
                            </dt>
                            <dd className="flex flex-wrap items-baseline gap-x-2">
                                <span className="text-2xl font-semibold tabular-nums">
                                    {value}
                                </span>
                                <span className="text-xs text-success-dark tabular-nums">
                                    {change}
                                </span>
                            </dd>
                        </div>
                    ))}
                </dl>
                <div className="p-3">
                    <BarChart
                        label="Components added by day"
                        labels={DAYS}
                        series={[{ name: "Components", values: ADDED }]}
                        height={120}
                    />
                </div>
            </div>
        );
    }
    if (topic === "plan") {
        return (
            <ul className="divide-y divide-border rounded-xl border text-sm">
                {TASKS.map(([task, owner, date], index) => (
                    <li key={task} className="flex items-center gap-2 p-3">
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted-accent text-xs tabular-nums">
                            {index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                            {task}
                            <span className="block text-xs text-muted-foreground">
                                {owner}
                            </span>
                        </span>
                        <Badge variant="outline">{date}</Badge>
                    </li>
                ))}
            </ul>
        );
    }
    if (topic === "email") {
        return (
            <div className="overflow-hidden rounded-xl border text-sm">
                <div className="flex items-center gap-2 border-b py-1.5 ps-3 pe-2">
                    <Mail
                        className="size-4 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <span className="flex-1 font-medium">
                        Our first week in short
                    </span>
                    <MessageCopy text={EMAIL} label="Copy the mail" />
                </div>
                <p className="p-3 whitespace-pre-line">{EMAIL}</p>
            </div>
        );
    }

    return (
        <ol className="flex flex-col gap-2 text-sm">
            {IDEAS.map(([idea, reason], index) => (
                <li key={idea} className="flex gap-2">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted-accent text-xs font-medium tabular-nums">
                        {index + 1}
                    </span>
                    <span>
                        <span className="font-medium">{idea}</span>
                        <span className="block text-muted-foreground">
                            {reason}
                        </span>
                    </span>
                </li>
            ))}
        </ol>
    );
}

/** Shows the buttons under a reply that has ended. */
function ReplyActions({
    text,
    onRetry,
}: {
    /** The words to copy. */
    readonly text: string;
    /** Writes the reply again. Only the last one can be. */
    readonly onRetry: (() => void) | undefined;
}): JSX.Element {
    const [rating, setRating] = useState<"good" | "bad">();

    return (
        <MessageFooter className="-ms-1.5">
            <MessageCopy text={text} />
            <MessageAction
                label="Good answer"
                pressed={rating === "good"}
                onClick={() => {
                    setRating(rating === "good" ? undefined : "good");
                }}
            >
                <ThumbsUp />
            </MessageAction>
            <MessageAction
                label="Bad answer"
                pressed={rating === "bad"}
                onClick={() => {
                    setRating(rating === "bad" ? undefined : "bad");
                }}
            >
                <ThumbsDown />
            </MessageAction>
            {onRetry !== undefined && (
                <MessageAction label="Try again" onClick={onRetry}>
                    <RefreshCw />
                </MessageAction>
            )}
        </MessageFooter>
    );
}

export function ChatDefaultDemo(): JSX.Element {
    const [questions, setQuestions] = useState<readonly QuestionType[]>([
        { text: QUESTIONS.progress, files: NO_FILES },
    ]);
    const [model, setModel] = useState("SGX4U Pro");
    // How far the last reply is, in steps of 50 milliseconds. It starts whole.
    const [step, setStep] = useState(Infinity);
    const last = questions.at(-1);
    const lastTopic = topicOf(last?.text ?? "");
    const end = WAIT + REPLIES[lastTopic].split(" ").length;
    const isBusy =
        last !== undefined && last.stoppedAt === undefined && step < end;

    useEffect(() => {
        if (!isBusy) return undefined;

        const timer = setTimeout(() => {
            setStep(step + 1);
        }, 50);

        return () => {
            clearTimeout(timer);
        };
    }, [isBusy, step]);

    /** Asks something, which starts a reply. */
    const ask = (text: string, files = NO_FILES): void => {
        setQuestions([...questions, { text, files }]);
        setStep(0);
    };

    /** Ends the last reply at a step. With none, it is no longer stopped. */
    const stopAt = (stoppedAt?: number): void => {
        setQuestions(
            questions.map((question) =>
                question === last ? { ...question, stoppedAt } : question,
            ),
        );
    };

    return (
        <Chat
            label="SGX4U"
            className="h-190 w-full max-w-2xl overflow-hidden rounded-xl border bg-background shadow-sm"
        >
            <ChatHeader>
                <div className="flex min-w-0 items-center gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                        <Sparkles className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                        <div className="truncate">Project review</div>
                        <div className="truncate text-xs font-normal text-muted-foreground">
                            SGX4U reads your code and task board
                        </div>
                    </div>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    focusableWhenDisabled
                    disabled={questions.length === 0}
                    onClick={() => {
                        setQuestions([]);
                    }}
                >
                    <SquarePen aria-hidden="true" />
                    New chat
                </Button>
            </ChatHeader>
            <ChatMessages busy={isBusy}>
                {questions.length === 0 && (
                    <ChatEmpty>
                        <span className="flex size-12 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm">
                            <Sparkles className="size-6" aria-hidden="true" />
                        </span>
                        <div>
                            <div className="text-lg font-semibold text-foreground">
                                Welcome to Linen UI
                            </div>
                            What do you want to work on today?
                        </div>
                        <div className="mt-3 grid w-full gap-4 @md:grid-cols-2">
                            {SUGGESTIONS.map(({ topic, icon: Icon, hint }) => (
                                <button
                                    key={topic}
                                    type="button"
                                    className="flex cursor-pointer items-start gap-1.5 rounded-xl border p-3 text-start transition-colors hover:bg-muted-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                    onClick={() => {
                                        ask(QUESTIONS[topic]);
                                    }}
                                >
                                    <Icon
                                        className="mt-0.5 size-4 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        <span className="block font-medium text-foreground">
                                            {QUESTIONS[topic]}
                                        </span>
                                        <span className="text-xs">{hint}</span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    </ChatEmpty>
                )}
                {questions.map(({ text, files, stoppedAt }, index) => {
                    const isLast = index === questions.length - 1;
                    const isStopped = stoppedAt !== undefined;
                    const at = stoppedAt ?? (isLast ? step : Infinity);
                    const topic = topicOf(text);
                    const words = REPLIES[topic].split(" ");
                    const written = words
                        .slice(0, Math.max(0, at - WAIT))
                        .join(" ");
                    const isWhole = at >= WAIT + words.length;
                    const [tool, result] = TOOLS[topic];

                    return (
                        <ChatTurn key={index}>
                            <Message align="end">
                                <MessageBody>
                                    {text.trim() !== "" && (
                                        <MessageContent>{text}</MessageContent>
                                    )}
                                    {files.map(({ name, size }, at) => (
                                        <AttachmentModule
                                            key={at}
                                            title={name}
                                            description={formatBytes(size)}
                                            className="w-72 self-end"
                                        />
                                    ))}
                                </MessageBody>
                            </Message>
                            <Agent>
                                <AgentReasoning
                                    running={at < WAIT / 2 && !isStopped}
                                    duration={at < WAIT / 2 ? undefined : 2000}
                                >
                                    The project and the task board answer this.
                                    I read them first, then keep the reply
                                    short.
                                </AgentReasoning>
                                {at >= WAIT / 2 && (
                                    <AgentTool
                                        icon={<TrendingUp />}
                                        title={tool}
                                        {...(at >= WAIT
                                            ? { state: "done" }
                                            : isStopped
                                              ? {
                                                    state: "denied",
                                                    description: "Stopped",
                                                }
                                              : { state: "running" })}
                                        output={at < WAIT ? undefined : result}
                                    />
                                )}
                            </Agent>
                            {at > WAIT && (
                                <Message>
                                    <MessageBody className="w-full gap-3">
                                        <MessageContent
                                            variant="ghost"
                                            className="max-w-none py-0"
                                        >
                                            {written}
                                        </MessageContent>
                                        {isWhole && (
                                            <ReplyDetails topic={topic} />
                                        )}
                                        {(isWhole || isStopped) && (
                                            <ReplyActions
                                                text={written}
                                                onRetry={
                                                    isLast
                                                        ? () => {
                                                              stopAt();
                                                              setStep(0);
                                                          }
                                                        : undefined
                                                }
                                            />
                                        )}
                                    </MessageBody>
                                </Message>
                            )}
                            {isLast && !isBusy && (
                                <div className="flex flex-wrap gap-2">
                                    {SUGGESTIONS.filter(
                                        (one) =>
                                            !questions
                                                .map((it) => topicOf(it.text))
                                                .includes(one.topic),
                                    )
                                        .slice(0, 2)
                                        .map((one) => (
                                            <Button
                                                key={one.topic}
                                                variant="outline"
                                                size="sm"
                                                className="rounded-full border"
                                                onClick={() => {
                                                    ask(QUESTIONS[one.topic]);
                                                }}
                                            >
                                                {QUESTIONS[one.topic]}
                                                <ArrowUpRight aria-hidden="true" />
                                            </Button>
                                        ))}
                                </div>
                            )}
                        </ChatTurn>
                    );
                })}
            </ChatMessages>
            <ChatFooter className="pb-3">
                <PromptInput
                    status={isBusy ? "streaming" : "ready"}
                    onSend={({ text, files }) => {
                        ask(text, files);
                    }}
                    onStop={() => {
                        stopAt(step);
                    }}
                >
                    <PromptInputFiles />
                    <PromptInputText placeholder="Ask SGX4U anything" />
                    <PromptInputActions>
                        <PromptInputAttach />
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                size="sm"
                                variant="ghost"
                                className="ms-auto text-muted-foreground"
                            >
                                {model}
                                <ChevronDown aria-hidden="true" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuRadioGroup
                                    label="Model"
                                    value={model}
                                    onValueChange={setModel}
                                >
                                    {MODELS.map((name) => (
                                        <DropdownMenuRadioItem
                                            key={name}
                                            value={name}
                                        >
                                            {name}
                                        </DropdownMenuRadioItem>
                                    ))}
                                </DropdownMenuRadioGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <PromptInputSend className="ms-0" />
                    </PromptInputActions>
                </PromptInput>
                <p className="mt-1.5 text-center text-xs text-muted-foreground">
                    SGX4U can make mistakes. Check what matters.
                </p>
            </ChatFooter>
        </Chat>
    );
}
