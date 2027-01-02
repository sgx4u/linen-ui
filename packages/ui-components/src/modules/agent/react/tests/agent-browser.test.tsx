import { act, createRef, type ReactNode } from "react";
import { beforeAll, expect, test, vi } from "vitest";
import { CodeBlock } from "../../../../elements/code-block/react/code-block.js";
import { readsFromLeft } from "../../../../tests/reads-from-left.js";
import { mount } from "../../../../tests/mount.js";
import {
    Agent,
    AgentPlan,
    AgentQueue,
    AgentReasoning,
    AgentSources,
    AgentSteps,
    AgentSubagent,
    AgentTask,
} from "../agent.js";
import {
    AgentStackTrace,
    AgentTerminal,
    AgentTestResults,
} from "../agent-output.js";
import { AgentLineModule } from "../agent-line-module.js";
import {
    AgentConfirmation,
    AgentTool,
    type AgentToolPropsType,
} from "../agent-tool.js";

// A CodeBlock loads its theme once, and the next drawing would wait for it.
beforeAll(async () => {
    await act(async () => {
        mount(<CodeBlock code="" />);
        await Promise.resolve();
    });
    await vi.waitFor(() => {
        expect(
            document.querySelectorAll('style[data-href*="code-theme"]'),
        ).toHaveLength(2);
    });
});

/** Mounts Parts in an Agent and gives its lines. */
function drawn(children: ReactNode) {
    const { host, redraw } = mount(<Agent>{children}</Agent>);

    return {
        host,
        redraw: (next: ReactNode) => {
            redraw(<Agent>{next}</Agent>);
        },
        /** The words of each line that opens. */
        triggers: () =>
            [...host.querySelectorAll("button[aria-expanded]")].map(
                (button) => button.textContent,
            ),
        /** Whether the first line that opens is open. */
        isOpen: () =>
            host
                .querySelector("[aria-expanded]")
                ?.getAttribute("aria-expanded"),
    };
}

test("reasoning is open while the model thinks", () => {
    const { host, redraw, triggers, isOpen } = drawn(
        <AgentReasoning running />,
    );
    expect(host.textContent).toBe("Thinking");
    expect(triggers()).toEqual([]);

    redraw(<AgentReasoning running>First</AgentReasoning>);
    expect(isOpen()).toBe("true");

    redraw(<AgentReasoning running title="About the tests" />);
    expect(host.textContent).toBe("About the tests, running");

    redraw(<AgentReasoning duration={4200}>First</AgentReasoning>);
    expect(triggers()).toEqual(["Thought4s"]);
    expect(isOpen()).toBe("false");
});

test("steps sum themselves up", () => {
    const { host, redraw, triggers, isOpen } = drawn(
        <AgentSteps
            items={[{ title: "Read" }, { title: "Run", status: "running" }]}
        />,
    );
    expect(triggers()).toEqual(["Working"]);
    expect(isOpen()).toBe("true");

    redraw(<AgentSteps items={[{ title: "Read" }]} />);
    expect(triggers()).toEqual(["Worked in 1 step"]);

    redraw(<AgentSteps title="Researched" items={[{ title: "Read" }]} />);
    expect(triggers()).toEqual(["Researched"]);

    redraw(
        <AgentSteps
            title="Research"
            items={[
                { title: "Read", items: [{ title: "Open", status: "error" }] },
                { title: "Write", status: "running", icon: <i /> },
            ]}
        />,
    );
    expect(triggers()).toEqual(["Research, running", "Read, done"]);
    act(() => {
        host.querySelector<HTMLElement>("li li button")?.click();
    });
    expect(
        [...host.querySelectorAll("li li li, li li:last-child")].map(
            (step) => step.textContent,
        ),
    ).toEqual(["Open, failed", "Write, running"]);
});

test("a plan counts what is done, and says the state of each step", () => {
    const { host, redraw, triggers } = drawn(
        <AgentPlan
            description="In three days"
            items={[{ title: "Tokens" }, { title: "Tests", status: "pending" }]}
        />,
    );
    expect(triggers()).toEqual(["Plan1 of 2 done"]);
    expect(host.textContent).toContain("In three days");
    expect(
        [...host.querySelectorAll("li li")].map((step) => step.textContent),
    ).toEqual(["Tokens, done", "Tests, pending"]);

    redraw(<AgentPlan title="Dark mode" items={[]} />);
    // With nothing in it there is nothing to open.
    expect(triggers()).toEqual([]);
    expect(host.textContent).toBe("Dark mode0 of 0 done");
});

test("a queue has a line for what waits and one for what is done", () => {
    const { redraw, triggers } = drawn(
        <AgentQueue
            items={[{ title: "Header" }, { title: "Docs", status: "pending" }]}
        />,
    );
    expect(triggers()).toEqual(["1 to do", "1 completed"]);

    redraw(<AgentQueue icon={<i />} items={[{ title: "Header" }]} />);
    expect(triggers()).toEqual(["1 completed"]);
    redraw(
        <AgentQueue icon={<i />} items={[{ title: "A", status: "error" }]} />,
    );
    expect(triggers()).toEqual(["1 to do"]);
});

test("a task holds Parts of its own", () => {
    const { host, redraw, triggers, isOpen } = drawn(
        <AgentTask title="Update the header" icon={<i />} running>
            <AgentTool title="Read header.tsx" />
        </AgentTask>,
    );
    expect(isOpen()).toBe("true");
    expect(triggers()).toEqual(["Update the header, running"]);
    expect(host.querySelector("li li")?.textContent).toBe("Read header.tsx");

    redraw(<AgentTask title="Update the header" failed />);
    expect(host.querySelector("li")?.dataset["status"]).toBe("error");
    expect(host.textContent).toBe("Update the header, failed");
    redraw(<AgentTask title="Update the header" />);
    expect(host.querySelector("li")?.dataset["status"]).toBe("done");
    expect(host.textContent).toBe("Update the header");
});

test("sources are links to pages, each once", () => {
    const { host, triggers } = drawn(
        <AgentSources
            sources={[
                { url: "https://react.dev", title: "React" },
                { url: "https://www.w3.org/TR/" },
                { url: "https://react.dev", title: "Again" },
                { url: "docs/a.md" },
                { url: "mailto:hi@example.com" },
            ]}
        />,
    );

    expect(triggers()).toEqual(["Used 4 sources"]);
    expect(
        [...host.querySelectorAll("a")].map((link) => link.textContent),
    ).toEqual([
        "React(opens in a new tab)",
        "w3.org(opens in a new tab)",
        "docs/a.md(opens in a new tab)",
        "mailto:hi@example.com(opens in a new tab)",
    ]);
});

test("a subagent says what it was asked and gave back", () => {
    const { host, redraw, triggers } = drawn(
        <AgentSubagent
            title="Review"
            task="Look for bugs."
            model="Sonnet"
            toolCount={2}
            duration={62_000}
            result="None found."
        >
            <AgentTool title="Read login.tsx" />
        </AgentSubagent>,
    );
    expect(triggers()).toEqual(["Review1m 2s"]);
    expect(host.querySelector("[data-slot=trace-content]")?.textContent).toBe("Sonnet2 tool callsTaskLook for bugs.Read login.tsxOutputNone found.");

    redraw(<AgentSubagent title="Review" running />);
    expect(host.querySelector("li")?.dataset["status"]).toBe("running");
    expect(host.textContent).toBe("Review, running");
    redraw(<AgentSubagent title="Review" failed result="Timed out" />);
    expect(triggers()).toEqual(["Review, failed"]);
    expect(
        host.querySelector(".text-danger-dark .text-danger-dark, div.text-danger-dark")
            ?.textContent,
    ).toBe("Timed out");
});

test.each([
    [{ state: "input" }, "RunPreparing"],
    [{ state: "approval" }, "RunWaiting for approval"],
    [{ state: "denied" }, "RunDenied"],
    [{ state: "done" }, "Run"],
    [{ state: "done", description: "3 results" }, "Run3 results"],
    [{ state: "running" }, "Run, running"],
    [{ state: "running", description: "3s" }, "Run, running3s"],
    [{ state: "error" }, "RunFailed"],
    [{ state: "error", description: "3s" }, "Run, Failed3s"],
] as const)("a tool with %j says %j", (props, words) => {
    expect(drawn(<AgentTool title="Run" {...props} />).host.textContent).toBe(
        words,
    );
});

test("a tool shows text, data and elements it was given and gave back", () => {
    const { host, redraw } = drawn(
        <AgentTool title="Search" input={{ query: "a" }} output="3 results" />,
    );
    const shown = () =>
        [...host.querySelectorAll("pre")].map((block) => block.textContent);
    expect(shown()).toEqual(['{\n  "query": "a"\n}', "3 results"]);
    // Data has the colors of JSON, and a text those of its language.
    expect(host.querySelector(".code-property")?.textContent).toBe('"query"');
    redraw(<AgentTool title="Read" output="const a = 1;" language="ts" />);
    expect(host.querySelector(".code-keyword")?.textContent).toBe("const");
    const names = [...host.querySelectorAll("[role=region]")];
    expect(names.map((name) => name.getAttribute("aria-label"))).toEqual([
        "Output",
    ]);

    const props: AgentToolPropsType = { title: "Search", state: "error" };
    redraw(<AgentTool {...props} output={<b>3</b>} error="No network" />);
    expect(host.querySelector("b")).not.toBeNull();
    expect(host.textContent).toContain("No network");
});

test("a question takes one answer and becomes a line that has the focus", () => {
    const onAnswer = vi.fn();
    const { host, redraw } = drawn(
        <AgentConfirmation
            title="Delete 3 files?"
            description="a, b and c"
            danger
            onAnswer={onAnswer}
        />,
    );
    const group = host.querySelector("[role=group]");
    const name = group?.getAttribute("aria-labelledby") ?? "";
    expect(document.getElementById(name)?.textContent).toBe("Delete 3 files?");

    for (const button of host.querySelectorAll("button")) {
        act(() => {
            button.click();
        });
    }
    expect(onAnswer.mock.calls).toEqual([[false], [true]]);

    redraw(
        <AgentConfirmation
            title="Delete 3 files?"
            answer="approved"
            onAnswer={onAnswer}
        />,
    );
    expect(host.textContent).toBe("Delete 3 files?Approved");
    expect(document.activeElement).toBe(host.querySelector("li"));

    redraw(
        <AgentConfirmation
            title="Delete?"
            answer="denied"
            onAnswer={onAnswer}
        />,
    );
    expect(host.textContent).toBe("Delete?Denied");
    redraw(<AgentConfirmation title="Go?" icon={<i />} onAnswer={onAnswer} />);
    expect(host.querySelector("i")).not.toBeNull();
});

test("a command shows its output with colors, and how it failed", () => {
    const { host, redraw, triggers, isOpen } = drawn(
        <AgentTerminal
            command="pnpm test"
            running
            output={
                "\u001B[91mfail\u001B[0m \u001B[1;3;4;38;5;208mwarn\u001B[0m \u001B[2;9mold\u001B[0m"
            }
        />,
    );
    expect(isOpen()).toBe("true");
    expect(triggers()).toEqual(["pnpm test, running"]);
    const [red, , orange, , old] =
        host.querySelectorAll<HTMLElement>("pre span");
    expect(red?.style.color).toBe("var(--color-danger-dark)");
    expect(orange?.style.color).toBe("rgb(255, 135, 0)");
    expect(orange?.style.fontWeight).toBe("600");
    expect(orange?.style.textDecoration).toBe("underline");
    expect(old?.style.textDecoration).toBe("line-through");

    redraw(<AgentTerminal command="pnpm test" output="No" exitCode={1} />);
    expect(triggers()).toEqual(["pnpm testexit code 1"]);
    redraw(<AgentTerminal command="pnpm test" output="" exitCode={0} />);
    expect(triggers()).toEqual([]);
    expect(host.querySelector("li")?.dataset["status"]).toBe("done");
});

test("a stack trace puts the frames of packages together", () => {
    const { host, redraw, triggers } = drawn(
        <AgentStackTrace
            trace={[
                "Error: No",
                "see above",
                "    at load (src/a.ts:3:9)",
                "    at src/b.ts:4:1",
                "    at run (node_modules/x/node_modules/y/a.js:1:2)",
                "    at map (<anonymous>)",
            ].join("\n")}
            frameHref={({ file, line }) =>
                file === "src/a.ts" ? `editor://${file}:${line}` : undefined
            }
        />,
    );

    expect(triggers()).toEqual(["Error: No", "2 frames of packages"]);
    expect(host.textContent).toContain("see above");
    expect(host.querySelector("a")?.getAttribute("href")).toBe("editor://src/a.ts:3");
    expect(
        [...host.querySelectorAll("[dir=ltr]")].map((line) => line.textContent),
    ).toEqual([
        "load src/a.ts:3:9",
        "src/b.ts:4:1",
        "run node_modules/x/node_modules/y/a.js:1:2",
        "map <anonymous>",
    ]);

    redraw(<AgentStackTrace trace="Error: No" />);
    expect(triggers()).toEqual([]);
    expect(host.textContent).toContain("Error: No");
});

test("tests are counted, and those that failed are open", () => {
    const suites = [
        {
            title: "cart",
            tests: [
                { title: "adds", status: "passed", duration: 4.2 },
                { title: "sells", status: "failed", error: "1 is not 2" },
            ],
        },
        { title: "user", tests: [{ title: "logs in", status: "skipped" }] },
    ] as const;
    const { host, redraw, triggers } = drawn(
        <AgentTestResults suites={suites} />,
    );
    expect(triggers()).toEqual([
        "1 failed, 1 passed, 1 skipped",
        "cart1 failed, 1 passed",
        "sells, failed",
        "user1 skipped",
    ]);
    expect(host.querySelector("pre")?.textContent).toBe("1 is not 2");
    expect(host.textContent).toContain("adds, done4ms");
    expect(
        [...host.querySelectorAll("button[aria-expanded]")].map((button) =>
            button.getAttribute("aria-expanded"),
        ),
    ).toEqual(["true", "true", "true", "false"]);

    redraw(
        <AgentTestResults
            title="Unit"
            suites={[
                { title: "a", tests: [{ title: "b", status: "running" }] },
            ]}
        />,
    );
    expect(triggers()[0]).toBe("Unit, running");
    redraw(
        <AgentTestResults
            suites={[
                {
                    title: "a",
                    tests: [
                        { title: "b", status: "running" },
                        { title: "c", status: "passed" },
                    ],
                },
            ]}
        />,
    );
    expect(triggers()[0]).toBe("Running tests1 passed");
});

test("the words can be in another language", () => {
    const { host } = mount(
        <Agent labels={{ thinking: "Denkt nach" }}>
            <AgentReasoning running />
            <AgentReasoning />
        </Agent>,
    );

    expect(host.textContent).toBe("Denkt nachThought");
});

test("its words reach every link and the button of a command", () => {
    const step = { title: "Docs", href: "https://react.dev" };
    const { host } = mount(
        <Agent labels={{ newTab: "(neuer Tab)", scrollToEnd: "Zum Ende" }}>
            <AgentSteps running items={[step]} />
            <AgentPlan items={[step]} />
            <AgentQueue items={[step, { ...step, status: "pending" }]} />
            <AgentSources sources={[{ url: "https://react.dev" }]} />
            <AgentTerminal command="pnpm test" output="12 passed" />
        </Agent>,
    );

    expect(
        [...host.querySelectorAll("a")].map((link) =>
            link.textContent.endsWith("(neuer Tab)"),
        ),
    ).toEqual([true, true, true, true, true]);
    expect(host.querySelector("[aria-label='Zum Ende']")).not.toBeNull();
    expect(host.querySelector("[aria-label='Scroll to the end']")).toBeNull();
});

test.each([
    [0.2, "0ms"],
    [999.4, "999ms"],
    [999.6, "1s"],
    [1600, "2s"],
])("a duration of %d milliseconds is %s", (duration, words) => {
    const { host } = drawn(<AgentReasoning duration={duration} />);

    expect(host.textContent).toBe(`Thought${words}`);
});

test("a source with an empty title is named by its site", () => {
    const { host } = drawn(
        <AgentSources sources={[{ url: "https://react.dev", title: "" }]} />,
    );

    expect(host.querySelector("a")?.textContent).toBe("react.dev(opens in a new tab)");
});

test("steps, a command and a stack trace say that they failed", () => {
    const { host, redraw, triggers } = drawn(
        <AgentSteps items={[{ title: "Build", status: "error" }]} />,
    );
    const status = () => host.querySelector("li")?.dataset["status"];
    expect(status()).toBe("error");
    expect(triggers()).toEqual(["Worked in 1 step, failed"]);
    redraw(
        <AgentSteps
            failed
            items={[
                { title: "Build", status: "error" },
                { title: "Deploy", status: "pending" },
            ]}
        />,
    );
    act(() => {
        host.querySelector("button")?.click();
    });
    expect(
        [...host.querySelectorAll("li li")].map((step) => step.textContent),
    ).toEqual(["Build, failed", "Deploy, pending"]);

    redraw(<AgentTerminal command="pnpm test" output="Killed" failed />);
    expect(status()).toBe("error");
    expect(triggers()).toEqual(["pnpm test, failed"]);

    // Firefox and Safari write no message.
    redraw(<AgentStackTrace trace="load@src/a.ts:3:9" />);
    expect(triggers()).toEqual(["Stack trace"]);
    redraw(<AgentStackTrace title="Sign in" trace="load@src/a.ts:3:9" />);
    expect(triggers()).toEqual(["Sign in, failed"]);
});

test("a queue and a question take the Props of their line", () => {
    const ref = createRef<HTMLLIElement>();
    const { host } = drawn(
        <>
            <AgentQueue className="mine" items={[{ title: "Fix it" }]} />
            <AgentConfirmation ref={ref} title="Run it?" onAnswer={() => {}} />
        </>,
    );

    expect(host.querySelectorAll(".mine")).toHaveLength(1);
    expect(ref.current?.textContent).toContain("Run it?");
});

test("a line with nothing under it does not open", () => {
    const { host } = mount(
        <Agent>
            <AgentReasoning>{false}</AgentReasoning>
            <AgentTask title="Task">{false}</AgentTask>
            <AgentSources sources={[]} />
            <AgentSubagent title="Reviewed it" />
        </Agent>,
    );

    expect(host.querySelectorAll("button")).toHaveLength(0);
});

test("with no tests it says so, and is not done", () => {
    const { host, redraw } = drawn(<AgentTestResults suites={[]} />);
    expect(host.textContent).toBe("No tests");
    expect(host.querySelector("li")?.dataset["status"]).toBe("pending");

    redraw(<AgentTestResults suites={[{ title: "cart", tests: [] }]} />);
    const suite = host.querySelector<HTMLElement>("li li");
    expect(suite?.textContent).toBe("cartNo tests");
    expect(suite?.dataset["status"]).toBe("pending");
});

test("what a program wrote has names for its elements", () => {
    const { host } = drawn(
        <>
            <AgentTerminal command="pnpm test" output="12 passed" />
            <AgentStackTrace
                trace={"Error: No\n    at load (src/a.ts:3:9)"}
                frameHref={({ file }) => file}
            />
        </>,
    );
    for (const element of host.querySelectorAll("li, pre, a, code")) {
        expect(element.hasAttribute("data-slot")).toBe(true);
    }
    expect(host.querySelectorAll("li, pre, a, code")).toHaveLength(6);
});

test("the ref of a question stays the same while it is drawn again", () => {
    const ref = vi.fn();
    const { redraw } = drawn(
        <AgentConfirmation ref={ref} title="Run it?" onAnswer={() => {}} />,
    );
    redraw(<AgentConfirmation ref={ref} title="Run?" onAnswer={() => {}} />);

    expect(ref).toHaveBeenCalledOnce();
});

test.each([
    ["running", undefined, ["done", "running"]],
    ["error", undefined, ["done", "error"]],
    ["done", undefined, ["done", "done"]],
    ["running", 0, ["running", "pending"]],
] as const)(
    "the steps of a line that is %s, with %s completed, are %j",
    (status, completed, states) => {
        const { host } = drawn(
            <AgentLineModule
                kind="steps"
                status={status}
                items={["Read", "Write"]}
                completed={completed}
            />,
        );

        expect(
            [...host.querySelectorAll<HTMLElement>("li li")].map(
                (step) => step.dataset["status"],
            ),
        ).toEqual(states);
        expect(host.querySelector("li")?.dataset["status"]).toBe(status);
    },
);

test.each([
    ["tool", "Used a tool"],
    ["task", "Task"],
    ["subagent", "Subagent"],
    ["terminal", "Command"],
] as const)("a %s without a title is named %s", (kind, name) => {
    const { triggers } = drawn(
        <AgentLineModule kind={kind} output="12 passed">
            {kind === "task" && "Read it"}
        </AgentLineModule>,
    );

    expect(triggers()).toEqual([name]);
});

test.each([
    ["reasoning", { output: "OUT" }, "MineOUT"],
    ["steps", { items: ["Read"] }, "MineRead, done"],
    ["plan", { items: ["Read"] }, "Mine1 of 1 doneRead, done"],
    ["task", {}, "Mine"],
    [
        "sources",
        { urls: ["https://react.dev"] },
        "Minereact.dev(opens in a new tab)",
    ],
    ["subagent", {}, "Mine"],
    ["terminal", {}, "Mine"],
    [
        "stack-trace",
        { output: "Error: No\nsee above" },
        "Mine, failedError: No\nsee above",
    ],
    [
        "stack-trace",
        { output: "load@src/a.ts:3:9" },
        "Mine, failedload src/a.ts:3:9",
    ],
    ["stack-trace", {}, "Mine"],
    ["tool", {}, "Mine"],
] as const)(
    "a line of the kind %s with %j shows its title",
    (kind, props, words) => {
        const { host } = drawn(
            <AgentLineModule kind={kind} title="Mine" {...props} />,
        );

        expect(host.textContent).toBe(words);
    },
);

test("steps with a status and nothing in them yet show it", () => {
    const { host, redraw } = drawn(
        <AgentLineModule kind="steps" status="running" />,
    );
    const status = () => host.querySelector("li")?.dataset["status"];
    expect(host.textContent).toBe("Working");
    expect(status()).toBe("running");

    redraw(<AgentLineModule kind="steps" status="error" />);
    expect(status()).toBe("error");
});

test("a stack trace with no title and no output has the words of its kind, and a trace in the title is read", () => {
    const { host, redraw, triggers } = drawn(
        <AgentLineModule kind="stack-trace" />,
    );
    expect(host.textContent).toBe("Stack trace");

    redraw(
        <AgentLineModule
            kind="stack-trace"
            title={"Error: No\n    at load (src/a.ts:3:9)"}
        />,
    );
    expect(triggers()).toEqual(["Error: No"]);
});

test("a line of the kind queue has its own words in place of the title", () => {
    const { triggers } = drawn(
        <AgentLineModule
            kind="queue"
            title="Mine"
            status="running"
            items={["Read", "Write"]}
        />,
    );

    expect(triggers()).toEqual(["1 to do", "1 completed"]);
});

test("a line of a tool that failed shows its output as the error", () => {
    const { host } = drawn(
        <AgentLineModule title="Read" status="error" output="No network" />,
    );

    expect(host.querySelector("li")?.dataset["status"]).toBe("error");
    expect(host.textContent).toContain("No network");
});

test("a default that is passed as undefined is the same as none", () => {
    const { host } = drawn(
        <>
            <AgentPlan items={[{ title: "Read" }]} defaultOpen={undefined} />
            <AgentQueue
                items={[{ title: "Write", status: "pending" }]}
                defaultOpen={undefined}
            />
            <AgentTestResults
                defaultOpen={undefined}
                suites={[
                    {
                        title: "cart",
                        tests: [{ title: "adds", status: "failed" }],
                    },
                ]}
            />
        </>,
    );

    expect(
        [...host.querySelectorAll("[data-slot=agent] > li")].map((line) =>
            line
                .querySelector("[aria-expanded]")
                ?.getAttribute("aria-expanded"),
        ),
    ).toEqual(["true", "true", "true"]);
});

test("a title React draws nothing for is the same as none", () => {
    const { host, triggers } = drawn(
        <>
            <AgentReasoning title="" running>
                First
            </AgentReasoning>
            <AgentSteps title={false} items={[{ title: "Read" }]} />
            <AgentPlan title="" items={[{ title: "Read" }]} />
            <AgentSources title="" sources={[{ url: "https://react.dev" }]} />
            <AgentStackTrace title={null} trace={"Error: No\nsee above"} />
            <AgentTestResults title="" suites={[]} />
        </>,
    );

    expect(triggers()).toEqual([
        "Thinking",
        "Worked in 1 step",
        "Plan1 of 1 done",
        "Used 1 source",
        "Error: No",
    ]);
    expect(
        host.querySelectorAll("[data-slot=trace-content]")[4]?.textContent,
    ).toBe("see above");
    expect(host.textContent.endsWith("No tests")).toBe(true);
});

test("a question is pending until it has an answer", () => {
    const { host, redraw } = drawn(
        <AgentConfirmation title="Run it?" onAnswer={() => {}} />,
    );
    const status = () => host.querySelector("li")?.dataset["status"];
    expect(status()).toBe("pending");

    redraw(
        <AgentConfirmation
            title="Run it?"
            answer="approved"
            onAnswer={() => {}}
        />,
    );
    expect(status()).toBe("done");
    redraw(
        <AgentConfirmation
            title="Run it?"
            answer="denied"
            onAnswer={() => {}}
        />,
    );
    expect(status()).toBe("pending");
});

test("a description React draws nothing for is the same as none", () => {
    const { host } = drawn(
        <>
            <AgentTool title="Remove" state="denied" description={false} />
            <AgentSubagent title="Review" description="" duration={3000} />
        </>,
    );

    expect(
        [...host.querySelectorAll("[data-slot=agent] > li")].map(
            (line) => line.textContent,
        ),
    ).toEqual(["RemoveDenied", "Review3s"]);
});

test("a file whose tests run says so, and so does a step inside one that is done", () => {
    const { redraw, triggers, host } = drawn(
        <AgentTestResults
            suites={[
                {
                    title: "cart",
                    tests: [
                        { title: "adds", status: "passed" },
                        { title: "sells", status: "running" },
                    ],
                },
            ]}
        />,
    );
    // The icon of a line that runs has words too, which are hidden.
    expect(triggers()[1]).toContain("cart, running1 passed");

    redraw(
        <AgentQueue
            items={[
                {
                    title: "Header",
                    items: [{ title: "Move it", status: "error" }],
                },
            ]}
        />,
    );
    expect(triggers()).toEqual(["1 completed", "Header"]);
    expect(host.querySelector("li li li")?.textContent).toBe("Move it, failed");
});

test("in a page read right to left the address of a source starts with its slash", () => {
    const { host } = mount(
        <Agent dir="rtl">
            <AgentSources defaultOpen sources={[{ url: "/docs" }]} />
        </Agent>,
    );

    expect(readsFromLeft(host, "/docs")).toBe(true);
});

test("a skipped test is said to be skipped, also in another language", () => {
    const suites = [
        { title: "user", tests: [{ title: "logs in", status: "skipped" }] },
    ] as const;
    const { host, redraw } = mount(
        <Agent>
            <AgentTestResults defaultOpen suites={suites} />
        </Agent>,
    );
    expect(host.textContent).toContain("logs in, skipped");
    expect(host.textContent).not.toContain("pending");

    redraw(
        <Agent
            labels={{
                status: {
                    done: "fertig",
                    running: "läuft",
                    error: "fehlgeschlagen",
                    pending: "offen",
                    skipped: "übersprungen",
                },
            }}
        >
            <AgentTestResults defaultOpen suites={suites} />
        </Agent>,
    );
    expect(host.textContent).toContain("logs in, übersprungen");
});

test("what waits in a queue stays open or closed when one before it is done", () => {
    const queue = (status: "pending" | "done") => (
        <AgentQueue
            items={[
                { title: "Header", status, content: "In header.tsx" },
                { title: "Docs", status: "pending", content: "In docs.md" },
            ]}
        />
    );
    const { host, redraw } = drawn(queue("pending"));
    /** The words of the lines in a group that are open. */
    const open = () =>
        [...host.querySelectorAll("li li [aria-expanded=true]")].map(
            (button) => button.textContent,
        );
    act(() => {
        host.querySelector<HTMLElement>("li li button")?.click();
    });
    expect(open()).toEqual(["Header, pending"]);

    redraw(queue("done"));
    expect(open()).toEqual([]);
});

test("items after those that are completed are pending on a line that is done", () => {
    const { host } = drawn(
        <AgentLineModule
            kind="plan"
            items={["Read", "Write", "Test"]}
            completed={1}
        />,
    );

    expect(
        [...host.querySelectorAll<HTMLElement>("li li")].map(
            (step) => step.dataset["status"],
        ),
    ).toEqual(["done", "pending", "pending"]);
});

test("the address of a frame is asked only for the code of the app", () => {
    const frameHref = vi.fn(() => undefined);
    drawn(
        <AgentStackTrace
            trace={
                "Error: No\n    at load (src/a.ts:3:9)\n    at run (node_modules/x/a.js:1:2)"
            }
            frameHref={frameHref}
        />,
    );

    expect(frameHref.mock.calls).toEqual([
        [expect.objectContaining({ file: "src/a.ts" })],
    ]);
});
