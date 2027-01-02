import assert from "node:assert/strict";
import test from "node:test";

import { query } from "./query.mjs";
import {
    chains,
    components,
    failedChecks,
    pageAgentPrompt,
    requests,
    applyScript,
    sessionOn,
    startPage,
} from "./set.mjs";

// The hooks of `set.mjs` let the source be imported.
const {
    callPageAgentTool,
    createPageDocument,
    createPageHistory,
    pageDocumentProblem,
    undoBatch,
} = await import("../src/index.ts");
const { definitionsByName, outlineLine } =
    await import("../src/agent/outline.ts");

test("every checker fails on an untouched page", () => {
    for (const request of requests) {
        const page = startPage(request.page);
        assert.notDeepEqual(
            failedChecks(request, page, components),
            [],
            request.id,
        );
    }
});

test("every starting page fits the Components of the library", () => {
    for (const name of new Set(requests.map((request) => request.page))) {
        const untouched = { page: name, check: () => ({}) };
        assert.deepEqual(
            failedChecks(untouched, startPage(name), components),
            [],
            name,
        );
    }
});

test("a page that breaks the catalog, a wrong Node count and a checker that throws all fail", () => {
    const page = startPage("create");
    const root = page.nodes[page.root];
    const broken = {
        ...page,
        nodes: { [page.root]: { ...root, type: "Nothing" } },
    };
    const request = { page: "create", check: () => ({}), delta: 2 };
    const failed = failedChecks(request, broken, components);

    assert.equal(failed.length, 2);
    assert.match(failed[0], /^catalog: /);
    assert.equal(failed[1], "0 more Nodes, not 2");
    assert.deepEqual(
        failedChecks(
            { page: "create", check: (q) => ({ card: q.one("Card") }) },
            page,
            components,
        ),
        ["expected one Card {}, found 0"],
    );
});

test("the requests of a chain are on one page", () => {
    for (const chain of chains) {
        assert.equal(new Set(chain.map((request) => request.page)).size, 1);
    }
});

test("an id names one request", () => {
    const ids = requests.map((request) => request.id);
    assert.equal(new Set(ids).size, ids.length);
});

test("the prompt shows an added Component, and its checker tells a right look from a wrong one", () => {
    const request = requests.find((entry) => entry.id === "N08");
    const session = sessionOn(startPage(request.page), components);
    const { system } = pageAgentPrompt({
        request: request.prompt,
        document: session.document,
        components,
        answer: "text",
    });
    assert.match(system, /^Background /m);

    for (const [look, failed] of [
        ["", []],
        [" variant=pattern", ["gradient"]],
    ]) {
        const result = applyScript({
            session,
            script: `add into n1\n Background${look}`,
        });
        assert.deepEqual(
            failedChecks(request, result.session.document, components),
            failed,
        );
    }
});

test("a part added in the wrong place is a wrong answer", () => {
    const breadcrumb = [
        " Breadcrumb",
        "  Link label=Home href=/",
        "  Link label=Shop href=/shop",
        "  Link label=Orders href=/orders active=true",
    ].join("\n");
    const timer = ' Timer endsAt=2027-02-02T09:00:00Z label="Time to the beta launch"';
    const heading = 'Text text="Release plan" as=h2 variant=title';
    const timeline = [
        " Timeline",
        "  TimelineItem text=Design status=completed",
        "  TimelineItem text=Build status=active",
        "  TimelineItem text=Launch",
    ].join("\n");
    const chat = [
        " Card title=Support",
        '  Message text="How can we help?" name="Ada Lin"',
        '  Message text="Please change my invoice address." name="Riya Sen" align=end',
    ].join("\n");
    const empty = ' Empty title="Nothing is low" description="Every product is well stocked."';
    const dialog = ' Dialog triggerLabel="Delete account" title="Delete account?" description="This cannot be undone."\n  Button label="Yes, delete"';

    for (const [id, right, ...wrongs] of [
        // Above the header row, and inside it.
        ["N01", `add before a2\n${breadcrumb}`, `add after a3\n${breadcrumb}`],
        // A section of its own; a timeline outside it; a section too far down.
        [
            "N04",
            `add after a56\n Stack gap=md\n  ${heading}\n${timeline.replace(/^/gm, " ")}`,
            `add into a56\n${timeline}\nadd after a56\n Stack gap=md\n  ${heading}`,
            `add after a59\n Stack gap=md\n  ${heading}\n${timeline.replace(/^/gm, " ")}`,
        ],
        // Under the header row; in the footer; under the stats.
        [
            "N05",
            `add after a2\n${timer}`,
            `add after a81\n${timer}`,
            `add after a9\n${timer}`,
        ],
        // After the Plan card, and inside the Profile card.
        ["N06", `add after a18\n${chat}`, `add after a14\n${chat}`],
        // Under the "Low stock" heading, and above it.
        [
            "N03",
            `add after a55\n${empty}\ndel a56`,
            `add before a55\n${empty}\ndel a56`,
        ],
        // In the place of the button, and above the text.
        [
            "A05",
            `add after a34\n${dialog}\ndel a35`,
            `add before a34\n${dialog}\ndel a35`,
        ],
    ]) {
        const request = requests.find((entry) => entry.id === id);
        /** The checks that fail once `script` is applied. */
        const failedAfter = (script) => {
            const { applied, output, session } = applyScript({
                session: sessionOn(startPage(request.page), components),
                script,
                request: request.prompt,
            });
            assert.equal(applied, true, output);

            return failedChecks(request, session.document, components);
        };
        assert.deepEqual(failedAfter(right), [], id);
        const place = id === "A05" ? "replaced" : "place";
        for (const wrong of wrongs) {
            assert.deepEqual(failedAfter(wrong), [place], wrong);
        }
    }
});

test("the finished operations hub passes its creation request, and fails with two sections swapped", () => {
    const request = requests.find(({ id }) => id === "C01");
    const page = startPage("ops");
    assert.deepEqual(failedChecks(request, page, components), []);

    const { session } = applyScript({
        session: sessionOn(page, components),
        script: "move a68 before a59",
    });
    assert.deepEqual(failedChecks(request, session.document, components), [
        "headings",
    ]);
});

test("every checker of the big chain still passes at the end of the chain", () => {
    const chain = chains.find(([first]) => first.page === "big");
    const start = startPage("big");
    const soldOut = requests.find(({ id }) => id === "B04");
    const page = query(start);
    const scripts = {
        B01: 'set Text[as=h1] text="Summit Gear: winter catalogue"',
        B04: page
            .all("Card")
            .filter((node) => page.in(node, "Badge", { label: "Sold out" })[0])
            .map((node) => page.in(node, "Button", { label: "Add to cart" })[0])
            .map((button) => `set ${button.id} disabled=true`)
            .join("\n"),
        B07: 'set Card[title="Dune backpack"] > Text:first text=$99\nset Card[title="Everest backpack"] > Text:first text=$149',
        B08: "set Grid columns=4",
        B11: `add before ${page.up(page.one("Text", { text: "Tents" })).id}\n Card title="Winter sale" description="Up to 30% off selected gear until 31 January."\n  Button label="Shop the sale"`,
    };
    let session = sessionOn(start, components);
    for (const { id } of chain) {
        const result = applyScript({ session, script: scripts[id] });
        assert.equal(result.applied, true, `${id}: ${result.output}`);
        ({ session } = result);
    }

    for (const request of chain) {
        assert.deepEqual(
            failedChecks(
                { ...request, delta: undefined },
                session.document,
                components,
            ),
            [],
            request.id,
        );
    }

    // A sold-out product that can still be bought is a wrong page.
    const button = scripts.B04.split(" ")[1];
    session.document.nodes[button].props.disabled = false;
    assert.deepEqual(
        failedChecks(
            { ...soldOut, delta: undefined },
            session.document,
            components,
        ),
        ["disabled"],
    );
});

/** The Nodes at and below `id`, without their ids, indented by depth. */
function linesOf(document, id, depth = 0) {
    const node = document.nodes[id];
    const line = outlineLine(node, definitionsByName(components));

    return [
        " ".repeat(depth) + line.replace(/^\S+ /, ""),
        ...node.children.flatMap((child) =>
            linesOf(document, child, depth + 1),
        ),
    ];
}

test("the Outline lines of a page, added to an empty one, make it again", () => {
    for (const name of ["account", "big", "ops", "store"]) {
        const session = sessionOn(startPage(name), components);
        const { document, catalog } = session;
        const [, ...lines] = linesOf(document, document.root);
        const empty = createPageDocument({ type: "Container", catalog });
        const made = applyScript({
            session: { ...session, document: empty },
            script: [`add into ${empty.root}`, ...lines].join("\n"),
        });

        assert.equal(made.applied, true, made.output);
        assert.deepEqual(
            linesOf(made.session.document, empty.root).slice(1),
            lines,
            name,
        );
    }
});

test("a conversation of edits keeps the page valid, and each undo takes one back", () => {
    let session = {
        ...sessionOn(startPage("store"), components),
        history: createPageHistory(10),
    };
    const pages = [session.document];
    let conversation;

    for (const [request, script] of [
        [
            'Rename the card "Canvas tent" to "Dome tent"',
            'set Card[title="Canvas tent"] title="Dome tent"',
        ],
        [
            'Copy the "Dome tent" card as "Tarp", and add the order #1049',
            'copy Card[title="Dome tent"] title=Tarp\nrow Table add first #1049 | Tara Blake | $89.00 | Pending',
        ],
        [
            'Remove the "Tarp" card and the last item of the list',
            "Here is the script:\n```\ndel Card[title=Tarp]\ndel List > ListItem:last\n```",
        ],
    ]) {
        const prompt = pageAgentPrompt({
            request,
            document: session.document,
            components,
            ...(conversation && { conversation }),
        });
        assert.equal(prompt.fresh, conversation === undefined);

        const answer = callPageAgentTool({
            session,
            name: "change_page",
            input: { script },
            request,
        });
        assert.equal(answer.applied, true, answer.output);
        ({ session } = answer);
        pages.push(session.document);
        conversation = { document: session.document, length: 0 };
        assert.equal(pageDocumentProblem(session), undefined);
    }

    for (const page of pages.slice(0, -1).reverse()) {
        const undone = undoBatch(session);
        assert.deepEqual(undone.document, page);
        session = { ...session, ...undone };
    }
});

/** A right answer to each request of `cases/interactive.mjs`. */
const interactiveScripts = {
    I01: `add before Card[title="Danger zone"]
 Accordion
  repeat title text
   AccordionItem title="$title"
    Text text="$text"
   Can I change my plan? | Yes, at any time.
   Do you give refunds? | Within 30 days.
   Is my data safe? | It is encrypted.`,
    I02: `add before a18
 Tabs label="Account settings" tabs=["Plan","Notifications"]
  TabPanel value=Plan
  TabPanel value=Notifications
move a18 into TabPanel:first
move a24 into TabPanel:last`,
    I03: `add before a77
 Stack
  Text text="Ask us" as=h2 variant=title
  Form action=/ask
   Input label=Name name=name required=true
   Input label=Email name=email type=email required=true
   Select label=Topic name=topic options=["Order","Return","Other"]
   Textarea label=Message name=message
   Button label=Send type=submit`,
    I04: `add after a9
 Chart label="Tasks per month" kind=line columns=["Month","Opened","Closed"] rows=["October","35","31","November","40","42","December","44","38"]`,
    I05: `del a55
add into a53
 DataTable caption=Team pageSize=5 columns=["Name","Role","Location","Status"] rows=["Ada Lovelace","Engineering lead","London","Online","Lin Chen","Designer","Singapore","Online","Sam Okafor","Product manager","Lagos","Away","Mia Rossi","QA engineer","Milan","Offline","Omar Farouk","Backend engineer","Cairo","Online","Priya Nair","Frontend engineer","Bengaluru","Online","Jonas Weber","DevOps engineer","Berlin","Away","Elena Petrova","Data analyst","Sofia","Online"]`,
    I06: `set a12 anchor=orders
set a15 anchor=products
add after a2
 Stack direction=row
  Link label=Orders href=#orders
  Link label=Products href=#products`,
    I07: `set Badge[variant=success] variant=success-light
set Badge[variant=warn] variant=warn-light
set Badge[variant=danger] variant=danger-light
set Separator variant=dashed`,
    I08: `add after a2
 Stepper defaultValue=2
  Step title=Design
  Step title=Build
  Step title=Beta
  Step title=Launch`,
    I09: `add after a8
 DropdownMenu label=More
  DropdownMenuItem label=Import href=/import
  DropdownMenuItem label=Export href=/export
  DropdownMenuItem label=Settings href=/settings`,
    I10: `add after a15
 Sheet title=Filters triggerLabel=Filters side=left
  Checkbox label=Active defaultChecked=true
  Checkbox label="At risk"`,
    I11: `add after a17
 Carousel label="Top products" perView=3
move a18 into Carousel
move a24 into Carousel
move a30 into Carousel
move a36 into Carousel
move a42 into Carousel
move a48 into Carousel
del a17`,
    I12: `add into a68
 TreeView label=Documents defaultExpanded=["Policies"]
  TreeItem label=Policies
   TreeItem label=Leave
   TreeItem label=Travel
  TreeItem label=Templates`,
    I13: `add before a25
 Switch label="Weekly summary" defaultChecked=true
 Switch label=Mentions defaultChecked=true
 Switch label="Product news"
del a25`,
    I14: `add after a68
 Card title="Book a room"
  Form action=/rooms
   DateTimePicker label=Start name=start
   Slider label=People name=people min=1 max=12 defaultValue=4
   RadioGroup label=Layout name=layout options=["Board","Theatre"] defaultValue=Board
   Button label=Book type=submit`,
    I15: `wrap a6 as Tooltip label="Starts an empty order"
add after a3
 Popover title="Opening hours" triggerLabel="Opening hours" description="Every day from 9 to 18."`,
};

/** A right answer to each request of `cases/looks.mjs`. */
const lookScripts = {
    L01: `set Button[label="Delete account"] variant=danger-light`,
    L02: `set Progress size=lg fill=striped`,
    L03: `set Badge[label="In stock"] size=status
set Badge[label="Low stock"] size=status
set Badge[label="Sold out"] size=status`,
    L04: `set Link[label="Help center"] button=outline size=sm`,
    L05: `add into Container
 Timeline variant=filled size=sm
  TimelineItem text=Design status=completed
  TimelineItem text=Build status=active
  TimelineItem text=Launch`,
    L06: `add into Card[title="Plan"]
 RadioGroup label=Plan variant=card orientation=horizontal options=["Free","Pro","Team"] defaultValue=Pro`,
};

/** A right answer to each request of `cases/agents.mjs`. */
const agentScripts = {
    G01: `add before a2
 NavigationMenu
  NavigationMenuItem label=Products
   Link label=Tents href=/tents
   Link label=Boots href=/boots
  NavigationMenuItem label=Prices href=/prices`,
    G02: `wrap a1 as Sidebar title=Northwind links=["Home","Account","Billing"] hrefs=["/","/account","/billing"] current=/account`,
    G03: `add before a33
 Questionnaire action=/survey
  QuestionnaireItem name=team title="How large is your team?" options=["Only me","2 to 10","More than 10"] required=true
  QuestionnaireItem name=tools title="What do you use?" options=["Web","Mobile","Desktop"] multiple=true`,
    G04: `add after a16
 Agent
  AgentLine kind=reasoning output="The build is slow because of the images."
  AgentLine kind=terminal title="pnpm build" status=error output="Out of memory"`,
    G05: `add after a70
 Agent
  AgentLine kind=plan title="Move the docs" status=running items=["Copy the pages","Fix the links","Publish"] completed=1`,
    G06: `add after a68
 Stack
  Text text=Repository as=h2 variant=title
  FileTree label=Repository files=["src/app.ts","src/pages/home.ts","README.md"]`,
    G07: `add before a77
 Chat title="Ask the store" action=/chat
  Message text="Do you ship to Norway?" align=end
  Message text="Yes, in five days."`,
    G08: `add before a56
 Drawer title="Low stock" triggerLabel="Show low stock"
move a56 into Drawer
del a55`,
    G09: `add before a2
 Menubar label="Main menu"
  MenubarMenu label=File
   DropdownMenuItem label=New href=/new
   DropdownMenuItem label=Export href=/export
  MenubarMenu label=Help
   DropdownMenuItem label=Guide href=/guide`,
    G10: `add after a58
 InlineCitation text="The beta launch moved to 2 February." sources=["https://example.com/notes"]`,
};

/** A right answer to requests whose checkers name a Prop or a value of the page. */
const otherScripts = {
    O10: `set a70 columns=2
set a70 > Card > Link variant=muted`,
    T05: `add before a33
 Card title="Invite teammates"
  Form label="Invite teammates" action=/invite
   TagsInput label="Email addresses" name=emails max=5
   PasswordInput label="Your password" name=password required=true
   Button label="Send invites" type=submit`,
};

test("a right script passes the checker of its request", () => {
    for (const [id, script] of Object.entries({
        ...agentScripts,
        ...interactiveScripts,
        ...lookScripts,
        ...otherScripts,
    })) {
        const request = requests.find((entry) => entry.id === id);
        const { session } = applyScript({
            session: sessionOn(startPage(request.page), components),
            script,
        });
        assert.deepEqual(
            failedChecks(request, session.document, components),
            [],
            id,
        );
    }
});
