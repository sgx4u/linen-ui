import { expect, test } from "vitest";
import { slotDefinition, timerDefinition } from "../../tests/components.js";
import type { ComponentDefinitionType } from "../../definitions/definition.type.js";
import { applyScript } from "../apply-script.js";
import type { AgentSessionType } from "../change-page.js";
import {
    agentCard,
    agentCards,
    definitionsByName,
    outlineLine,
    pageOutline,
} from "../outline.js";
import {
    filledSession,
    pageDefinitions,
    pageSession,
} from "./page-agent-fixture.js";

/** The Outline of a session's page. */
function outlineText({ document, components }: AgentSessionType): string {
    return pageOutline(document, definitionsByName(components));
}

test("the Outline has a line for each Node, with the defaults left out", () => {
    const text = outlineText(filledSession());

    expect(
        text.startsWith("Page (id Type props; defaults are not shown):\n"),
    ).toBe(true);
    expect(text).toContain("n1 Container");
    expect(text).toContain(" c1 Card title=Plan");
    expect(text).toContain("  g1 Badge label=New");
    expect(text).toContain("  b1 Button label=Open");
    expect(text).toContain(" p1 Progress value=20");
    expect(text).toContain(' t1 Table columns=["Name"] rows=["Ada"]');
    expect(text).toContain(' x1 Text text="Hello world"');
    expect(text).not.toContain("size=desktop");
    expect(text).not.toContain("variant=primary");
});

test("a list Prop at its default is left out", () => {
    const [table] = pageDefinitions.filter(({ name }) => name === "Table");
    const panel = {
        ...(table as ComponentDefinitionType),
        name: "Panel",
        props: [
            {
                name: "tags",
                type: "text-list",
                required: false,
                default: ["a", "b"],
            },
        ] as const,
    };
    const node = {
        id: "n1",
        type: "Panel",
        props: { tags: ["a", "b"] },
        children: [],
    };

    expect(outlineLine(node, definitionsByName([panel]))).toBe("n1 Panel");
});

test("the cards list every Definition of the catalog", () => {
    const text = agentCards(definitionsByName(pageDefinitions));

    expect(text).toContain("Components (! required, =default, no type means text):");
    expect(text).toContain("Button (children none): label!");
    expect(text).toContain("Card (children any):");
    expect(text).toContain("Table (children none):");
    expect(text).toContain("columns:text[]");
    expect(text).toContain("Progress (children none):");
    expect(text).toContain("value:number=0, max:number=100");
    expect(text).toContain("Slot (children any)");
    expect(text).not.toContain(" — ");
});

test("a Link card lists only children that are in the Definition list", () => {
    expect(agentCards(definitionsByName(pageDefinitions))).toContain("Link (children Badge|Text):");
});

test("a card says which text is a date and time", () => {
    const byName = definitionsByName([timerDefinition]);
    expect(agentCard(timerDefinition, byName)).toBe("Timer (children none): endsAt!:date-time, label=Time remaining");
    const days = [
        {
            name: "days",
            type: "text-list",
            format: "date-time",
            required: true,
        },
    ] as const;
    expect(agentCard({ ...timerDefinition, props: days }, byName)).toContain("days!:date-time[]");
    /** The card of a text with a format. */
    const cardOf = (format: "time" | "local-date-time" | "locale") =>
        agentCard(
            {
                ...timerDefinition,
                props: [{ name: "at", type: "text", format, required: false }],
            },
            byName,
        );
    expect(cardOf("time")).toContain("at:time");
    expect(cardOf("local-date-time")).toContain("at:local-date-time");
    // Its name says enough.
    expect(cardOf("locale")).not.toContain("at:");
});

test("a card with no Props says so", () => {
    expect(agentCard(slotDefinition, definitionsByName(pageDefinitions))).toBe("Slot (children any): no props");
});

test("an Outline line writes a boolean Prop that is not the default", () => {
    const session = filledSession();
    const document = {
        ...session.document,
        nodes: {
            ...session.document.nodes,
            b1: {
                ...session.document.nodes["b1"]!,
                props: {
                    ...session.document.nodes["b1"]!.props,
                    disabled: true,
                },
            },
        },
    };

    expect(outlineText({ ...session, document })).toContain("disabled=true");
});

test("a card of a Definition that takes no children says none", () => {
    expect(
        agentCard(
            { ...slotDefinition, children: [] },
            definitionsByName(pageDefinitions),
        ),
    ).toContain("children none");
});

test("an Outline line of a type with no Definition still writes its Props", () => {
    const session = pageSession();
    const document = {
        root: "n1",
        nodes: {
            n1: {
                id: "n1",
                type: "Widget",
                props: { title: "Plain" },
                children: [],
            },
        },
    };

    expect(outlineText({ ...session, document })).toContain("n1 Widget title=Plain");
});

/** The page `script` makes from a Container, as an Outline. */
function outlineOf(script: readonly string[]): string[] {
    const { session, output } = applyScript({
        session: pageSession(),
        script: script.join("\n"),
    });
    expect(output).toContain("APPLIED");

    return outlineText(session).split("\n").slice(1);
}

test("four children of one shape are one shape line and a row each", () => {
    expect(
        outlineOf([
            "add into n1",
            " repeat plan state tone",
            "  Card title=$plan",
            "   Badge label=$state variant=$tone",
            "   Button label=Details variant=outline",
            "   Text text=Monthly",
            "  Free | Active | success",
            '  "Big team" | Active | primary',
            '  "-" | Active | success',
            '  "/" | Active | success',
        ]),
    ).toEqual([
        "n1 Container",
        " each child: Card title (Badge label=Active variant, Button label=Details variant=outline, Text text=Monthly)   (- is the default)",
        " a1 Free / a2 success / a3 / a4",
        ' a5 "Big team" / a6 - / a7 / a8',
        ' a9 "-" / a10 success / a11 / a12',
        ' a13 "/" / a14 success / a15 / a16',
    ]);
});

test("children that are few, small or of several shapes are lines", () => {
    const cards = ["A", "B", "C"].flatMap((name) => [
        ` Card title=${name}`,
        "  Badge label=New",
    ]);

    expect(outlineOf(["add into n1", ...cards])).toHaveLength(7);
    expect(outlineOf(["add into n1", ...cards, " Card title=D"])).toHaveLength(
        8,
    );
    expect(
        outlineOf([
            "add into n1",
            ...["A", "B", "C", "D"].map((name) => ` Badge label=${name}`),
        ]),
    ).toHaveLength(5);
});

test("the text null is quoted, since a bare null unsets a Prop", () => {
    expect(
        outlineOf([
            "add into n1",
            ' Card title="null"',
            " Card title=nullable",
        ]),
    ).toEqual([
        "n1 Container",
        ' a1 Card title="null"',
        " a2 Card title=nullable",
    ]);
});

test("three children, or children of three Nodes, are lines", () => {
    const card = (name: string, inner: number): string[] => [
        ` Card title=${name}`,
        ...Array.from({ length: inner }, () => "  Badge label=New"),
    ];
    const rows = (count: number, inner: number): string[] =>
        outlineOf([
            "add into n1",
            ...Array.from({ length: count }, (_, at) =>
                card(`C${at}`, inner),
            ).flat(),
        ]);

    expect(rows(3, 3)).toHaveLength(1 + 3 * 4);
    expect(rows(4, 2)).toHaveLength(1 + 4 * 3);
    expect(rows(4, 3)).toHaveLength(1 + 1 + 4);
});

test("a card writes the values of an enum with a bar between them", () => {
    const badge = pageDefinitions.find(
        ({ name }) => name === "Badge",
    ) as ComponentDefinitionType;

    expect(agentCard(badge, definitionsByName(pageDefinitions))).toBe("Badge (children none): label!, variant:primary|primary-light|primary-outline|secondary|secondary-light|secondary-outline|success|success-light|success-outline|warn|warn-light|warn-outline|danger|danger-light|danger-outline|muted|muted-light|muted-outline|outline=primary, size:xs|sm|md|lg|xl|2xl|status-sm|status|status-lg=md, radius:none|sm|md|lg|xl|2xl|3xl|4xl|full=full");
});

test("a value of word characters and . / % + - has no quotes", () => {
    const byName = definitionsByName(pageDefinitions);
    const line = (label: string): string =>
        outlineLine(
            { id: "b1", type: "Button", props: { label }, children: [] },
            byName,
        );

    expect(line("a.b/c%d+e-f_1")).toBe("b1 Button label=a.b/c%d+e-f_1");
    expect(line("null")).toBe('b1 Button label="null"');
    expect(line("a,b")).toBe('b1 Button label="a,b"');
});

test("children are rows only when every one has the shape of the first", () => {
    const card = (title: string, last: string): string[] => [
        ` Card title=${title}`,
        "  Badge label=New",
        "  Text text=Hi",
        `  ${last}`,
    ];
    const lines = outlineOf([
        "add into n1",
        ...["A", "B", "C"].flatMap((title) => card(title, "Badge label=Go")),
        ...card("D", "Text text=Go"),
    ]);

    expect(lines.join("\n")).not.toContain("each child:");
    expect(lines).toHaveLength(17);
});

test("a card leaves out a child that the catalog does not list", () => {
    const definitions = pageDefinitions.map((definition) =>
        definition.name === "Badge"
            ? { ...definition, catalog: false as const }
            : definition,
    );

    expect(agentCards(definitionsByName(definitions))).toContain("Link (children Text):");
});

test("the card of a list Prop names the values it takes", () => {
    const [button] = pageDefinitions.filter(({ name }) => name === "Button");
    const card = agentCard(
        {
            ...(button as ComponentDefinitionType),
            props: [
                {
                    name: "effects",
                    type: "text-list",
                    required: false,
                    values: ["ripple", "tilt"],
                },
            ],
        },
        new Map(),
    );

    expect(card).toContain("effects:ripple|tilt[]");
});
