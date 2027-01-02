import { expect, test } from "vitest";
import {
    buttonGroupSeparatorDefinition,
    chartDefinition,
    resizableDefinition,
} from "../../tests/components.js";
import { defineComponent } from "../../definitions/index.js";
import { applyBatch } from "../../page/batch.js";
import { createPageHistory, undoBatch } from "../../page/history.js";
import { pageCatalog } from "../../page/page-catalog.js";
import { applyScript } from "../apply-script.js";
import {
    filledSession,
    pageDefinitions,
    pageSession,
} from "./page-agent-fixture.js";

test("set by id and by match changes Props", () => {
    const session = filledSession();
    const byId = applyScript({
        session,
        script: 'set b1 label="Save"',
    });
    expect(byId.applied).toBe(true);
    expect(byId.session.document.nodes["b1"]?.props["label"]).toBe("Save");
    expect(byId.output).toContain("APPLIED and valid.");

    const byMatch = applyScript({
        session: byId.session,
        script: "set Button[label=Open] variant=outline",
    });
    expect(byMatch.applied).toBe(true);
    expect(byMatch.session.document.nodes["b2"]?.props["variant"]).toBe("outline");
});

test("set reads quoted text, lists, booleans, null, and numbers", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: [
            'set x1 text="Hello \\"world\\""',
            'set t1 columns=["Name", "City"] rows=[["Ada", "London"]]',
            "set p1 value=40",
            "set b1 disabled=true",
            "set b1 disabled=false variant=ghost",
            "set b1 variant=null",
        ].join("\n"),
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["x1"]?.props["text"]).toBe('Hello "world"');

    const numbered = applyScript({
        session: result.session,
        script: "set x1 text=-2\nset x1 text=1.5",
    });
    expect(numbered.applied).toBe(true);
    expect(numbered.session.document.nodes["x1"]?.props["text"]).toBe("1.5");
    expect(result.session.document.nodes["t1"]?.props["columns"]).toEqual([
        "Name",
        "City",
    ]);
    expect(result.session.document.nodes["p1"]?.props["value"]).toBe(40);
});

test("a Node on the add line is added, with the lines under it as its children", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: 'add after p1 Card title="Delete account?"\n Badge label=New\n Badge label="Two words"',
    });
    expect(result.applied).toBe(true);
    const nodes = Object.values(result.session.document.nodes);
    const card = nodes.find(
        (node) => node.props["title"] === "Delete account?",
    );
    expect(
        card?.children.map(
            (id) => result.session.document.nodes[id]?.props["label"],
        ),
    ).toEqual(["New", "Two words"]);

    const alone = applyScript({
        session,
        script: "add after p1 Badge label=Mid\ndel b1",
    });
    expect(alone.applied).toBe(true);
    expect(
        Object.values(alone.session.document.nodes).some(
            (node) => node.props["label"] === "Mid",
        ),
    ).toBe(true);
});

test("an add with a word that is no Component on its line is rejected", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: "add after p1 nothing\n Badge label=X",
    });
    expect(result.applied).toBe(false);
    expect(result.session).toBe(session);
});

test("del removes every Node matched, with its children", () => {
    const session = filledSession();
    const result = applyScript({ session, script: "del c1" });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["c1"]).toBeUndefined();
    expect(result.session.document.nodes["b1"]).toBeUndefined();
});

test("move places a Node after, before, and into a target", () => {
    const session = filledSession();
    const into = applyScript({ session, script: "move p1 into c1" });
    expect(into.applied).toBe(true);
    expect(into.session.document.nodes["c1"]?.children.at(-1)).toBe("p1");

    const after = applyScript({
        session,
        script: "move p1 after b2",
    });
    expect(after.applied).toBe(true);
    expect(after.session.document.nodes["c1"]?.children.at(-1)).toBe("p1");

    const before = applyScript({
        session: after.session,
        script: "move p1 before g1",
    });
    expect(before.applied).toBe(true);
    expect(before.session.document.nodes["c1"]?.children[0]).toBe("p1");
});

test("add writes nested Nodes from indented Outline lines", () => {
    const session = pageSession();
    const result = applyScript({
        session,
        script: [
            "add into n1",
            '  Card title="A"',
            "   Badge label=New",
            '  Text text="Hi"',
        ].join("\n"),
    });

    expect(result.applied).toBe(true);
    expect(result.output).toContain("a1 Card title=A");
    expect(result.output).toContain("a2 Badge label=New");
    expect(result.session.document.nodes["a3"]?.type).toBe("Text");
});

test("add after and before place the new Nodes", () => {
    const session = filledSession();
    const after = applyScript({
        session,
        script: ["add after p1", "  Badge label=Mid"].join("\n"),
    });
    expect(after.applied).toBe(true);
    expect(after.session.document.nodes["n1"]?.children[2]).toBe("a1");

    const before = applyScript({
        session: after.session,
        script: ["add before p1", "  Badge label=Top"].join("\n"),
    });
    expect(before.applied).toBe(true);
    expect(before.session.document.nodes["n1"]?.children[1]).toBe("a2");
});

test("copy sits after the original, or at a given place, and changes the copy", () => {
    const session = filledSession();
    const copied = applyScript({
        session,
        script: [
            'copy c1 title="Copy"',
            "  Badge label=Old",
            "  Button[label=Open] label=Stay",
        ].join("\n"),
    });
    expect(copied.applied).toBe(true);
    expect(copied.session.document.nodes["a1"]?.props["title"]).toBe("Copy");
    expect(copied.session.document.nodes["a2"]?.props["label"]).toBe("Old");
    expect(copied.session.document.nodes["n1"]?.children[1]).toBe("a1");
    expect(copied.session.document.nodes["c1"]?.props["title"]).toBe("Plan");

    const placed = applyScript({
        session: copied.session,
        script: "copy g1 into n1 label=Hot",
    });
    expect(placed.applied).toBe(true);
    expect(placed.session.document.nodes["n1"]?.children.at(-1)).toBe("a5");
    expect(placed.session.document.nodes["a5"]?.props["label"]).toBe("Hot");

    const before = applyScript({
        session: placed.session,
        script: "copy g1 before p1",
    });
    expect(before.applied).toBe(true);

    const after = applyScript({
        session: before.session,
        script: "copy Card[title=Plan] after p1",
    });
    expect(after.applied).toBe(true);
});

test("blank lines are skipped, and a match may use commas", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: "\nset  Button[label=Open,]  size=sm\n\n",
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["b1"]?.props["size"]).toBe("sm");
});

test("a parsed script still goes through the Page checks", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: "set gone label=Save",
    });

    expect(result.applied).toBe(false);
    expect(result.session).toBe(session);
    expect(result.output).toContain("REJECTED, nothing changed. Line 1:");
});

test("a script that cannot be parsed is rejected and never thrown", () => {
    const session = filledSession();
    const cases: { readonly script: string; readonly text: string }[] = [
        { script: "set", text: "needs a target" },
        { script: "set b1 label", text: "is not prop=value" },
        { script: "set b1 =Save", text: "is not prop=value" },
        { script: 'set b1 label="Save', text: "a value could not be read" },
        { script: "set b1 tags=[1,", text: "a value could not be read" },
        { script: "set Button[label=Open", text: "a match is not closed" },
        { script: "set [label=Open]", text: "needs a target" },
        { script: "move b1 onto n1", text: "needs after, before or into" },
        { script: "move b1 after", text: "needs a target" },
        { script: "add n1", text: "needs after, before or into" },
        {
            script: ["add into n1", "  Card title"].join("\n"),
            text: "is not prop=value",
        },
        { script: "copy", text: "needs a target" },
        {
            script: ["copy c1", "  Badge label"].join("\n"),
            text: "is not prop=value",
        },
        {
            script: ["copy c1", "  Button[label=Open"].join("\n"),
            text: "a match is not closed",
        },
        { script: "del Button[label]", text: "is not prop=value" },
        { script: "del", text: "needs a target" },
        { script: "copy c1 into", text: "needs a target" },
    ];

    for (const entry of cases) {
        const result = applyScript({ session, script: entry.script });
        expect(result.applied).toBe(false);
        expect(result.session).toBe(session);
        expect(
            result.output.startsWith("REJECTED, nothing changed. Line "),
        ).toBe(true);
        expect(result.output).toContain(entry.text);
    }
});

test("an answer with no script line or an add with nothing under it is rejected, and a copy with no inner change applies", () => {
    const session = filledSession();
    for (const script of ["\n\n", "Sure, here is the change."]) {
        const empty = applyScript({ session, script });
        expect(empty.applied).toBe(false);
        expect(empty.session).toBe(session);
        expect(empty.output).toBe("REJECTED, nothing changed. Line 1: no script line was found");
    }

    // An unknown Component that is not indented is a remark to the reader.
    for (const script of ["add into n1", "add into n1\nWidget label=Go"]) {
        expect(applyScript({ session, script }).output).toBe("REJECTED, nothing changed. Line 1: add needs the new Nodes on indented lines under it");
    }

    expect(applyScript({ session, script: "copy g1" }).applied).toBe(true);
});

test("set and del accept a bare Component type", () => {
    const session = filledSession();
    const sized = applyScript({
        session,
        script: "set Button size=lg",
    });
    expect(sized.applied).toBe(true);
    expect(sized.session.document.nodes["b1"]?.props["size"]).toBe("lg");
    expect(sized.session.document.nodes["b2"]?.props["size"]).toBe("lg");

    const removed = applyScript({
        session: sized.session,
        script: "del Progress",
    });
    expect(removed.applied).toBe(true);
    expect(removed.session.document.nodes["p1"]).toBeUndefined();
});

test("a match in a script compares scalar Prop values as text", () => {
    const session = filledSession();
    const numbered = applyScript({
        session,
        script: "set p1 value=81",
    });
    expect(numbered.applied).toBe(true);

    const matched = applyScript({
        session: numbered.session,
        script: "set Progress[value=81] label=Done",
    });
    expect(matched.applied).toBe(true);
    expect(matched.session.document.nodes["p1"]?.props["label"]).toBe("Done");
});

test("a later script line can match a Node the same Batch added", () => {
    const session = pageSession({
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                id: "a6",
                props: { label: "One" },
            },
            {
                op: "add",
                parent: "n1",
                index: 1,
                type: "Button",
                id: "a7",
                props: { label: "Two" },
            },
            {
                op: "add",
                parent: "n1",
                index: 2,
                type: "Button",
                id: "a8",
                props: { label: "Three" },
            },
        ],
    });
    const result = applyScript({
        session,
        script: [
            "add before a6",
            ' ButtonGroup label="Page actions"',
            'move a7 into ButtonGroup[label="Page actions"]',
            'move a8 into ButtonGroup[label="Page actions"]',
        ].join("\n"),
    });

    expect(result.applied).toBe(true);
    const group = result.session.document.nodes["a9"];
    expect(group?.type).toBe("ButtonGroup");
    expect(group?.children).toEqual(["a7", "a8"]);
    expect(result.session.document.nodes["n1"]?.children).toEqual(["a9", "a6"]);
});

test("spaces inside lists stay in one word, and a trailing escape is read", () => {
    const session = filledSession();
    const listed = applyScript({
        session,
        script: 'set t1 columns=["A B", "C"] rows=[]',
    });
    expect(
        applyScript({
            session,
            script: "set  Button[label=Open]  size=sm ",
        }).applied,
    ).toBe(true);
    const flagged = applyScript({
        session,
        script: "set b1 disabled=true",
    });
    expect(
        applyScript({
            session: flagged.session,
            script: "set Button[disabled=true] size=sm",
        }).applied,
    ).toBe(true);
    expect(listed.applied).toBe(true);

    const escaped = applyScript({
        session,
        script: 'set x1 text="end\\',
    });
    expect(escaped.applied).toBe(false);
    expect(escaped.output).toContain("a value could not be read");
});

test("a path, :first, and :last name Nodes inside a parent", () => {
    const session = filledSession();
    const last = applyScript({
        session,
        script: "set Card[title=Plan] > Button:last size=sm",
    });
    expect(last.applied).toBe(true);
    expect(last.session.document.nodes["b2"]?.props["size"]).toBe("sm");
    expect(last.session.document.nodes["b1"]?.props["size"]).toBe("md");

    const first = applyScript({
        session: last.session,
        script: "set Card[title=Plan] > Button:first variant=outline",
    });
    expect(first.applied).toBe(true);
    expect(first.session.document.nodes["b1"]?.props["variant"]).toBe("outline");

    const into = applyScript({
        session: first.session,
        script: "move p1 into Card[title=Plan]",
    });
    expect(into.applied).toBe(true);
    expect(into.session.document.nodes["c1"]?.children.at(-1)).toBe("p1");
});

test("wrap puts the named Nodes inside a new parent, in place", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: 'wrap b1 b2 as ButtonGroup label="Page actions"',
    });

    expect(result.applied).toBe(true);
    const group = result.session.document.nodes["a1"];
    expect(group?.type).toBe("ButtonGroup");
    expect(group?.children).toEqual(["b1", "b2"]);
    expect(result.session.document.nodes["c1"]?.children).toEqual(["g1", "a1"]);
});

test("table commands name a row by its first cell", () => {
    const session = filledSession();
    const filled = applyScript({
        session,
        script: 'set t1 columns=["Name","City"] rows=["Ada","London","Alan","Wilmslow"]',
    });
    expect(filled.applied).toBe(true);

    const cell = applyScript({
        session: filled.session,
        script: "cell t1 Ada city=Paris",
    });
    expect(cell.applied).toBe(true);
    expect(cell.session.document.nodes["t1"]?.props["rows"]).toEqual([
        "Ada",
        "Paris",
        "Alan",
        "Wilmslow",
    ]);

    const added = applyScript({
        session: cell.session,
        script: 'row t1 add first "Cy" York',
    });
    expect(added.applied).toBe(true);
    expect(added.session.document.nodes["t1"]?.props["rows"]).toEqual([
        "Cy",
        "York",
        "Ada",
        "Paris",
        "Alan",
        "Wilmslow",
    ]);

    const dropped = applyScript({
        session: added.session,
        script: "row t1 drop Alan",
    });
    expect(dropped.applied).toBe(true);

    const column = applyScript({
        session: dropped.session,
        script: "col t1 drop City",
    });
    expect(column.applied).toBe(true);
    expect(column.session.document.nodes["t1"]?.props["columns"]).toEqual([
        "Name",
    ]);
    expect(column.session.document.nodes["t1"]?.props["rows"]).toEqual([
        "Cy",
        "Ada",
    ]);

    const piped = applyScript({
        session: filled.session,
        script: "row t1 add Bea | Rome",
    });
    expect(piped.applied).toBe(true);
});

test("repeat expands to ordinary Nodes", () => {
    const session = pageSession();
    const result = applyScript({
        session,
        script: [
            "add into n1",
            "  repeat title status",
            "   Card title=$title",
            '    Badge label="$status now"',
            '   "Website" | Active',
            "   Portal | Paused",
        ].join("\n"),
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["a1"]?.props["title"]).toBe("Website");
    expect(result.session.document.nodes["a2"]?.props["label"]).toBe("Active now");
    expect(result.session.document.nodes["a3"]?.props["title"]).toBe("Portal");
    expect(result.session.document.nodes["a4"]?.props["label"]).toBe("Paused now");
});

test("a later line sees Props, Nodes, and places an earlier line wrote", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: [
            "set c1 title=Next",
            "set Card[title=Next] description=Hi",
            "add into n1",
            "  Badge label=Hot",
            "set Badge[label=Hot] variant=success",
            "copy Badge[label=Hot] after p1",
        ].join("\n"),
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["c1"]?.props["description"]).toBe("Hi");
    expect(result.session.document.nodes["a1"]?.props["variant"]).toBe("success");
    expect(result.session.document.nodes["a2"]?.props["label"]).toBe("Hot");
});

test("one script is one undoable Batch with Origin agent", () => {
    const history = createPageHistory(10);
    const session = { ...filledSession(), history };
    const result = applyScript({
        session,
        script: 'set b1 label="Save"\nset b2 label="Stay"',
    });

    expect(result.applied).toBe(true);
    expect(result.session.history?.undo).toHaveLength(1);
    expect(result.session.history?.undo[0]?.origin).toBe("agent");
});

test("a comma inside quotes stays in a match value", () => {
    const session = filledSession();
    const written = applyScript({
        session,
        script: 'set x1 text="Projects, people and deadlines"',
    });
    expect(written.applied).toBe(true);

    const matched = applyScript({
        session: written.session,
        script: 'set Text[text="Projects, people and deadlines"] as=span',
    });
    expect(matched.applied).toBe(true);
    expect(matched.session.document.nodes["x1"]?.props["as"]).toBe("span");
});

test("a remark between the lines of a script rejects it", () => {
    const parted = "text above this line parts the script; write every line again without it";
    for (const [script, line] of [
        [
            '```\nset b1 label="Wrong"\n```\n\nWait, the target must be the second Button.\n\nset b2 label="Stay"',
            7,
        ],
        ["set b1 label=A\nset g1 label=B\nThen the last.\nset b2 label=C", 4],
        ['set b1 label="Wrong"\n## Corrected\nset b2 label="Stay"', 3],
        ["set b1 label=A\nThen the badge.\nlabel=X", 3],
        ['set b1 label=X\nThis is "quoted\nNow the badge\nset g1 label=Y', 4],
    ] as const) {
        const session = filledSession();
        const result = applyScript({ session, script });
        expect(result.output).toBe(
            `REJECTED, nothing changed. Line ${line}: ${parted}`,
        );
        expect(result.session).toBe(session);
    }

    expect(
        applyScript({
            session: filledSession(),
            script: "Here it is.\n\nset b1 label=A\nset g1 label=B\n\nThat is all.\nTell me if not.",
        }).applied,
    ).toBe(true);
});

test("a line under a copy takes every target the grammar offers", () => {
    /** The Button labels of the copy that a block makes, or the answer. */
    const labels = (block: string) => {
        const { applied, output, session } = applyScript({
            session: filledSession(),
            script: `copy c1\n ${block}`,
        });
        const nodes = Object.values(session.document.nodes);
        return applied
            ? nodes
                  .filter(({ id, type }) => /^a/.test(id) && type === "Button")
                  .map(({ props }) => props["label"])
            : output;
    };

    expect(labels("Button:first label=X")).toEqual(["X", "Open"]);
    expect(labels("Button[label=Open]:last label=X")).toEqual(["Open", "X"]);
    expect(labels("Card > Button label=X")).toEqual(["X", "X"]);
    expect(labels("Button:last label=X\n Button[label=Open] label=Y")).toEqual([
        "Y",
        "X",
    ]);
    expect(labels("Button:last label=X\n Button:last label=Y")).toContain("two lines set label of Button:last");
    expect(
        labels("Button[label=Open]:first label=A\n Button[label=Open]:first label=B"),
    ).toEqual(["A", "B"]);
    expect(labels("Card > Dialog label=X")).toContain("nothing in the copy matches Card > Dialog");
});

test("list items that are no text, number or boolean are refused", () => {
    for (const rows of [
        '[{"Name":"Sam"}]',
        '[["Bo",null]]',
        '[[["a","b"]]]',
        "[null]",
    ]) {
        const { applied, output } = applyScript({
            session: filledSession(),
            script: `set t1 rows=${rows}`,
        });
        expect(applied, rows).toBe(false);
        expect(output, rows).toContain("Table.rows expects string[]");
    }

    const { session } = applyScript({
        session: filledSession(),
        script: 'set t1 rows=[["Bo"],[1],[true]]',
    });
    expect(session.document.nodes["t1"]?.props["rows"]).toEqual([
        "Bo",
        "1",
        "true",
    ]);
});

test("an unknown command on an id the app chose is not dropped", () => {
    const { session } = applyScript({
        session: pageSession({
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Badge",
                    id: "hero",
                    props: { label: "New" },
                },
            ],
        }),
        script: "add into n1\n Badge label=Old",
    });

    expect(
        applyScript({ session, script: "set Badge label=C\ndelete hero" })
            .output,
    ).toContain('Line 2: "delete" is not a command');
});

test("a closing remark with an equals sign ends a block that is not indented", () => {
    const { applied, session } = applyScript({
        session: filledSession(),
        script: "add into c1\nBadge label=A\n\nThe badge uses variant=default.",
    });

    expect(applied).toBe(true);
    expect(session.document.nodes["a1"]?.props["label"]).toBe("A");
});

test("an inch mark in a bare value ends with its word", () => {
    const repeated = applyScript({
        session: filledSession(),
        script: [
            "add into n1",
            " repeat name price",
            '  Card title="$name" description="$price"',
            '  MacBook 13" | $999',
            '  MacBook 15" | $1299',
        ].join("\n"),
    });
    expect(repeated.session.document.nodes["a2"]?.props).toMatchObject({
        title: 'MacBook 15"',
        description: "$1299",
    });

    const { session } = applyScript({
        session: filledSession(),
        script: 'set b1 label=13" variant=outline',
    });
    expect(session.document.nodes["b1"]?.props).toMatchObject({
        label: '13"',
        variant: "outline",
    });
});

test("a remark after the code fence is no row of an unindented repeat", () => {
    const result = applyScript({
        session: filledSession(),
        script: [
            "```",
            "add into n1",
            "repeat m",
            " Card title=$m",
            "Alpine",
            "Basecamp",
            "```",
            "I added two cards.",
        ].join("\n"),
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["a2"]?.props["title"]).toBe("Basecamp");
    expect(result.session.document.nodes["a3"]).toBeUndefined();
});

test("a slot after an inch mark is filled", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'add into n1\n repeat m\n  Card title=13" description="$m"\n  A',
    });

    expect(session.document.nodes["a1"]?.props).toMatchObject({
        title: '13"',
        description: "A",
    });
});

test("lines that would silently land in the wrong place are refused", () => {
    expect(
        applyScript({
            session: filledSession(),
            script: "add into n1\n repeat m\n  Card title=$m\n   Badge label=New\n  One\n  Two\n  Card title=Last",
        }).output,
    ).toContain("goes at the indent of the repeat");
    expect(
        applyScript({
            session: filledSession(),
            script: "copy c1\n Button label=One\n Button label=Two",
        }).output,
    ).toContain("two lines set label of Button");
    expect(
        applyScript({
            session: filledSession(),
            script: "copy c1\n Button label=One\n Button label=One variant=outline",
        }).applied,
    ).toBe(true);
});

test("a type after an id or a match in a move or a wrap is no second target", () => {
    const run = (script: string) => {
        const result = applyScript({ session: filledSession(), script });
        return { ...result, nodes: result.session.document.nodes };
    };

    const moved = run("move b1 Button after p1");
    expect(moved.nodes["c1"]?.children).toEqual(["g1", "b2"]);
    const inside = run("move Card[title=Plan] Badge after p1");
    expect(inside.nodes["n1"]?.children).toEqual([
        "c1",
        "p1",
        "g1",
        "t1",
        "x1",
    ]);
    const wrapped = run("wrap b1 Button as Container");
    expect(wrapped.nodes["a1"]?.children).toEqual(["b1"]);
    expect(run("wrap g1 b1 Card as Container").output).toContain("nothing matches b1 > Card");

    const both = run("wrap g1 Button[label=Open] as Container");
    expect(both.nodes["a1"]?.children).toEqual(["g1", "b1", "b2"]);
});

test("a number in a list keeps the digits it was written with", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'set t1 columns=["Item","Price"] rows=["Tea 1.50",1.50,"a\\"2.0",007,12345678901234567890,-3,[1e3,4]]',
    });

    expect(session.document.nodes["t1"]?.props["rows"]).toEqual([
        "Tea 1.50",
        "1.50",
        'a"2.0',
        "007",
        "12345678901234567890",
        "-3",
        "1e3",
        "4",
    ]);
});

test("a line that looks like a command is never dropped as a remark", () => {
    const lines = [
        "delete b2",
        "Remove Button[label=Open]",
        "Set b1 label=X",
        "2. del b2",
        "- del Badge",
        "update g1 label=X",
        "unwrap c1",
        "swap b1 b2",
        "Add into c1 Button label=Go",
        "insert after b1 Badge label=Go",
        "append Badge label=New into c1",
        "Heading text=Hi",
        "change button label=Hot",
    ];
    for (const line of lines) {
        for (const script of [`set g1 label=Hot\n${line}`, `${line}\ndel b1`]) {
            const { applied, output } = applyScript({
                session: filledSession(),
                script,
            });
            expect(applied, line).toBe(false);
            expect(output).toContain("is not a command; a line starts with set");
        }
    }

    const remarks = [
        "Remove Badge from the card first:",
        "Set the label of b1.",
        "Change of plan, only this:",
        "Now b2.",
        "This sets label=Hot on the Badge.",
        "Here is the script",
        "## Badge b1",
        "Done",
    ];
    for (const remark of remarks) {
        expect(
            applyScript({
                session: filledSession(),
                script: `${remark}\nset g1 label=Hot`,
            }).applied,
            remark,
        ).toBe(true);
    }
});

test("a remark, a comment or an unknown Component is no row of a repeat", () => {
    const labels = (script: string) => {
        const { output, session } = applyScript({
            session: pageSession(),
            script,
        });
        const { nodes } = session.document;
        return Object.keys(nodes).length === 1
            ? output
            : Object.values(nodes).flatMap((node) => node.props["label"] ?? []);
    };
    const flat = "add into n1\nrepeat t\n Badge label=$t\nHot\nCold";
    const indented = "add into n1\n repeat t\n  Badge label=$t\n  Hot";

    expect(labels(`${flat}\n\nThis adds two badges.`)).toEqual(["Hot", "Cold"]);
    expect(labels(`${flat}\n\nWarm`)).toEqual(["Hot", "Cold", "Warm"]);
    expect(labels(`${indented}\n  # colder\n  Cold`)).toEqual(["Hot", "Cold"]);
    expect(labels(`${indented}\n  # 1 | Cold`)).toContain("a repeat row has 2 values");
    expect(labels(`${indented}\n Heading text=Hi`)).toContain('Component "Heading" is not defined');
});

test("an unindented Node after a Node on the add line is its sibling", () => {
    const { session } = applyScript({
        session: pageSession(),
        script: [
            "add into n1 Card title=A",
            " Badge label=X",
            "Card title=B",
            " Badge label=Y",
        ].join("\n"),
    });
    const { nodes } = session.document;

    expect(nodes["n1"]?.children).toEqual(["a1", "a3"]);
    expect(nodes["a1"]?.children).toEqual(["a2"]);
    expect(nodes["a3"]?.children).toEqual(["a4"]);
});

test("a command goes on over indented lines, whatever they start with", () => {
    const table = 'set t1 columns=["Name","Last active"] rows=["Ada","May"]\n';
    const run = (script: string) => {
        const result = applyScript({ session: filledSession(), script });
        return { ...result, nodes: result.session.document.nodes };
    };

    for (const name of [' "Last active"', '"Last active"', ' "last active"']) {
        const { nodes } = run(
            `${table}cell t1 Ada Name=Bo\n${name}=Now\nset b1 label=X`,
        );
        expect(nodes["t1"]?.props["rows"]).toEqual(["Bo", "Now"]);
        expect(nodes["b1"]?.props["label"]).toBe("X");
    }
    expect(run("del b1\n b2\nset g1 label=X").nodes["c1"]?.children).toEqual([
        "g1",
    ]);
    expect(
        run(`${table}row t1 add\n Cy June\nset b1 label=X`).nodes["t1"]?.props[
            "rows"
        ],
    ).toEqual(["Ada", "May", "Cy", "June"]);
    expect(run("set b1 label=X\n and more\nset g1 label=X").output).toContain('"and" is not prop=value');
});

test("a match reads a Prop the stored page leaves out as its default", () => {
    const { document, ...rest } = filledSession();
    const stored = structuredClone(document);
    for (const id of ["b1", "b2"]) {
        const node = stored.nodes[id] as { props: object };
        node.props = { label: "Open" };
    }
    const session = { ...rest, document: stored };
    const { session: next } = applyScript({
        session,
        script: "set Button[variant=primary] size=lg",
    });

    expect(next.document.nodes["b1"]?.props["size"]).toBe("lg");
    expect(next.document.nodes["b2"]?.props["size"]).toBe("lg");
    expect(
        applyScript({ session, script: "set b1 variant=primary" }).output,
    ).toContain("this line changes nothing");
});

test("del, move and wrap read several targets by one rule", () => {
    const cards = "add into n1\n Card title=A\n  Badge label=X\n Card title=B\n";
    const run = (line: string) => {
        const { output, session } = applyScript({
            session: filledSession(),
            script: cards + line,
        });
        return { output, nodes: session.document.nodes };
    };

    // No Card is inside a Card, so the second match is a target of its own.
    const both = run("del Card[title=A] Card[title=B]").nodes;
    expect(both["n1"]?.children).toEqual(["c1", "p1", "t1", "x1"]);
    // A Badge is inside, so the words are a path, as after `set`.
    for (const line of [
        "del Card[title=A] Badge[label=X]",
        "move Card[title=A] Badge[label=X] into a3",
        "wrap Card[title=A] Badge as Container",
    ]) {
        const { nodes } = run(line);
        expect(nodes["n1"]?.children).toContain("a1");
        expect(nodes["a1"]?.children).not.toContain("a2");
    }
    // A type that is not inside the Node before it is no target.
    expect(run("del b1 Badge").output).toContain("nothing matches b1 > Badge");
});

test.each([
    ["del Card:first Table", "Card:first > Table"],
    ["del Card Card", "Card > Card"],
    ["del Progress Table", "Progress > Table"],
    ["del Card:first Table[caption=Team]", "Card:first > Table[caption=Team]"],
    ["del Card[title=Plan] Table:last", "Card[title=Plan] > Table:last"],
    ["move Card Table after x1", "Card > Table"],
    ["wrap Card Table as Container", "Card > Table"],
])("a type with nothing inside it is no list of targets: %s", (line, path) => {
    const { applied, output } = runOnFilledPage(line);

    expect(applied).toBe(false);
    expect(output).toContain(`nothing matches ${path}`);
});

test("a script indented as a whole reads as one that is not", () => {
    const script = "copy c1 title=Team\nset p1 value=5\nadd into c1\n Badge label=X";
    const [flat, indented] = [script, script.replace(/^/gm, "  ")].map(
        (text) =>
            applyScript({ session: filledSession(), script: text }).session
                .document,
    );

    expect(flat?.nodes["p1"]?.props["value"]).toBe(5);
    expect(indented).toEqual(flat);
});

test("wrap checks all its targets together", () => {
    const run = (script: string) => {
        const { output, session } = applyScript({
            session: filledSession(),
            script,
        });
        return { output, nodes: session.document.nodes };
    };

    for (const targets of ["c1 b1", "b1 c1"]) {
        const { nodes } = run(`wrap ${targets} as Container`);
        expect(nodes["a1"]?.children).toEqual(["c1"]);
        expect(nodes["c1"]?.children).toEqual(["g1", "b1", "b2"]);
    }
    expect(run("wrap b1 p1 as Container").output).toContain("b1, p1 are in different places");
});

test("a quote or a closing bracket inside a bare value opens nothing", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'set b1 label=50%" variant=outline\nset c1 title=a] description=b\nset b2 label=Save" variant=ghost',
    });

    expect(session.document.nodes["b1"]?.props).toMatchObject({
        label: '50%"',
        variant: "outline",
    });
    expect(session.document.nodes["b2"]?.props).toMatchObject({
        label: 'Save"',
        variant: "ghost",
    });
    expect(session.document.nodes["c1"]?.props).toMatchObject({
        title: "a]",
        description: "b",
    });
});

test("a backslash in a bare value takes in no word after it", () => {
    const { nodes } = runOnFilledPage("set c1 title=C:\\ description=Drive");

    expect(nodes["c1"]?.props).toMatchObject({
        title: "C:\\",
        description: "Drive",
    });
});

test("the apostrophes that end two names quote nothing between them", () => {
    const { nodes } = runOnFilledPage('set t1 columns=["Shop","Owner"] rows=[]\nrow t1 add Jess\' Ross\'');

    expect(nodes["t1"]?.props["rows"]).toEqual(["Jess'", "Ross'"]);
});

test("a remark may start with a Component name", () => {
    const run = (script: string) =>
        applyScript({ session: filledSession(), script });

    for (const script of [
        "Card c1 gets a new title.\nset b1 label=Save",
        "set b1 label=Save\nButton b1 now reads Save.",
        "set b1 label=Save\nadd into c1\nBadge label=X\nCard c1 holds it now.",
    ]) {
        const { session } = run(script);
        expect(session.document.nodes["b1"]?.props["label"]).toBe("Save");
    }
    for (const line of ["Text text=Hello.", "Heading text=Hi."]) {
        expect(run(`set b1 label=Save\n${line}`).applied).toBe(false);
    }
});

test("a script cannot name a Prop __proto__", () => {
    for (const script of [
        "set b1 label=Yes __proto__=1",
        "copy b1 __proto__=x",
        'copy c1\n Badge __proto__=["a"]',
    ]) {
        expect(
            applyScript({ session: filledSession(), script }).output,
        ).toContain(".__proto__ is not a Prop");
    }
});

test("the request check reads the defaults a stored page leaves out", () => {
    const { document, ...rest } = filledSession();
    const stored = structuredClone(document);
    (stored.nodes["b1"] as { props: object }).props = { label: "Open" };
    delete (stored.nodes["b2"] as { props: { size?: string } }).props.size;

    expect(
        applyScript({
            session: { ...rest, document: stored },
            script: "set Button[size=md] size=lg",
            request: 'Change every "md" button to "lg"',
        }).applied,
    ).toBe(true);
});

test("a row added first needs a cell for each column", () => {
    const table = 'set t1 columns=["Name","Role","City"] rows=["Ada","Dev","Pune"]\n';
    const run = (line: string) =>
        applyScript({ session: filledSession(), script: table + line });

    for (const line of [
        "row t1 add first Bo Eng",
        "row t1 add [first] Bo Eng",
    ]) {
        expect(run(line).output).toContain("the row has 2 cells, not 3");
    }
    expect(
        run('row t1 add "first" Bo Eng').session.document.nodes["t1"]?.props[
            "rows"
        ],
    ).toEqual(["Ada", "Dev", "Pune", "first", "Bo", "Eng"]);
});

test("a column name is read exactly, then without case, and must fit one", () => {
    const run = (line: string) => {
        const { output, session } = applyScript({
            session: filledSession(),
            script: `set t1 columns=["Name","ID","Id","Score","Score"] rows=["Ada","1","2","3","4"]\n${line}`,
        });
        return { output, rows: session.document.nodes["t1"]?.props["rows"] };
    };

    expect(run("cell t1 Ada Id=9").rows).toEqual(["Ada", "1", "9", "3", "4"]);
    expect(run("cell t1 Ada name=Bo").rows).toEqual(["Bo", "1", "2", "3", "4"]);
    expect(run("cell t1 Ada id=9").output).toContain('2 columns are named "id"');
    expect(run("col t1 drop Score").output).toContain('2 columns are named "Score"');
});

test("lists with other items are never the same", () => {
    const run = (script: string) =>
        applyScript({ session: filledSession(), script }).applied;

    expect(run('set t1 rows=[""]\nset t1 rows=[]')).toBe(true);
    expect(run('set t1 rows=["a\\nb"]\nset t1 rows=["a","b"]')).toBe(true);
    expect(run('set t1 rows=[""]\nset Table[rows=[]] rows=["x"]')).toBe(false);
    expect(run('set Table[rows=["Ada"]] rows=["x"]')).toBe(true);
    expect(run('set Table[rows=Ada] rows=["x"]')).toBe(true);
});

test("a comment line between commands or in a block keeps the lines before it", () => {
    const result = applyScript({
        session: filledSession(),
        script: [
            'set b1 label="A"',
            "# now the badge",
            "// its new text",
            "set g1 label=B",
            "add into n1",
            " Badge label=One",
            "# and one more",
            " Badge label=Two",
        ].join("\n"),
    });

    expect(result.applied).toBe(true);
    const { nodes } = result.session.document;
    expect(nodes["b1"]?.props["label"]).toBe("A");
    expect(nodes["g1"]?.props["label"]).toBe("B");
    expect(nodes["a2"]?.props["label"]).toBe("Two");
});

test("an unindented add block is read one level deeper", () => {
    const session = pageSession();
    const result = applyScript({
        session,
        script: ["add into n1", 'Card title="A"', " Badge label=New"].join("\n"),
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["a1"]?.type).toBe("Card");
    expect(result.session.document.nodes["a2"]?.type).toBe("Badge");
});

test("sample model scripts from the measured runs apply on this page", () => {
    const session = filledSession();
    const wrap = applyScript({
        session,
        script: 'wrap b1 b2 as ButtonGroup label="Page actions"',
    });
    expect(wrap.applied).toBe(true);

    const table = applyScript({
        session: filledSession(),
        script: [
            'set t1 columns=["Device","Location","Last active"] rows=["iPad","Pune","Yesterday","MacBook Pro","Kolkata","Now"]',
            "row t1 drop iPad",
            "row t1 add ThinkPad Pune Yesterday",
        ].join("\n"),
    });
    expect(table.applied).toBe(true);
    expect(table.session.document.nodes["t1"]?.props["rows"]).toEqual([
        "MacBook Pro",
        "Kolkata",
        "Now",
        "ThinkPad",
        "Pune",
        "Yesterday",
    ]);
});

test("guards and later-line rejections name the script line", () => {
    const session = filledSession();
    const cases: { readonly script: string; readonly text: string }[] = [
        {
            script: 'Card title="A"',
            text: '"Card" is a new Node: indent it under an add line',
        },
        {
            script: "set b1 label=Open",
            text: "this line changes nothing: b1 is a Button",
        },
        {
            script: [
                'wrap b1 b2 as ButtonGroup label="Page actions"',
                "del ButtonGroup",
            ].join("\n"),
            text: "holds Nodes this script moved",
        },
        {
            script: "row t1 drop Missing",
            text: "0 rows hold",
        },
        {
            script: "cell t1 Ada Year=2020",
            text: "0 columns are named",
        },
        {
            script: "row t1 add Ada London",
            text: "the row has 2 cells, not 1",
        },
        {
            script: [
                "add into n1",
                "  repeat title",
                "   Card title=$title",
            ].join("\n"),
            text: "repeat needs rows under its template",
        },
        {
            script: ["add into n1", "  repeat title"].join("\n"),
            text: "repeat needs a template under it",
        },
        {
            script: [
                "add into n1",
                "  repeat title status",
                "   Card title=$title",
                "   Website | Active | Extra",
            ].join("\n"),
            text: "a repeat row has 3 values for 2 slots",
        },
        {
            script: [
                "add into n1",
                "  repeat title",
                "   Card title=$name",
                "   Website",
            ].join("\n"),
            text: "repeat has no slot $name",
        },
        {
            script: "set Card[title=Plan] > Dialog",
            text: "nothing matches",
        },
        {
            script: "move p1 after Card[title=Plan] > Button",
            text: "must name one",
        },
        {
            script: "wrap b1 as",
            text: "wrap needs:",
        },
        {
            script: "copy c1\n  Badge label=Old\nset gone label=X",
            text: "nothing matches gone",
        },
        {
            script: "cell b1 Ada Name=X",
            text: "is a Button, not a Table",
        },
        {
            script: "row t1 keep Ada",
            text: "row takes add or drop",
        },
        {
            script: "col t1 add City",
            text: "col takes drop",
        },
        {
            script: "cell t1 Ada",
            text: "cell needs column=value",
        },
        {
            script: "set Card[title=Plan] >",
            text: "a path ends with >",
        },
    ];

    for (const entry of cases) {
        const result = applyScript({ session, script: entry.script });
        expect(result.applied).toBe(false);
        expect(result.session).toBe(session);
        expect(
            result.output.startsWith("REJECTED, nothing changed. Line "),
        ).toBe(true);
        expect(result.output).toContain(entry.text);
    }

    const later = applyScript({
        session,
        script: 'set b1 label="Save"\nset b1 color=red',
    });
    expect(later.applied).toBe(false);
    expect(later.output).toContain("REJECTED, nothing changed. Line 2:");
    expect(later.session.document.nodes["b1"]?.props["label"]).toBe("Open");
});

test("repeat rows may sit at the repeat indent, and a single slot needs no pipe", () => {
    const session = pageSession();
    const result = applyScript({
        session,
        script: [
            "add into n1",
            "  repeat label",
            "   Badge label=$label",
            "  One",
            "  Two",
        ].join("\n"),
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["a1"]?.props["label"]).toBe("One");
    expect(result.session.document.nodes["a2"]?.props["label"]).toBe("Two");

    const unindented = applyScript({
        session: pageSession(),
        script: [
            "add into n1",
            "repeat label",
            " Badge label=$label",
            " One",
        ].join("\n"),
    });
    expect(unindented.applied).toBe(true);
    expect(unindented.session.document.nodes["a1"]?.props["label"]).toBe("One");
});

test("move after several Nodes keeps their order, and del of a type skips descendants already named", () => {
    const session = filledSession();
    const moved = applyScript({
        session,
        script: "move Button after p1",
    });
    expect(moved.applied).toBe(true);
    expect(moved.session.document.nodes["n1"]?.children).toEqual([
        "c1",
        "p1",
        "b1",
        "b2",
        "t1",
        "x1",
    ]);

    const removed = applyScript({
        session: filledSession(),
        script: "del Card",
    });
    expect(removed.applied).toBe(true);
    expect(removed.session.document.nodes["c1"]).toBeUndefined();
});

test("a history that is not valid rejects the script", () => {
    const history = { limit: 0, undo: [], redo: [] };
    const session = { ...filledSession(), history };

    expect(applyScript({ session, script: "set b1 label=Save" }).applied).toBe(
        false,
    );
});

test("a table command on a Table with no columns finds nothing", () => {
    const { document, ...rest } = filledSession();
    const table = { ...document.nodes["t1"]!, props: {} };
    const session = {
        ...rest,
        document: { ...document, nodes: { ...document.nodes, t1: table } },
    };
    const run = (script: string) => applyScript({ session, script }).output;

    expect(run("row t1 drop")).toContain("needs the first cell of a row");
    expect(run("row t1 drop Ada")).toContain('0 rows hold "Ada"');
    expect(run("col t1 drop Name")).toContain('0 columns are named "Name"');
    expect(run('set t1 columns=[] rows=["Ada"]\nrow t1 drop Ada')).toContain('0 rows hold "Ada"');
});

test.each([
    ["wrap as ButtonGroup label=X", "nothing matches as"],
    ["wrap n1 as ButtonGroup label=X", "has no parent"],
    ["cell t1", "needs the first cell of a row"],
    ["cell t1 Ada Status", "is not column=value"],
    ["col t1 drop", "0 columns are named"],
    ['cell t1 "Ada', "a value could not be read"],
    ["copy c1\n  Dialog title=X", "nothing in the copy matches"],
    ["copy c1\n  [label=X] label=Y", "needs a target"],
    ["set :first label=X", "needs a target"],
    ["set p1 > b1 label=X", "nothing matches"],
    ['set Text[text="Hello \\"world\\""] as=span', "nothing matches"],
    ['set Text[text="end\\]', "a value could not be read"],
    [
        'add into n1\n  repeat label\n   Badge label=$label\n   "end\\',
        "a value could not be read",
    ],
])(
    "a script that cannot be read is rejected with its reason: %s",
    (script, reason) => {
        const { applied, output } = applyScript({
            session: filledSession(),
            script,
        });

        expect(applied).toBe(false);
        expect(output).toContain(reason);
    },
);

test.each([
    [
        'set Table[columns=["Name"]] density=compact',
        "t1",
        { density: "compact" },
    ],
    ["set Button[label=Open,] size=sm", "b2", { size: "sm" }],
    ["set Button[label=Open,,] size=sm", "b2", { size: "sm" }],
    ["set  Button[disabled=false]  size=sm", "b2", { size: "sm" }],
    ['row t1 add "Ada | x"', "t1", { rows: ["Ada", "Ada | x"] }],
    [
        'add into n1\n  repeat label\n   Badge label=$label\n   "A | B"',
        "a1",
        { label: "A | B" },
    ],
])(
    "a script with odd marks is read as it was meant: %s",
    (script, id, props) => {
        const { session } = applyScript({ session: filledSession(), script });

        expect(session.document.nodes[id]?.props).toMatchObject(props);
    },
);

test("several rows that share a first cell are rejected with the count", () => {
    const session = filledSession();
    const filled = applyScript({
        session,
        script: 'set t1 columns=["Name"] rows=["Ada","Ada"]',
    });
    const result = applyScript({
        session: filled.session,
        script: "row t1 drop Ada",
    });

    expect(result.applied).toBe(false);
    expect(result.output).toContain("2 rows hold");
});

test("a repeat row may give one value for each slot with spaces between", () => {
    const result = applyScript({
        session: pageSession(),
        script: [
            "add into n1",
            " repeat title tone",
            "  Card title=$title",
            "   Badge label=New variant=$tone",
            '  "Free plan" success',
            "  Pro warn",
        ].join("\n"),
    });
    const nodes = Object.values(result.session.document.nodes);

    expect(
        nodes.map((node) => node.props["title"] ?? node.props["variant"]),
    ).toEqual([undefined, "Free plan", "success", "Pro", "warn"]);
    expect(
        applyScript({
            session: pageSession(),
            script: "add into n1\n repeat title tone\n  Card title=$title\n  Badge label=$tone",
        }).output,
    ).toBe("REJECTED, nothing changed. Line 1: repeat needs rows under its template");
});

test("a repeat writes a number into quoted text as its digits, and alone as a number", () => {
    const result = applyScript({
        session: pageSession(),
        script: [
            "add into n1",
            " repeat name done",
            '  Card title="$name is $done% done"',
            '   Progress value="$done" label="$name"',
            "  Portal | 35",
            "  Search | 81",
        ].join("\n"),
    });
    const nodes = Object.values(result.session.document.nodes);

    expect(
        nodes.map((node) => node.props["title"] ?? node.props["value"]),
    ).toEqual([undefined, "Portal is 35% done", 35, "Search is 81% done", 81]);
});

test("a set may repeat the type of its target after the id", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: "set g1 Badge label=Pro variant=success",
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["g1"]?.props).toEqual({
        label: "Pro",
        variant: "success",
        size: "md",
        radius: "full",
    });
    expect(
        applyScript({ session, script: "set g1 Button label=Pro" }).output,
    ).toBe("REJECTED, nothing changed. Line 1: nothing matches g1 > Button");
});

test("a row is added first when first is written in brackets", () => {
    const result = applyScript({
        session: filledSession(),
        script: "row t1 add [first] Bo",
    });

    expect(result.applied).toBe(true);
    expect(result.session.document.nodes["t1"]?.props["rows"]).toEqual([
        "Bo",
        "Ada",
    ]);
});

test("a number on an enum Prop is written as text, and the rejection has the card", () => {
    const session = filledSession();
    const result = applyScript({ session, script: "set b1 size=1" });

    expect(result.applied).toBe(false);
    expect(result.session).toBe(session);
    expect(result.output).toContain("REJECTED, nothing changed. Line 1:");
    expect(result.output).toContain('received "1"');
    expect(result.output).toContain("Button (children none):");
});

test("a rejection of an unknown type has no card", () => {
    const result = applyScript({
        session: filledSession(),
        script: "add into n1\n Widget",
    });

    expect(result.applied).toBe(false);
    expect(result.output).toContain("Line 1:");
    expect(result.output).not.toContain("Widget (children");
});

test("generated ids skip ids the document already holds", () => {
    const session = pageSession({
        batch: [
            {
                op: "add",
                parent: "n1",
                index: 0,
                type: "Button",
                id: "a1",
                props: { label: "Held" },
            },
        ],
    });
    const { document } = applyScript({
        session,
        script: "add into n1\n Button label=Next",
    }).session;

    expect(document.nodes["a1"]?.props["label"]).toBe("Held");
    expect(document.nodes["a2"]?.props["label"]).toBe("Next");
});

test("the answer names every new Node, however many there are", () => {
    const buttons = Array.from({ length: 90 }, (_, i) => ` Button label=B${i}`);
    const result = applyScript({
        session: pageSession(),
        script: ["add into n1", ...buttons].join("\n"),
    });

    expect(result.applied).toBe(true);
    expect(result.output).toContain("91 Nodes now read:");
    for (const id of Object.keys(result.session.document.nodes)) {
        expect(result.output).toMatch(new RegExp(`^ *${id} `, "m"));
    }
});

test("a heading skip is reported as a warning", () => {
    const result = applyScript({
        session: pageSession(),
        script: "add into n1\n Text text=Title as=h2",
    });

    expect(result.applied).toBe(true);
    expect(result.output).toContain("warnings:");
    expect(result.output).toContain("the first heading is level 2");
});

test("a rejected script leaves the history as it was", () => {
    const session = { ...filledSession(), history: createPageHistory(10) };
    const saved = applyScript({ session, script: "set b1 label=Save" });
    expect(saved.session.history?.undo).toHaveLength(1);

    const rejected = applyScript({
        session: saved.session,
        script: "set b1 color=red",
    });
    expect(rejected.applied).toBe(false);
    expect(rejected.session).toBe(saved.session);
});

test("nothing goes beside the root, and the root is not deleted or moved", () => {
    const session = filledSession();

    for (const [script, reason] of [
        ["move b1 after n1", '"n1" has no parent'],
        ["add before n1\n Text text=Hi", '"n1" has no parent'],
        ["del n1", "Line 1: "],
        ["move n1 into c1", "Line 1: "],
    ] as const) {
        const result = applyScript({ session, script });
        expect(result.applied, script).toBe(false);
        expect(result.output).toContain(reason);
        expect(result.session).toBe(session);
    }
});

test("an added Node after a wrap takes the id after the wrapper's", () => {
    const { applied, session } = applyScript({
        session: filledSession(),
        script: "wrap b1 b2 as ButtonGroup label=Go\nadd into c1\n Badge label=X",
    });

    expect(applied).toBe(true);
    expect(session.document.nodes["a1"]?.type).toBe("ButtonGroup");
    expect(session.document.nodes["a2"]?.type).toBe("Badge");
});

test("a page that is not valid is rejected", () => {
    const session = filledSession();
    const { n1, ...rest } = session.document.nodes;
    const broken = {
        ...session,
        document: {
            root: "n1",
            nodes: { ...rest, n1: { ...n1!, type: "Gone", style: 1 as never } },
        },
    };
    const result = applyScript({
        session: broken,
        script: "add into n1\n Badge label=A",
    });

    expect(result.applied).toBe(false);
    expect(result.output).toContain("Line 1: ");
    expect(result.session).toBe(broken);
});

test("a Node added after a delete is the one a later line names", () => {
    const { applied, session } = applyScript({
        session: pageSession(),
        script: [
            "add into n1",
            " Badge label=Old",
            "del Badge",
            "add into n1",
            " Badge label=One",
            " Badge label=Two",
            "set Badge[label=Two] label=Three",
        ].join("\n"),
    });

    expect(applied).toBe(true);
    expect(session.document.nodes["n1"]?.children).toEqual(["a2", "a3"]);
    expect(session.document.nodes["a2"]?.props["label"]).toBe("One");
    expect(session.document.nodes["a3"]?.props["label"]).toBe("Three");
});

test("a wrap and a copy after a delete take ids of their own", () => {
    const { applied, session } = applyScript({
        session: filledSession(),
        script: [
            "copy b1",
            "del a1",
            "wrap b1 b2 as ButtonGroup label=Go",
            "copy g1 into c1 label=Copy",
            "set Badge[label=Copy] label=Done",
        ].join("\n"),
    });

    expect(applied).toBe(true);
    expect(session.document.nodes["a1"]).toBeUndefined();
    expect(session.document.nodes["a2"]?.children).toEqual(["b1", "b2"]);
    expect(session.document.nodes["a3"]?.props["label"]).toBe("Done");
});

test("a row is named by another cell when no row starts with it", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'set t1 columns=["Order","Name","Status"] rows=["1","Zara","New","2","Ada","New","3","2","Done"]',
    });
    /** The Table's `rows` after `script`. */
    const rows = (script: string): unknown =>
        applyScript({ session, script }).session.document.nodes["t1"]?.props[
            "rows"
        ];

    expect(rows("cell t1 Zara Status=Shipped")).toEqual([
        "1",
        "Zara",
        "Shipped",
        "2",
        "Ada",
        "New",
        "3",
        "2",
        "Done",
    ]);
    expect(rows("row t1 drop 2")).toEqual([
        "1",
        "Zara",
        "New",
        "3",
        "2",
        "Done",
    ]);
    expect(applyScript({ session, script: "row t1 drop New" }).output).toBe('REJECTED, nothing changed. Line 1: 2 rows hold "New"');
});

test("a move with no place word is rejected with the line as it should read", () => {
    const session = filledSession();

    for (const [script, line] of [
        ["move b1 b2", "move b1 after b2"],
        ["move b1 onto b2", "move b1 after b2"],
        [
            "move b1 Card[title=Plan] > Badge",
            "move b1 after Card[title=Plan] > Badge",
        ],
        ["move b1", "move b1 after <target>"],
        ["add n1", "add into n1"],
    ] as const) {
        expect(applyScript({ session, script }).output).toBe(
            `REJECTED, nothing changed. Line 1: needs after, before or into, such as: ${line}`,
        );
    }
});

test.each([
    ["add c1 Badge label=x", "add into c1 Badge label=x"],
    ["add to c1 Badge label=x", "add into c1 Badge label=x"],
    ["add c1\n Badge label=x", "add into c1"],
    ["add", "add into <target>"],
    [
        "move p1 to Card[title=Plan] > Badge",
        "move p1 after Card[title=Plan] > Badge",
    ],
    ["move p1 onto", "move p1 after <target>"],
])(
    "a missing place word is rejected with the right line: %s",
    (script, line) => {
        const { output } = applyScript({ session: filledSession(), script });

        expect(output).toBe(
            `REJECTED, nothing changed. Line 1: needs after, before or into, such as: ${line}`,
        );
    },
);

test("an id of lower-case letters stays in the line a rejection shows", () => {
    const session = pageSession({
        batch: [
            { op: "add", parent: "n1", index: 0, type: "Card", id: "hero" },
        ],
    });

    expect(
        applyScript({ session, script: "add hero Badge label=x" }).output,
    ).toContain("such as: add into hero Badge label=x");
});

test("words left over at the end of a line reject it and are named", () => {
    const session = filledSession();

    for (const [script, left] of [
        ["move b1 after p1 x1", "x1"],
        ["move b1 into n1 label=Hi there", "label=Hi there"],
        ["row t1 drop Ada Bo", "Bo"],
        ["row t1 drop New York", "York"],
        ["col t1 drop Role Name", "Name"],
    ] as const) {
        const result = applyScript({ session, script });
        expect(result.output).toBe(
            `REJECTED, nothing changed. Line 1: "${left}" is left over; quote a name with spaces, and write one change a line`,
        );
        expect(result.session).toBe(session);
    }
});

test("first and last may be written before the match", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "set Button:last[label=Open] label=Last\nset Button:first[label=Open] label=First",
    });

    expect(session.document.nodes["b1"]?.props["label"]).toBe("First");
    expect(session.document.nodes["b2"]?.props["label"]).toBe("Last");
});

test("a path may leave out > or the spaces around it", () => {
    const session = filledSession();
    /** The label of the Badge `g1` after `script`. */
    const labelOf = (script: string): unknown =>
        applyScript({ session, script }).session.document.nodes["g1"]?.props[
            "label"
        ];

    expect(labelOf("set c1 Badge label=Sale")).toBe("Sale");
    expect(labelOf("set Card[title=Plan]>Badge label=Sale")).toBe("Sale");
    expect(labelOf("set Card[title=Plan] Badge[label=New] label=Sale")).toBe("Sale");

    const removed = applyScript({ session, script: "del c1 Badge" });
    expect(removed.session.document.nodes["c1"]?.children).toEqual([
        "b1",
        "b2",
    ]);
    const added = applyScript({
        session,
        script: "add after Card[title=Plan] Badge[label=New]\n Badge label=Hot",
    });
    expect(added.session.document.nodes["c1"]?.children).toEqual([
        "g1",
        "a1",
        "b1",
        "b2",
    ]);
});

test("del takes several targets", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "del b1 p1 b1",
    });

    expect(Object.keys(session.document.nodes)).toEqual([
        "n1",
        "c1",
        "g1",
        "b2",
        "t1",
        "x1",
    ]);
});

test("a match may hold each Prop in its own brackets", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "set Button[label=Open][size=md]:last label=Close\nset Badge[label=New][variant=primary] label=Hot",
    });

    expect(session.document.nodes["b2"]?.props["label"]).toBe("Close");
    expect(session.document.nodes["g1"]?.props["label"]).toBe("Hot");
});

test("a line inside a copy may start with set", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "copy c1\n set Badge label=Hot",
    });

    expect(session.document.nodes["a2"]?.props["label"]).toBe("Hot");
});

test("a written value reaches the page as it was written", () => {
    const run = (script: string, id: string) =>
        applyScript({ session: filledSession(), script }).session.document
            .nodes[id]?.props;

    for (const text of ["1.50", "007", "12345678901234567890", "-0", "true"]) {
        expect(run(`set x1 text=${text}`, "x1")?.["text"]).toBe(text);
        expect(run(`row t1 add ${text}`, "t1")?.["rows"]).toEqual([
            "Ada",
            text,
        ]);
    }
    expect(run("row t1 add [x]", "t1")?.["rows"]).toEqual(["Ada", "[x]"]);
    expect(run('set b1 disabled="true"', "b1")?.["disabled"]).toBe(true);
    expect(run("set b1 label=B disabled=true", "b1")?.["disabled"]).toBe(true);
    expect(run("set b1 disabled=maybe", "b1")).not.toHaveProperty(
        "disabled",
        true,
    );
    expect(run('set b1 disabled="false" size=lg', "b1")?.["disabled"]).toBe(
        false,
    );
});

test("a number written as text fits a number Prop", () => {
    const base = filledSession();
    const components = [...base.components, resizableDefinition];
    const { session } = applyScript({
        session: { ...base, components, catalog: pageCatalog(components) },
        script: 'add into n1\n Resizable label=Panels size="30" min=1.50 max=90',
    });

    expect(session.document.nodes["a1"]?.props).toMatchObject({
        size: 30,
        min: 1.5,
        max: 90,
    });
});

test("a script with Windows line ends reads like any other", () => {
    for (const end of ["\r\n", "\r"]) {
        const { applied, session } = applyScript({
            session: filledSession(),
            script: [
                "set b1 label=Save",
                "add into c1",
                " Badge label=A",
                "",
            ].join(end),
        });
        expect(applied).toBe(true);
        expect(session.document.nodes["b1"]?.props["label"]).toBe("Save");
        expect(session.document.nodes["a1"]?.props["label"]).toBe("A");
    }
});

test("a Node is not moved beside itself", () => {
    for (const script of [
        "move b2 after b2",
        "move b2 before b2",
        "move Button after Button:last",
    ]) {
        const result = applyScript({ session: filledSession(), script });
        expect(result.output).toBe('REJECTED, nothing changed. Line 1: "b2" cannot move beside itself');
    }
});

test("del refuses a Node while it holds a moved one, at any depth", () => {
    const run = (script: string) =>
        applyScript({ session: filledSession(), script });

    expect(run("move p1 into c1\nmove p1 after x1\ndel c1").applied).toBe(true);
    expect(run("move p1 before g1\ndel c1").output).toContain("c1 holds Nodes this script moved");
    expect(
        run("wrap c1 as Container\nmove p1 into c1\ndel a1").output,
    ).toContain("a1 holds Nodes this script moved");
});

test("a repeat row is read once: quotes make text, and a $ is only a $", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: [
            "add into c1",
            " repeat q r",
            "  Card title=$q",
            '   Text text="$r"',
            '  "true" | "007"',
            '  "\\"hi\\" there" | b',
            '  "x=$r" | c',
        ].join("\n"),
    });

    expect(
        ["a1", "a2", "a3", "a4", "a5"].map(
            (id) => Object.values(session.document.nodes[id]?.props ?? {})[0],
        ),
    ).toEqual(["true", "007", '"hi" there', "b", "x=$r"]);
});

test("col drop takes its column out of an incomplete last row too", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'set t1 columns=["A","B"] rows=["1","2","3"]\ncol t1 drop A',
    });

    expect(session.document.nodes["t1"]?.props["rows"]).toEqual(["2", ""]);
});

test("col drop takes out only the column it names", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'set t1 columns=["A","B","C"] rows=["1","2","3","4","5","6"]\ncol t1 drop B',
    });

    expect(session.document.nodes["t1"]?.props).toMatchObject({
        columns: ["A", "C"],
        rows: ["1", "3", "4", "6"],
    });
});

test("lines that change two Nodes in turn all apply", () => {
    const { nodes } = applyScript({
        session: filledSession(),
        script: "set b1 label=A\nset g1 label=B\nset b1 size=lg\nset g1 variant=muted",
    }).session.document;

    expect(nodes["b1"]?.props).toMatchObject({ label: "A", size: "lg" });
    expect(nodes["g1"]?.props).toMatchObject({ label: "B", variant: "muted" });
});

test("a short last row keeps every value under its column", () => {
    const run = (line: string) =>
        applyScript({
            session: filledSession(),
            script: `set t1 columns=["A","B","C"] rows=["1","2","3","4"]\n${line}`,
        }).session.document.nodes["t1"]?.props["rows"];

    expect(run("cell t1 4 C=X")).toEqual(["1", "2", "3", "4", "", "X"]);
    expect(run("row t1 add 7 8 9")).toEqual([
        "1",
        "2",
        "3",
        "4",
        "",
        "",
        "7",
        "8",
        "9",
    ]);
});

test("a | inside quotes does not part cells", () => {
    const table = applyScript({
        session: filledSession(),
        script: 'set t1 columns=["A","B"] rows=[]\nrow t1 add "x | y" z',
    });
    expect(table.session.document.nodes["t1"]?.props["rows"]).toEqual([
        "x | y",
        "z",
    ]);

    // A bracket is no quote.
    const bracket = applyScript({
        session: filledSession(),
        script: 'set t1 columns=["A","B"] rows=[]\nrow t1 add [x | y',
    });
    expect(bracket.session.document.nodes["t1"]?.props["rows"]).toEqual([
        "[x",
        "y",
    ]);

    const { session } = applyScript({
        session: filledSession(),
        script: 'add into n1\n repeat m\n  Badge label=$m\n  One\n  Two\n Text text="Home | Shop"',
    });
    expect(
        ["a1", "a2", "a3"].map((id) => session.document.nodes[id]?.type),
    ).toEqual(["Badge", "Badge", "Text"]);
});

test("an indented command outside an add or copy block is a command", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "  set b1 label=One\n    set b2 label=Two\ndel g1\n set x1 text=Bye",
    });

    expect(session.document.nodes["b1"]?.props["label"]).toBe("One");
    expect(session.document.nodes["b2"]?.props["label"]).toBe("Two");
    expect(session.document.nodes["g1"]).toBeUndefined();
    expect(session.document.nodes["x1"]?.props["text"]).toBe("Bye");
});

test("a price in a repeat template is text", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'add into n1\n repeat m\n  Card title="$m from $19" description=$5\n  Pro',
    });

    expect(session.document.nodes["a1"]?.props).toMatchObject({
        title: "Pro from $19",
        description: "$5",
    });
});

test("a slot is filled wherever it is in a bare value", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "add into n1\n repeat m k\n  Card title=$m-$k description=$19.99\n   Link label=$m href=/plans/$m\n  pro 7",
    });

    expect(session.document.nodes["a1"]?.props).toMatchObject({
        title: "pro-7",
        description: "$19.99",
    });
    expect(session.document.nodes["a2"]?.props["href"]).toBe("/plans/pro");
});

test("a quoted value broken over two lines rejects the script", () => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: 'del g1\nset x1 text="First \\"one\\".\n\nSecond."\nset b1 label=X',
    });

    expect(result.output).toBe("REJECTED, nothing changed. Line 2: a value could not be read");
    expect(result.session).toBe(session);
});

test.each([
    'set t1 rows=[\n  "Bo",\n  "Cy"\n]',
    'set t1 rows=["Bo",\n "Cy"]',
    'add into n1\n Table columns=["Name"] rows=[\n  "Bo",\n]',
])("a list broken over two lines rejects the script: %s", (list) => {
    const session = filledSession();
    const result = applyScript({
        session,
        script: `${list}\nset b1 label=Save`,
    });

    expect(result.output).toContain("REJECTED, nothing changed. Line 1: ");
    expect(result.session).toBe(session);
});

test("Props written on under a set belong to it", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "set b1 label=Save\n  variant=outline\n  size=lg\nset b2 label=X",
    });

    expect(session.document.nodes["b1"]?.props).toMatchObject({
        label: "Save",
        variant: "outline",
        size: "lg",
    });
    expect(session.document.nodes["b2"]?.props["label"]).toBe("X");
});

test("a Prop on the next line of a set belongs to it, indented or not", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "set b1 label=Save\nvariant=outline\nset b2 label=X",
    });

    expect(session.document.nodes["b1"]?.props["variant"]).toBe("outline");
    expect(session.document.nodes["b2"]?.props["label"]).toBe("X");
});

test("a remark after a block that is not indented is dropped", () => {
    const { applied, session } = applyScript({
        session: filledSession(),
        script: "add into n1\nCard title=A\nThis adds a card.",
    });

    expect(applied).toBe(true);
    expect(session.document.nodes["a1"]?.props["title"]).toBe("A");
    expect(
        applyScript({
            session: filledSession(),
            script: "add into n1\nCard title=A\nWidget label=B",
        }).output,
    ).toContain('Component "Widget" is not defined');
});

test("move takes several targets and keeps their order", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "move b2 g1 after p1",
    });

    expect(session.document.nodes["n1"]?.children).toEqual([
        "c1",
        "p1",
        "b2",
        "g1",
        "t1",
        "x1",
    ]);
});

test("a slot may be written with braces, so letters can follow it", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'add into n1\n repeat n\n  Card title="${n}GB" description=${n}\n  8\n  16',
    });

    expect(session.document.nodes["a2"]?.props).toMatchObject({
        title: "16GB",
        description: "16",
    });
});

test("a copy keeps the style of every Node in it", () => {
    const base = filledSession();
    const session = {
        ...base,
        catalog: pageCatalog(base.components, { styles: { Badge: ["gap"] } }),
    };
    const styled = applyBatch({
        document: session.document,
        batch: [{ op: "setStyle", id: "g1", styles: { gap: "space.4" } }],
        catalog: session.catalog,
    });
    const { document } = applyScript({
        session: { ...session, document: styled.document },
        script: "copy c1",
    }).session;

    expect(document.nodes["a2"]?.type).toBe("Badge");
    expect(document.nodes["a2"]?.style).toEqual({ gap: "space.4" });

    // The catalog of the session does not have the style key.
    expect(
        applyScript({
            session: { ...base, document: styled.document },
            script: "copy g1",
        }).output,
    ).toBe("REJECTED, nothing changed. Line 1: Badge.gap is not a style key");
});

test("move and wrap take a Node with what is inside it", () => {
    const script = "add into n1\n Card title=A\n  Container\n   Container\n    Badge label=In";
    for (const line of [
        "move Card[title=A] > Container into c1",
        "wrap Card[title=A] > Container as Card title=W",
    ]) {
        const { session } = applyScript({
            session: filledSession(),
            script: `${script}\n${line}`,
        });
        expect(session.document.nodes["a2"]?.children).toEqual(["a3"]);
        expect(session.document.nodes["a3"]?.children).toEqual(["a4"]);
    }
});

test("a new Node outside an add block rejects the script, with a child under it too", () => {
    for (const lines of [
        'Card title="X"\n Badge label=New',
        " Badge label=New",
    ]) {
        const result = applyScript({
            session: filledSession(),
            script: `set b1 label=One\n${lines}\nset b2 label=Two`,
        });
        expect(result.output).toContain("is a new Node: indent it under an add line");
    }
});

test("a repeat may follow another one", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "add into n1\n repeat a\n  Card title=$a\n  A\n  B\n repeat z\n  Badge label=$z\n  q",
    });

    expect(
        ["a1", "a2", "a3"].map((id) => session.document.nodes[id]?.type),
    ).toEqual(["Card", "Card", "Badge"]);
});

test("row add first is read the same with and without spaces at a |", () => {
    for (const row of ["Bo|y", "Bo | y", "Bo y"]) {
        const { session } = applyScript({
            session: filledSession(),
            script: `set t1 columns=["A","B"] rows=["1","2"]\nrow t1 add first ${row}`,
        });
        expect(session.document.nodes["t1"]?.props["rows"]).toEqual([
            "Bo",
            "y",
            "1",
            "2",
        ]);
    }
});

test("wrap keeps the order of Nodes that two targets name", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "wrap Button b1 as Container",
    });

    expect(session.document.nodes["a1"]?.children).toEqual(["b1", "b2"]);
});

test("a repeat row after the first one may be a Component name", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "add into n1\n repeat t\n  Card title=$t\n  Charts\n  Table\n  Forms\n Card title=Last",
    });

    expect(
        ["a1", "a2", "a3", "a4"].map(
            (id) => session.document.nodes[id]?.props["title"],
        ),
    ).toEqual(["Charts", "Table", "Forms", "Last"]);
});

test("null puts a Prop back to its default, or unsets it", () => {
    const { document } = applyScript({
        session: filledSession(),
        script: "set c1 description=Old\nset b1 variant=ghost\nset b1 variant=null\nset c1 description=null",
    }).session;

    expect(document.nodes["b1"]?.props["variant"]).toBe("primary");
    expect(document.nodes["c1"]?.props).not.toHaveProperty("description");
});

test("null on a copied or a new Node leaves the Prop out", () => {
    const { document } = applyScript({
        session: filledSession(),
        script: "set c1 description=Old\ncopy c1 description=null title=Z\nadd into n1\n Card title=Q description=null",
    }).session;
    const cards = Object.values(document.nodes).filter(
        (node) => node.type === "Card",
    );

    expect(cards.map((node) => node.props["description"])).toEqual([
        "Old",
        undefined,
        undefined,
    ]);
});

test("a list is compared item by item", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: 'set t1 columns=["A,B"]\nset t1 columns=["A","B"] rows=[]',
    });

    expect(session.document.nodes["t1"]?.props["columns"]).toEqual(["A", "B"]);
});

test("a set with no Props is rejected", () => {
    const result = applyScript({ session: filledSession(), script: "set b1" });

    expect(result.output).toContain("update needs at least one Prop");

    const absent = applyScript({
        session: filledSession(),
        script: "set c1 description=null",
    });
    expect(absent.output).toContain("this line changes nothing: c1 is a Card");
});

test.each([
    ["move p1 into c1\ndel c1", "c1 holds Nodes this script moved"],
    ["wrap b1 as Container\ndel c1", "c1 holds Nodes this script moved"],
    ["set Button label=Open", "this line changes nothing"],
    ["set Card > Card title=A", "nothing matches Card > Card"],
    ["del c1 > p1", "nothing matches c1 > p1"],
    [
        "add into n1\n Badge label=A\nwrap Badge as Container",
        "g1, a1 are in different places; write a wrap line for each place",
    ],
])("a script that names the wrong Nodes is rejected: %s", (script, reason) => {
    const { output } = applyScript({ session: filledSession(), script });

    expect(output).toContain(reason);
});

test("a path may end in the id of a Node inside it", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "del c1 > b1",
    });

    expect(session.document.nodes["b1"]).toBeUndefined();
});

test("a set applies when one of its Nodes differs", () => {
    const { applied } = applyScript({
        session: filledSession(),
        script: "set b2 label=Save\nset Button label=Open",
    });

    expect(applied).toBe(true);
});

test("the answer indents a line by the depth of its Node", () => {
    const { output } = applyScript({
        session: filledSession(),
        script: "set b1 label=Save",
    });

    expect(output).toBe('APPLIED and valid. 1 Nodes now read:\n  b1 Button label=Save\nwarnings: ["the first heading is level 3"]');
});

test("a slot alone keeps the type of its value, and quotes in one are kept", () => {
    const { document } = applyScript({
        session: filledSession(),
        script: 'add into n1\n repeat c m\n  Card title="$m"\n   Table columns=$c\n  ["A","B"] | 12" pole',
    }).session;

    expect(document.nodes["a1"]?.props["title"]).toBe('12" pole');
    expect(document.nodes["a2"]?.props["columns"]).toEqual(["A", "B"]);
});

test("quotes and ][ inside a quoted value are text", () => {
    const { document } = applyScript({
        session: filledSession(),
        script: 'set x1 text="say \\"a b\\" ok"\nadd into n1\n Text text="[1][2]"\n Text text="[1,2]"\ndel Text[text="[1][2]"]',
    }).session;

    expect(document.nodes["x1"]?.props["text"]).toBe('say "a b" ok');
    expect(document.nodes["a1"]).toBeUndefined();
    expect(document.nodes["a2"]).toBeDefined();
});

test("lines that change one Node are one Operation in the history", () => {
    const session = { ...filledSession(), history: createPageHistory(5) };
    const result = applyScript({
        session,
        script: 'row t1 add Bo\nrow t1 add Cy\nset t1 columns=["Who"]\nset b1 label=X',
    });

    const patches = result.session.history?.undo[0]?.inverse ?? [];
    expect(patches.filter((patch) => patch.path.includes("t1"))).toHaveLength(
        2,
    );
    const undone = undoBatch({
        document: result.session.document,
        history: result.session.history as NonNullable<
            typeof result.session.history
        >,
        catalog: session.catalog,
    });
    expect(undone.document).toEqual(session.document);
});

test("an unknown Component at the end of an unindented block is rejected", () => {
    const block = "add into n1\nCard title=A\n";
    const run = (script: string): ReturnType<typeof applyScript> =>
        applyScript({ session: pageSession(), script });

    expect(run(`${block}Divider`).output).toContain('Component "Divider" is not defined');
    // After a blank line, one word is what a model says when it is done.
    expect(run(`${block}\nDone`).applied).toBe(true);
});

test("a Node on the add line is as deep as a script indented as a whole", () => {
    const script = "add into n1 Card title=A\nCard title=B";
    const [flat, indented] = [script, script.replace(/^/gm, "  ")].map((text) =>
        applyScript({ session: pageSession(), script: text }),
    );

    expect(flat?.applied).toBe(true);
    expect(indented?.session.document).toEqual(flat?.session.document);
});

test("the id of a Node that starts with a capital is a target of its own", () => {
    const session = pageSession({
        batch: ["Box", "Tag"].map((id, at) => ({
            op: "add",
            id,
            parent: at === 0 ? "n1" : "Box",
            index: 0,
            type: "Card",
            props: { title: id },
        })),
    });
    const ids = (script: string): string[] =>
        Object.keys(
            applyScript({ session, script }).session.document.nodes,
        ).filter((id) => id === "Box" || id === "Tag");

    expect(ids("del Box Tag")).toEqual([]);
    expect(ids("del Tag Box")).toEqual([]);
    expect(ids("del Box > Tag")).toEqual(["Box"]);
    expect(ids("del Tag Card[title=Box]")).toEqual([]);
});

test("commas between values and single or curly quotes around one are no part of it", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: [
            "set b1 label='Save', variant=outline",
            "set b2 label=“Go”",
            'set c1 title="Pro," description=\'Tis',
            'set t1 columns=["Name","City"] rows=[]',
            "row t1 add Cy, Rome",
            "row t1 add 'Ada Low' | Oslo,",
            "cell t1 Cy City='Paris', Name=Cyd",
        ].join("\n"),
    });
    const { b1, b2, c1, t1 } = session.document.nodes;

    expect(b1?.props).toMatchObject({ label: "Save", variant: "outline" });
    expect(b2?.props["label"]).toBe("Go");
    expect(c1?.props).toMatchObject({ title: "Pro,", description: "'Tis" });
    expect(t1?.props["rows"]).toEqual(["Cyd", "Paris", "Ada Low", "Oslo,"]);

    const repeated = applyScript({
        session: filledSession(),
        script: "add into n1\n repeat m v\n  Button label='$m', variant=$v,\n  Buy, outline",
    });
    expect(repeated.session.document.nodes["a1"]?.props).toMatchObject({
        label: "Buy",
        variant: "outline",
    });
});

test("a part of a line that would be lost in silence rejects the script", () => {
    for (const [script, reason] of [
        ["del Button[label!=Open]", '"label!=Open" is not prop=value'],
        ["del Button[label=Open, label=Save]", "label is written twice"],
        ["set b1 label=A label=B", "label is written twice"],
        ["set b1 aria.label=A", '"aria.label=A" is not prop=value'],
        ["set b1 label=A\nremove Button:last", '"remove" is not a command'],
        [
            "add into n1\n repeat m s\n  Badge label=$m\n  Alpine | New",
            "the template of the repeat has no $s",
        ],
        [
            "add into n1\n repeat m\n  Badge label=$m2\n  Alpine",
            "repeat has no slot $m2",
        ],
        [
            "add into n1\n repeat m\n Badge label=$m\n Alpine",
            "repeat needs a template under it",
        ],
        ["copy c1\n Badge", "Badge in a copy needs prop=value"],
        ['set t1 columns=["A","B"] rows=[["x"],["y","z"]]', "rows"],
    ] as const) {
        const result = applyScript({ session: filledSession(), script });
        expect(result.applied, script).toBe(false);
        expect(result.output, script).toContain(reason);
    }
});

test("wrap keeps the page order, however the line names its Nodes", () => {
    const { session } = applyScript({
        session: filledSession(),
        script: "wrap b2 g1 as Container",
    });

    expect(session.document.nodes["a1"]?.children).toEqual(["g1", "b2"]);
    expect(session.document.nodes["c1"]?.children).toEqual(["a1", "b1"]);
});

/** The answer to a script on the filled page, with the Nodes after it. */
function runOnFilledPage(script: string) {
    const { applied, output, session } = applyScript({
        session: filledSession(),
        script,
    });

    return { applied, output, nodes: session.document.nodes };
}

test("a Node that a script changes and then deletes is gone", () => {
    const { applied, nodes } = runOnFilledPage("set b1 label=X\ndel b1");

    expect(applied).toBe(true);
    expect(nodes["b1"]).toBeUndefined();
});

test("move before several Nodes keeps their order", () => {
    expect(
        runOnFilledPage("move Button before p1").nodes["n1"]?.children,
    ).toEqual(["c1", "b1", "b2", "p1", "t1", "x1"]);
});

test("the answer has no warnings line when the page has none", () => {
    expect(
        applyScript({
            session: pageSession(),
            script: "add into n1\n Text text=Home as=h1",
        }).output,
    ).toBe("APPLIED and valid. 2 Nodes now read:\nn1 Container\n a1 Text text=Home as=h1");
});

test.each([
    ["move n1 into c1", "the root Node cannot be moved"],
    [
        "move Card[title=Plan] > Badge b2",
        "needs after, before or into, such as: move Card[title=Plan] > Badge after b2",
    ],
    [
        "move p1 after Card[title=Plan] > Button",
        "Card[title=Plan] > Button names 2 Nodes, it must name one",
    ],
    [
        "copy c1\n Card > Badge label=A\n Card > Badge label=B",
        "two lines set label of Card > Badge;",
    ],
    ["swap b1", "a line starts with set, del, move, wrap, add, copy, cell"],
    ["set b1 disabled=maybe", 'expects boolean, received "maybe"'],
    ["set p1 value=50%", 'received "50%"'],
    ["set p1 value=x50", 'received "x50"'],
    ["set t1 rows=5", "Table.rows expects string[], received 5"],
])("a rejection gives its exact reason: %s", (script, reason) => {
    const { applied, output } = runOnFilledPage(script);

    expect(applied).toBe(false);
    expect(output).toContain(reason);
});

test("the word set inside a value of a copy is kept", () => {
    expect(
        runOnFilledPage('copy c1\n Badge label="Re set up"').nodes["a2"]?.props[
            "label"
        ],
    ).toBe("Re set up");
});

test("a type or a match with :last goes on with a path that has no >", () => {
    expect(
        runOnFilledPage("set c1 Button:last label=X").nodes["b2"]?.props[
            "label"
        ],
    ).toBe("X");
    expect(
        runOnFilledPage("move p1 after c1 Button[label=Open]:last").nodes["c1"]
            ?.children,
    ).toEqual(["g1", "b1", "b2", "p1"]);
    expect(runOnFilledPage("move b1 Button:last after p1").output).toContain("nothing matches b1 > Button:last");
});

test("a > or a :first inside a match is text", () => {
    const { nodes } = runOnFilledPage('set c1 title="a > b"\nset Card[title="a > b"]>Badge label=X\nset x1 text=a:first\nset Text[text=a:first] as=h1');

    expect(nodes["g1"]?.props["label"]).toBe("X");
    expect(nodes["x1"]?.props["as"]).toBe("h1");
});

test("a list in a match is compared as text, whatever its items are", () => {
    expect(
        runOnFilledPage('set t1 rows=["1"]\nset Table[rows=[1]] rows=["2"]')
            .nodes["t1"]?.props["rows"],
    ).toEqual(["2"]);
});

test("each block is read by its own indent, repeat and quotes", () => {
    const children = (script: string) => {
        const { applied, nodes, output } = runOnFilledPage(script);
        return applied
            ? Object.values(nodes)
                  .filter(({ id }) => id.startsWith("a"))
                  .map(({ props }) => props["label"])
            : output;
    };

    // A line after the second block is a remark, though the first had no indent.
    expect(
        children("add into c1\nBadge label=A\nadd into c1\n Badge label=B\nDone"),
    ).toEqual(["A", "B"]);
    // So is one after a repeat in the first block.
    expect(
        children("add into c1\nrepeat m\n Badge label=$m\nHot\nadd into c1\nBadge label=B\nThat is all"),
    ).toEqual(["Hot", "B"]);
    // An indented command word in a block is a line of the block.
    expect(children("add into c1\n Badge label=A\n set b1 label=X")).toContain('"b1" is not prop=value');
});

test("a code fence inside a block parts nothing", () => {
    const { nodes } = runOnFilledPage("set g1 label=Hot\n```\nadd into c1\n```\n Badge label=A\n```");

    expect(nodes["g1"]?.props["label"]).toBe("Hot");
    expect(nodes["a1"]?.props["label"]).toBe("A");
});

test("a remark before a script does not hold its lines", () => {
    expect(
        runOnFilledPage('This is "quoted\nset g1 label=Y\n variant=outline')
            .nodes["g1"]?.props,
    ).toEqual({
        label: "Y",
        variant: "outline",
        size: "md",
        radius: "full",
    });
});

test("a Node under a remark is refused, not lost", () => {
    expect(
        runOnFilledPage("add into c1\n Badge label=A\nHere is one more.\n Badge label=B")
            .output,
    ).toContain("Line 4: ");
});

test("an indented remark under a command ends in any sentence mark", () => {
    for (const mark of [".", ",", ":", "!", "?"]) {
        const { applied, nodes } = runOnFilledPage(
            `set b1 label=X\n That is it${mark}`,
        );
        expect(applied, mark).toBe(true);
        expect(nodes["b1"]?.props["label"]).toBe("X");
    }
});

test.each([
    "* del b2",
    "1) del b2",
    "put after b2",
    "place before b2",
    "nest into c1",
])("a line that names a Node or a place is never dropped: %s", (line) => {
    expect(runOnFilledPage(`set g1 label=Hot\n${line}`).output).toContain("is not a command");
});

test("only lines with the shape of a row are rows of a repeat", () => {
    const types = (script: string) =>
        Object.values(runOnFilledPage(`add into n1\n${script}`).nodes)
            .filter(({ id }) => id.startsWith("a"))
            .map(({ type, props }) => props["title"] ?? type);

    // A Component name beside the repeat is a Node, also after a first row.
    expect(types(" repeat t\n  Card title=$t\n  Table\n Container")).toEqual(
        [],
    );
    expect(types(" repeat t\n  Card title=$t\n  One\n Container")).toEqual([
        "One",
        "Container",
    ]);
    // Rows of one slot are read whole, however many words they have.
    expect(types(" repeat t\n  Card title=$t\n  Free plan, now")).toEqual([
        "Free plan, now",
    ]);
    expect(
        runOnFilledPage("add into n1\n repeat t p\n  Card title=$t description=$p\n  One word more")
            .output,
    ).toContain("repeat needs rows under its template");
});

test("a template line keeps its place under the repeat", () => {
    const { nodes } = runOnFilledPage("add into n1\n Card title=Top\n  repeat t\n    Card title=$t\n     Badge label=New\n    One\n    Two\n  Badge label=End");

    expect(nodes["a1"]?.children).toEqual(["a2", "a4", "a6"]);
    expect(nodes["a2"]?.children).toEqual(["a3"]);
});

test("an escaped quote in a template or a list ends no value", () => {
    const { nodes } = runOnFilledPage('add into n1\n repeat t\n  Card title="a \\"$t\\" b" description="$t c"\n  x\nset t1 rows=["say \\"1.50\\" now"]');

    expect(nodes["a1"]?.props).toMatchObject({
        title: 'a "x" b',
        description: "x c",
    });
    expect(nodes["t1"]?.props["rows"]).toEqual(['say "1.50" now']);
});

test("a > in a bare value of a match is text", () => {
    expect(
        runOnFilledPage("set c1 title=a>b\nset Card[title=a>b] > Badge label=X")
            .nodes["g1"]?.props["label"],
    ).toBe("X");
});

test("rows of an unindented repeat may end as a sentence does", () => {
    const { nodes } = runOnFilledPage("add into n1\nrepeat t\n Card title=$t\nBuy tents.\nRent tents.");

    expect(nodes["a1"]?.props["title"]).toBe("Buy tents.");
    expect(nodes["a2"]?.props["title"]).toBe("Rent tents.");
});

test("an unknown command on an id the page does not hold is not dropped", () => {
    expect(runOnFilledPage("set g1 label=Hot\ndrop b99").output).toContain('Line 2: "drop" is not a command');
});

test("several words in single or curly quotes are one value", () => {
    const table = 'set t1 columns=["City","Name"] rows=[]\n';
    for (const quoted of ["'New York'", "‘New York’", "“New York”"]) {
        expect(
            runOnFilledPage(`${table}row t1 add ${quoted}`).output,
        ).toContain("the row has 1 cells, not 2");
        expect(
            runOnFilledPage(`${table}row t1 add ${quoted}, Ada`).nodes["t1"]
                ?.props["rows"],
        ).toEqual(["New York", "Ada"]);
        expect(
            runOnFilledPage(
                `add into n1\n repeat a b\n  Card title=$a description=$b\n  ${quoted} Big`,
            ).nodes["a1"]?.props,
        ).toMatchObject({ title: "New York", description: "Big" });
        expect(
            runOnFilledPage(
                `set c1 title=${quoted} description=Big\nset Card[title=${quoted}] description=Small`,
            ).nodes["c1"]?.props,
        ).toMatchObject({ title: "New York", description: "Small" });
    }

    // An apostrophe opens nothing without one that ends the same value.
    expect(
        runOnFilledPage(
            `${table}row t1 add '90s it's\nrow t1 add 'Tis | the users'`,
        ).nodes["t1"]?.props["rows"],
    ).toEqual(["'90s", "it's", "'Tis", "the users'"]);
    expect(
        runOnFilledPage("set c1 title='Tis description=users'").nodes["c1"]
            ?.props,
    ).toMatchObject({ title: "'Tis", description: "users'" });
});

test("a command in Markdown marks is never dropped as a remark", () => {
    for (const line of ["`del b2`", "**del b2**", "- `del b2`"]) {
        for (const script of [
            `set b1 label=Save\n${line}`,
            `${line}\nset b1 label=Save`,
        ]) {
            expect(runOnFilledPage(script).output, script).toContain("is not a command");
        }
    }
    for (const line of [
        "- del b2.",
        "- del `b2`",
        "- `del b2`.",
        "* del b2!",
        "1. move b2 before b1.",
        "- set b2 label=Done!",
        "- add into c1.",
    ]) {
        for (const script of [
            `set b1 label=Save\n${line}`,
            `add into c1\n Badge label=New\n${line}`,
        ]) {
            expect(runOnFilledPage(script).output, script).toContain("is not a command");
        }
    }
    for (const remark of [
        "Now `b1` reads Save",
        "- The button is now set.",
        "- Set b1.",
    ]) {
        expect(
            runOnFilledPage(`set b1 label=Save\n${remark}`).applied,
            remark,
        ).toBe(true);
    }
});

test("an unknown Component after the rows of a repeat is rejected", () => {
    const block = "add into n1\n repeat t\n  Card title=$t\n";

    expect(runOnFilledPage(`${block}  One\n  Two\n Divider`).output).toContain('Component "Divider" is not defined');
    expect(
        runOnFilledPage(`${block} One\n Two`).nodes["a2"]?.props["title"],
    ).toBe("Two");
});

test("a slot is filled inside single or curly quotes", () => {
    for (const title of ["'$m tent'", "‘$m tent’", "“$m tent”"]) {
        expect(
            runOnFilledPage(
                `add into n1\n repeat m k\n  Card title=${title}, description='$k'\n  Alpine | "A \\"big\\" one"`,
            ).nodes["a1"]?.props,
        ).toMatchObject({
            title: "Alpine tent",
            description: 'A "big" one',
        });
    }
});

test("a column or a slot named twice on one line is refused", () => {
    for (const [script, reason] of [
        ["cell t1 Ada Name=Bo Name=Cy", "Name is written twice"],
        ["cell t1 Ada Name=Bo name=Cy", "Name is written twice"],
        [
            "add into n1\n repeat m m\n  Badge label=$m\n  Alpine | Active",
            "a repeat slot is written twice",
        ],
    ] as const) {
        const { applied, output } = runOnFilledPage(script);
        expect(applied, script).toBe(false);
        expect(output, script).toContain(reason);
    }
});

test("a target that names several Nodes is the only one in the reason", () => {
    for (const [script, target] of [
        ["add into Button Badge label=A", "Button"],
        ["copy Button label=A", "Button"],
        ["copy c1>Button label=A", "c1>Button"],
        ["move p1 after c1 > Button", "c1 > Button"],
    ] as const) {
        expect(runOnFilledPage(script).output).toBe(
            `REJECTED, nothing changed. Line 1: ${target} names 2 Nodes, it must name one`,
        );
    }
});

test("a line of curly quotes that never close is read in time", () => {
    for (const mark of ["‘ ", "“ "]) {
        const { applied, output } = runOnFilledPage(
            `set x1 text=${mark.repeat(40_000)}`,
        );
        expect(applied).toBe(false);
        expect(output).toContain("is not prop=value");
    }
}, 2_000);

test("a type after a type or a match is a Node inside, also of the same type", () => {
    const nested = "add into n1\n Container\n  Container\n   Badge label=In\n";
    const inner = runOnFilledPage(
        `${nested}del n1 > Container:first Container`,
    ).nodes;
    expect(inner["a1"]?.children).toEqual([]);
    expect(inner["a2"]).toBeUndefined();

    const added = runOnFilledPage("add into c1\n Card title=In\nset Card[title=Plan] Card title=Changed").nodes;
    expect(added["c1"]?.props["title"]).toBe("Plan");
    expect(added["a1"]?.props["title"]).toBe("Changed");

    expect(runOnFilledPage("del Card[title=Plan] Card").output).toContain("nothing matches Card[title=Plan] > Card");
    // The type after an id is copied from the Outline line of that Node.
    expect(runOnFilledPage("del c1 Card").nodes["c1"]).toBeUndefined();
});

test.each([
    "row t1 add Cy | QA\nDi | PM",
    'row t1 add "Cy" "QA"\n"Di" "PM"',
    "row t1 add Cy | Runs the lab.\nDi | Leads sales.",
    "row t1 add 'Cy' 'QA'\n'Di' 'PM'",
    "row t1 add Price | 20\n# of seats | 40",
    "add into n1\n repeat m k\n  Card title=$m description=$k\n  A | 1\nB | 2",
    "copy c1\nCard > Badge label=Hot!",
    'copy c1\nButton[label="Open it"] label=Go!',
    "set b1 label=A\nupdate g1 label=Hot!",
    "set b1 label=A\nupdate g1 label=Hot variant=x!",
    "set b1 label=A\nc1 Badge label=Go!",
])("a stray row or Prop line is rejected, not dropped: %s", (script) => {
    const { applied, output } = runOnFilledPage(
        `set t1 columns=["Name","Role"] rows=[["Ada","Dev"]]\n${script}`,
    );
    expect(applied, output).toBe(false);
    expect(output).toMatch(/is not a command|is a new Node/);
});

test.each([
    "I set label=Save on b1.",
    "The Badge now has label=Hot.",
    '"Save" is now on the button.',
    "'Save' is now on the button.",
    "What changed:\n- set the Button label to Save.\n- add a badge",
    "1. set the button label",
    "This sets b1 label=Save.",
    "b1 now reads Save",
])("a closing sentence that names a Prop or a text is a remark: %s", (line) => {
    expect(runOnFilledPage(`set b1 label=Save\n${line}`).applied).toBe(true);
});

test.each([
    ["“Great” and “fast”", "“Great” and “fast”"],
    ["'Pro' or 'Max'", "'Pro' or 'Max'"],
    ["‘Pro’ or ‘Max’", "‘Pro’ or ‘Max’"],
    ["'It's here'", "It's here"],
    ["‘It’s here’", "It’s here"],
    ["“Go”", "Go"],
    ["'L'été'", "L'été"],
    ["'5'10'", "5'10"],
])("only quotes around the whole value are dropped: %s", (row, title) => {
    const script = `add into n1\n repeat q\n  Card title=$q\n  ${row}`;
    expect(runOnFilledPage(script).nodes["a1"]?.props["title"]).toBe(title);
});

test("a tab indents as a space does", () => {
    const { applied, nodes } = runOnFilledPage("add into n1\n\tCard title=A\n\t\tBadge label=X\n\trepeat m\n\t\tBadge label=$m\n\t\tHot\n\t\tCold");

    expect(applied).toBe(true);
    expect(nodes["n1"]?.children.slice(-3)).toEqual(["a1", "a3", "a4"]);
    expect(nodes["a1"]?.children).toEqual(["a2"]);
});

test("the copies of a repeat are siblings of the Node before it", () => {
    const { nodes } = runOnFilledPage("add into c1\n Card title=A\n repeat m\n  Badge label=$m\n  Hot\n  Cold");

    expect(nodes["c1"]?.children.slice(-3)).toEqual(["a1", "a2", "a3"]);
});

test("rows at the indent of their repeat end at the next Node or repeat", () => {
    const { nodes } = runOnFilledPage(
        [
            "add into n1",
            " repeat m",
            "  Badge label=$m",
            " Hot",
            " Card",
            " repeat t",
            "  Text text=$t",
            " One",
            " repeat b",
            "  Button label=$b",
            " Go",
        ].join("\n"),
    );

    expect(["a1", "a2", "a3", "a4", "a5"].map((id) => nodes[id]?.type)).toEqual(
        ["Badge", "Card", "Text", "Button", undefined],
    );
});

test("a Component name outside an add rejects the script, alone or before a word", () => {
    for (const line of ["Card", "Card New"]) {
        expect(runOnFilledPage(`set b1 label=Save\n${line}`).output).toContain('Line 2: "Card" is a new Node');
    }
});

test("the first line that is no command is the one a rejection names", () => {
    expect(
        runOnFilledPage("set b1 label=A\nupdate g1 label=X\nThen the last.\nset b2 label=C")
            .output,
    ).toContain('Line 2: "update" is not a command');
});

test("a closing sentence that names two Nodes is a remark", () => {
    expect(
        runOnFilledPage("move b1 after b2\nMoved b1 after b2.").applied,
    ).toBe(true);
});

test("an open bracket in a cell does not hide a later remark", () => {
    expect(
        runOnFilledPage("row t1 add [draft\nset b1 label=A\nWait, the other one.\nset b2 label=B")
            .output,
    ).toContain("text above this line parts the script");
});

test("a script may move a Node and then delete it", () => {
    const { nodes } = runOnFilledPage("move b1 after b2\ndel b1");

    expect(nodes["c1"]?.children).toEqual(["g1", "b2"]);
});

test("a path may have a space after its > only", () => {
    const { nodes } = runOnFilledPage("set Card> Badge label=Hot");

    expect(nodes["g1"]?.props["label"]).toBe("Hot");
});

test("a value is written as the type its Prop has in the catalog", () => {
    const { components, ...rest } = filledSession();
    const { nodes } = applyScript({
        session: { ...rest, components: components.slice(0, 1) },
        script: 'set p1 value=50\nset b1 disabled=true label=7\nset b2 disabled="false" size=lg',
    }).session.document;

    expect(nodes["p1"]?.props["value"]).toBe(50);
    expect(nodes["b1"]?.props).toMatchObject({ disabled: true, label: "7" });
    expect(nodes["b2"]?.props["disabled"]).toBe(false);
});

test("a row of a repeat may start with the word repeat", () => {
    const { nodes } = runOnFilledPage("add into n1\n repeat m n\n  Card title=$m description=$n\n  repeat orders | 40\n  repeat visits");

    expect(nodes["a1"]?.props["title"]).toBe("repeat orders");
    expect(nodes["a2"]?.props).toMatchObject({
        title: "repeat",
        description: "visits",
    });
});

test("a whole number Prop takes a number", () => {
    const counter = defineComponent({
        name: "Counter",
        description: "Shows a count.",
        pattern: "static",
        parts: { root: { element: "span" } },
        props: { count: { type: "number", whole: true } },
        classes: { base: "" },
    });
    const { components: listed, document } = filledSession();
    const components = [...listed, counter];
    const { session } = applyScript({
        session: { document, components, catalog: pageCatalog(components) },
        script: "add into n1\n Counter count=3",
    });

    expect(session.document.nodes["a1"]?.props["count"]).toBe(3);
});

test("a bracket inside a bare value hides no later word", () => {
    const { nodes } = runOnFilledPage("set x1 text=a[1 as=h2");

    expect(nodes["x1"]?.props).toMatchObject({ text: "a[1", as: "h2" });
    expect(runOnFilledPage("set b1 label=a[1 2]").output).toContain('"2]" is not prop=value');
});

test("an id with more digits than a number holds is not counted on from", () => {
    const { applied, session } = applyScript({
        session: pageSession({
            batch: [
                {
                    op: "add",
                    parent: "n1",
                    index: 0,
                    type: "Badge",
                    id: "a1234567890123456789",
                    props: { label: "New" },
                },
            ],
        }),
        script: "add into n1\n Badge label=A\n Badge label=B",
    });

    expect(applied).toBe(true);
    expect(session.document.nodes["a2"]?.props["label"]).toBe("B");
});

test("nested rows need a cell for each column of the Table", () => {
    const table = 'set t1 columns=["Name","Role","City"] rows=[]\n';
    const two = 'rows=[["Ada","Dev"],["Bo","QA"]]';

    for (const script of [
        `${table}set t1 ${two}`,
        `set t1 columns=["Name","Role","City"] ${two}`,
        `add into n1\n Table columns=["Name","Role","City"] ${two}`,
    ]) {
        expect(runOnFilledPage(script).output, script).toContain("Table.rows expects string[]");
    }
    expect(
        runOnFilledPage(`set t1 columns=[["Name","Role"]] ${two}`).nodes["t1"]
            ?.props,
    ).toMatchObject({
        columns: ["Name", "Role"],
        rows: ["Ada", "Dev", "Bo", "QA"],
    });
});

test.each([
    "set b1 variant=null",
    "set b1 disabled=null size=null",
    "set p1 value=20.0",
    "set Button variant=primary",
])("a set that leaves the page as it was is rejected: %s", (script) => {
    expect(runOnFilledPage(script).output).toContain("this line changes nothing");
});

test.each(["b1", "`b1`", "- b1"])(
    "a line that is only an id is not dropped: %s",
    (line) => {
        const { applied, output } = runOnFilledPage(`del g1\n${line}`);

        expect(applied).toBe(false);
        expect(output).toContain("Line 2");
    },
);

test("a slot is filled after a bracket or a quote inside a bare value", () => {
    const { nodes } = runOnFilledPage('add into n1\n repeat m\n  Card title=a[$m] description=13"$m\n  Go');

    expect(nodes["a1"]?.props).toMatchObject({
        title: "a[Go]",
        description: '13"Go',
    });
});

test("only the rows of a Table are measured by its columns", () => {
    const board = defineComponent({
        name: "Board",
        description: "Shows rows.",
        pattern: "static",
        parts: { root: { element: "div" } },
        props: { rows: { type: "text-list" }, label: { type: "text" } },
        classes: { base: "" },
    });
    const { components: listed, document } = filledSession();
    const components = [...listed, board];
    const { nodes } = applyScript({
        session: { document, components, catalog: pageCatalog(components) },
        script: 'add into n1\n Board rows=[["a","b"],["c","d"]]\nset t1 columns=[["Name"],["Role"]] rows=[]\nset a1 label=Plan',
    }).session.document;

    expect(nodes["a1"]?.props).toEqual({
        rows: ["a", "b", "c", "d"],
        label: "Plan",
    });
    expect(nodes["t1"]?.props["columns"]).toEqual(["Name", "Role"]);
});

test("a match may ask for a Prop that is not set, or hold a bracket", () => {
    expect(
        runOnFilledPage("set Card[description=null] description=Hi").nodes["c1"]
            ?.props["description"],
    ).toBe("Hi");
    expect(
        runOnFilledPage("set c1 title=a[1] description=x\nset Card[title=a[1] description=x] title=B")
            .nodes["c1"]?.props["title"],
    ).toBe("B");
});

test("a cell or a move that leaves the page as it was rejects the script", () => {
    for (const [line, reason] of [
        ["cell t1 Ada Name=Ada", "t1 is a Table that already has those values"],
        ["move b2 after b1", "b2 is a Button that is already there"],
        ["move g1 b1 before b2", "g1 is a Badge that is already there"],
        ["move x1 into n1", "x1 is a Text that is already there"],
    ] as const) {
        const { applied, output } = runOnFilledPage(
            `set g1 label=Hot\n${line}`,
        );
        expect(applied, line).toBe(false);
        expect(output).toContain(
            `Line 2: this line changes nothing: ${reason}`,
        );
    }
});

test("a cell line or a move applies when a part of it changes the page", () => {
    const table = 'set t1 columns=["Name","City"] rows=["Ada","Pune"]';
    const { applied, nodes } = runOnFilledPage(
        `${table}\ncell t1 Ada Name=Ada City=Oslo\nmove b1 p1 into n1`,
    );

    expect(applied).toBe(true);
    expect(nodes["t1"]?.props["rows"]).toEqual(["Ada", "Oslo"]);
    expect(nodes["n1"]?.children.slice(-2)).toEqual(["b1", "p1"]);
});

test("a set that leaves the rows of a Table under other columns is rejected", () => {
    const table = 'set t1 columns=["Name","City"] rows=["Ada","Pune"]\n';
    const three = 'columns=["Name","City","Age"]';

    for (const columns of [three, 'columns=["Name"]']) {
        const { applied, output } = runOnFilledPage(
            `${table}set t1 ${columns}`,
        );
        expect(applied, columns).toBe(false);
        expect(output).toContain("Line 2: new columns need rows too");
    }
    for (const line of [
        `set t1 ${three} rows=["Ada","Pune","36"]`,
        'set t1 columns=["Who","Where"]',
        `row t1 drop Ada\nset t1 ${three}`,
    ]) {
        expect(runOnFilledPage(table + line).applied, line).toBe(true);
    }
});

test("a copy that leaves the rows of a Table under other columns is rejected", () => {
    const table = 'set t1 columns=["Name","City"] rows=["Ada","Pune"]\n';
    const three = 'columns=["Name","City","Age"]';

    for (const copy of [
        `copy t1 ${three}`,
        `copy t1\n Table ${three}`,
        `wrap t1 as Container\ncopy a1\n Table ${three}`,
    ]) {
        expect(runOnFilledPage(table + copy).output, copy).toContain("new columns need rows too");
    }
    for (const copy of [
        'copy t1 columns=["Who","Where"]',
        `copy t1 ${three} rows=["Ada","Pune","36"]`,
        `copy t1 ${three}\n Table rows=[]`,
    ]) {
        expect(runOnFilledPage(table + copy).applied, copy).toBe(true);
    }
});

test("a repeat row of several words may start with a Component name", () => {
    const labelsOf = (rows: string): unknown[] =>
        Object.values(
            runOnFilledPage(`add into n1\n repeat t\n  Badge label=$t\n${rows}`)
                .nodes,
        )
            .filter(({ id, type }) => type === "Badge" && /^a\d/.test(id))
            .map(({ props }) => props["label"]);

    expect(labelsOf("  Table service\n  Takeaway")).toEqual([
        "Table service",
        "Takeaway",
    ]);
    expect(labelsOf(" Export data\n Button group")).toEqual([
        "Export data",
        "Button group",
    ]);
    // A Node whose Prop has no name is no row.
    expect(labelsOf('  Card "Plan"\n  Takeaway')).toEqual([]);
});

test("a row may be named with a comma after it", () => {
    expect(
        runOnFilledPage("cell t1 Ada, Name=Bo").nodes["t1"]?.props["rows"],
    ).toEqual(["Bo"]);
});

test("the table commands and the checks of a Table work on a Chart", () => {
    const base = filledSession();
    const components = [...base.components, chartDefinition];
    const session = { ...base, components, catalog: pageCatalog(components) };
    const chart = applyScript({
        session,
        script: [
            "add into n1",
            ' Chart label=Orders columns=["Day","Web"] rows=[["Mon",12],["Tue",18]]',
            "cell a1 Tue Web=20",
            "row a1 add Wed 9",
        ].join("\n"),
    });
    expect(chart.session.document.nodes["a1"]?.props["rows"]).toEqual([
        "Mon",
        "12",
        "Tue",
        "20",
        "Wed",
        "9",
    ]);

    const widened = applyScript({
        session: chart.session,
        script: 'set a1 columns=["Day","Web","Shop"]',
    });
    expect(widened.applied).toBe(false);
    expect(widened.output).toContain("new columns need rows too");
});

test("a ButtonGroupSeparator is added between the Buttons of a ButtonGroup", () => {
    const { document } = pageSession();
    const components = [...pageDefinitions, buttonGroupSeparatorDefinition];
    const result = applyScript({
        session: { document, components, catalog: pageCatalog(components) },
        script: 'add into n1 ButtonGroup label="Text tools"\n Button label=Bold\n ButtonGroupSeparator\n Button label=Undo',
    });
    expect(result.output).toContain("APPLIED and valid.");

    const { nodes } = result.session.document;
    const group = Object.values(nodes).find(
        (node) => node.type === "ButtonGroup",
    );
    expect(group?.children.map((id) => nodes[id]?.type)).toEqual([
        "Button",
        "ButtonGroupSeparator",
        "Button",
    ]);
});
