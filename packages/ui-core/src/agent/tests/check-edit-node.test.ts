import { expect, test } from "vitest";
import {
    containerDefinition,
    linkDefinition,
    timerDefinition,
} from "../../tests/components.js";
import { createPageHistory } from "../../page/history.js";
import { pageCatalog } from "../../page/page-catalog.js";
import { createPageDocument } from "../../page/page-document.js";
import type { PageNodeType } from "../../page/page-document.js";
import { applyScript } from "../apply-script.js";
import { filledSession } from "./page-agent-fixture.js";

/** The answer to a script on the filled page, checked against a request. */
function edit(request: string, script: string) {
    const session = { ...filledSession(), history: createPageHistory(10) };

    return { session, result: applyScript({ session, script, request }) };
}

test.each([
    ['Rename the "New" badge to "Fresh"', "set g1 label=Fresh"],
    ['Add a plan "Pro plan"', 'add into n1\n Card title="The Pro plan"'],
    ['Add "Bo" to the table', 'row t1 add "Bo"'],
    ['Rename the bar at "20%" to "Half"', "set p1 label=Half"],
    ['Add a card for the 13" and 15" models', "add into n1\n Card title=Both"],
    ['Rename the "New" badge to "Close."', "set g1 label=Close"],
    ['Delete the first "open" button', "del b1"],
    ['Rename "New" to "Fresh," please', "set g1 label=Fresh"],
    [
        'Change the title "Plan" to "" and the badge to "Fresh"',
        'set c1 title=""\nset g1 label=Fresh',
    ],
    ['Delete the Node "b1"', "del b1"],
    [
        'Set the "variant" of the first Open button to "outline"',
        "set b1 variant=outline",
    ],
    ['Put the first Open button in a "Card"', "wrap b1 as Card title=A"],
    ["Remove the last “New” badge, not “Open”", "del g1"],
    [
        "Rename the last 'Open' button to 'Users' plan'",
        'set b2 label="Users\' plan"',
    ],
    ['Set the progress to "50%"', "set p1 value=50"],
    [
        'Set the progress to "50%" and rename the badge "New" to "Hot"',
        "set p1 value=50\nset g1 label=Hot",
    ],
    ['Make the first Open button "large"', "set b1 size=lg"],
    ['Turn the first Open button "off"', "set b1 disabled=true"],
    [
        'Remove the card "Plan", not "Last week"',
        'del c1\nset x1 text="Last week"',
    ],
])("an edit that does what the request says is kept: %s", (request, script) => {
    expect(edit(request, script).result.applied).toBe(true);
});

test("a quoted string that is on neither page refuses the edit", () => {
    const { session, result } = edit(
        'Replace the "New" badge with "Yuki Tanaka"',
        "del g1",
    );

    expect(result.applied).toBe(false);
    expect(result.session).toBe(session);
    expect(result.output).toBe('REJECTED, nothing changed. The request names "Yuki Tanaka", which is not on the page after this script.');
});

test("a quoted string is still looked for when text or a Node changes too", () => {
    for (const script of [
        "set b1 size=sm label=Buy",
        "set p1 value=50\nadd into n1\n Text text=Half",
        "set b1 size=sm\ndel g1",
        "set b1 size=sm\nmove g1 into n1",
        "set b1 size=sm\nset c1 title=null",
    ]) {
        const { applied, output } = edit('Make it "large"', script).result;
        expect(applied, script).toBe(false);
        expect(output, script).toContain('names "large"');
    }
});

test("a Node whose Component the catalog lacks does not stop the check", () => {
    const { catalog, ...session } = filledSession();
    const { Badge: _, ...components } = catalog.components;

    expect(
        applyScript({
            session: { ...session, catalog: { ...catalog, components } },
            script: "set p1 value=50",
            request: 'Set the progress to "50%"',
        }).applied,
    ).toBe(true);
});

test("a refusal names each quoted string once, and every one", () => {
    const { result } = edit('Add "Zed" and "Zed" and "Yan"', "del b1");

    expect(result.output).toBe('REJECTED, nothing changed. The request names "Zed", which is not on the page after this script. The request names "Yan", which is not on the page after this script.');
});

test("a string in curly or single quotes has to be on the page", () => {
    for (const request of ["Rename it to “Keep”", "Rename it to 'Keep'"]) {
        expect(edit(request, "set b1 label=Kept").result.applied).toBe(false);
        expect(edit(request, "set b1 label=Keep").result.applied).toBe(true);
    }
});

test("an edit that only sets a link or a date need not hold the quoted words", () => {
    const definitions = [containerDefinition, linkDefinition, timerDefinition];
    const catalog = pageCatalog(definitions);
    const { session } = applyScript({
        session: {
            document: createPageDocument({
                type: "Container",
                catalog,
                generateId: () => "n1",
            }),
            catalog,
            components: definitions,
        },
        script: "add into n1\n Link label=Docs href=/docs\n Timer endsAt=2027-01-01T00:00:00Z",
    });
    const applies = (request: string, script: string): boolean =>
        applyScript({ session, script, request }).applied;

    expect(
        applies(
            'End it on "March 5, 2027"',
            "set a2 endsAt=2027-03-05T00:00:00Z",
        ),
    ).toBe(true);
    expect(
        applies('Point it to the "Plans" page', "set a1 href=/pricing"),
    ).toBe(true);
    expect(
        applies('Name it "Plans"', "set a1 href=/pricing label=Prices"),
    ).toBe(false);
});

test("a script takes off a stored Prop that the Component dropped", () => {
    const base = filledSession();
    const button = base.document.nodes["b1"] as PageNodeType;
    const session = {
        ...base,
        document: {
            ...base.document,
            nodes: {
                ...base.document.nodes,
                b1: { ...button, props: { ...button.props, tone: "loud" } },
            },
        },
    };
    const { applied, session: next } = applyScript({
        session,
        script: "set b1 tone=null label=Go",
    });

    expect(applied).toBe(true);
    expect(next.document.nodes["b1"]?.props).toEqual({
        ...button.props,
        label: "Go",
    });
});

test.each([
    ['Add a "description" to the card', "set c1 description=Hi", true],
    [
        'Put the buttons in a "ButtonGroup"',
        "wrap b1 b2 as ButtonGroup label=A",
        true,
    ],
    ['Change the text to "50% off"', 'set x1 text="50 off"', false],
    [
        "Rename the badge to \"Hot\" or 'Cold.'",
        'set g1 label="Hot or Cold"',
        true,
    ],
    ['Make it "large"', "set b1 size=sm\nrow t1 add Bo", false],
    // A value the edit gives a Node on the page may stand for the string.
    [
        'Rename the first Open button to "Buy now" and make it "large"',
        'set b1 label="Buy now" size=lg',
        true,
    ],
    [
        'Rename the first Open button to "Buy now" and make it "large"',
        'set b1 label="Buy now" size=sm',
        false,
    ],
    [
        'Rename the first Open button to "Buy now" and make it "large"',
        "set b1 label=Buy size=lg",
        false,
    ],
    // The Button had this size before, so the edit does not give it.
    [
        'Rename the first Open button to "Buy now" and make it "medium"',
        'set b1 label="Buy now"',
        false,
    ],
])(
    "the checks read the words of the request: %s | %s",
    (request, script, applied) => {
        expect(edit(request, script).result.applied).toBe(applied);
    },
);

test("straight and curly apostrophes are the same", () => {
    const curly = "Name it “Tom’s pick”";
    expect(edit(curly, 'set g1 label="Tom\'s pick"').result.applied).toBe(true);
    expect(edit(curly, "set g1 label=“Tom’s pick”").result.applied).toBe(true);
    expect(
        edit('Name it "Tom\'s pick"', "set g1 label=“Tom’s pick”").result
            .applied,
    ).toBe(true);
    expect(edit(curly, 'set g1 label="Toms pick"').result.applied).toBe(false);
});

test.each([
    ['Add a "large" Buy button', "Button label=Buy size=lg", true],
    ['Add a "small" Buy button', "Button label=Buy size=lg", false],
    ['Add a link to "Pricing"', 'Link label=Prices href=""', false],
    ['Add a link to "Pricing"', "Link label=Prices href=/", false],
    ['Add a link to "Pricing"', "Link label=Prices href=/docs", false],
    [
        'Add a "Buy now" link to the "Pricing" page',
        'Link label="Buy now" href=/pricing',
        true,
    ],
    [
        'Add a "Buy now" link to the "Pricing" page',
        "Link label=Buy href=/pricing",
        false,
    ],
    [
        'Add a "Team" link to "About us"',
        'Link label=Team href="https://acme.com/en/about-us"',
        true,
    ],
    ['Add a "Team" link to "Pricing"', "Link label=Team href=/pricing/", true],
    ['Add a "Team" link to "pricing"', "Link label=Team href=/Pricing", true],
    // The default says nothing about the string.
    ['Add a "medium" Buy button', "Button label=Buy", false],
    ['Add a "large" button "Buy now"', "Button label=Buy size=lg", false],
    ['Add a bar at "50 %"', "Progress value=50", true],
    ['Add a bar at "50 %"', "Progress value=40", false],
])(
    "a value picked for a new Node may stand for a quoted string: %s | %s",
    (request, node, applied) => {
        expect(edit(request, `add into n1\n ${node}`).result.applied).toBe(
            applied,
        );
    },
);

test("a new Node may write a quoted date in its own form", () => {
    const definitions = [containerDefinition, timerDefinition];
    const catalog = pageCatalog(definitions);
    const document = createPageDocument({
        type: "Container",
        catalog,
        generateId: () => "n1",
    });
    const adds = (date: string): boolean =>
        applyScript({
            session: { document, catalog, components: definitions },
            script: `add into n1\n Timer endsAt=${date}T00:00:00Z`,
            request: 'Add a timer that ends on "March 5, 2027"',
        }).applied;

    expect(adds("2027-03-05")).toBe(true);
    expect(adds("2027-03-06")).toBe(false);
});

test("a size set back to the default may stand for a quoted string", () => {
    const { session } = edit("", "set b1 size=lg").result;

    expect(
        applyScript({
            session,
            script: "set b1 size=md label=Buy",
            request: 'Make the first button "medium" and name it "Buy"',
        }).applied,
    ).toBe(true);
});

test("a request that quotes nothing refuses no edit", () => {
    expect(edit("Remove the last button", "del b1").result.applied).toBe(true);
});
