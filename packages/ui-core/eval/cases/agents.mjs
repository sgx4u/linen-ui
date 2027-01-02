/** Requests for the navigation, the questions and the parts of an AI chat. */
import { card, eq, section } from "../query.mjs";

export default [
    {
        id: "G01",
        page: "store",
        prompt: 'At the top of the page, above the header row, add the main navigation of the website: "Products", which opens to the links Tents (/tents) and Boots (/boots), and "Prices", which goes to /prices.',
        check: (q) => {
            const menu = q.one("NavigationMenu");
            const [products, prices, ...more] = q.kids(menu);
            return {
                labels: eq(
                    [products.props.label, prices.props.label, more.length],
                    ["Products", "Prices", 0],
                ),
                links: eq(
                    q
                        .in(products, "Link")
                        .map(({ props }) => [props.label, props.href]),
                    [
                        ["Tents", "/tents"],
                        ["Boots", "/boots"],
                    ],
                ),
                prices: prices.props.href === "/prices",
                place: q.pos(menu) < q.pos(q.one("Text", { as: "h1" })),
            };
        },
    },
    {
        id: "G02",
        page: "account",
        delta: 1,
        prompt: 'Put the whole page in a sidebar layout titled "Northwind", with the links Home (/), Account (/account) and Billing (/billing). The reader is on Account.',
        check: (q) => {
            const sidebar = q.one("Sidebar");
            return {
                title: sidebar.props.title === "Northwind",
                links:
                    eq(sidebar.props.links, ["Home", "Account", "Billing"]) &&
                    eq(sidebar.props.hrefs, ["/", "/account", "/billing"]),
                current: ["Account", "/account"].includes(
                    sidebar.props.current,
                ),
                holds: q.in(sidebar, "Card").length === 5,
            };
        },
    },
    {
        id: "G03",
        page: "account",
        prompt: 'Before the Danger zone card, add a short survey that asks one question at a time and is sent to /survey. First "How large is your team?" with Only me, 2 to 10 and More than 10, which needs an answer. Then "What do you use?" with Web, Mobile and Desktop, where the reader can pick several.',
        check: (q) => {
            const survey = q.one("Questionnaire");
            const [team, tools, ...more] = q
                .kids(survey)
                .map(({ props }) => props);
            return {
                action: survey.props.action === "/survey",
                titles: eq(
                    [team.title, tools.title, more.length],
                    ["How large is your team?", "What do you use?", 0],
                ),
                options:
                    eq(team.options, ["Only me", "2 to 10", "More than 10"]) &&
                    eq(tools.options, ["Web", "Mobile", "Desktop"]),
                required: team.required === true && tools.required !== true,
                multiple: tools.multiple === true && team.multiple !== true,
                place:
                    q.pos(card(q, "Sessions")) < q.pos(survey) &&
                    q.pos(survey) < q.pos(card(q, "Danger zone")),
            };
        },
    },
    {
        id: "G04",
        page: "ops",
        prompt: 'At the end of the Projects section, show what the AI agent did: it thought "The build is slow because of the images.", then ran the command "pnpm build", which failed with the output "Out of memory".',
        check: (q) => {
            const agent = q.one("Agent");
            const [thought, command, ...more] = q
                .kids(agent)
                .map(({ props }) => props);
            return {
                thought:
                    thought.kind === "reasoning" &&
                    thought.output ===
                        "The build is slow because of the images.",
                command:
                    command.kind === "terminal" &&
                    /pnpm build/.test(command.title ?? command.input) &&
                    command.output === "Out of memory" &&
                    command.status === "error",
                only: more.length === 0,
                place:
                    q.up(agent) === section(q, "Projects") && q.at(agent) === 2,
            };
        },
    },
    {
        id: "G05",
        page: "ops",
        prompt: 'In the Resources section, under the cards, show the plan of the AI agent, titled "Move the docs". It has three steps: "Copy the pages", "Fix the links" and "Publish". The first is done and it is working on the second.',
        check: (q) => {
            const { props } = q.one("AgentLine");
            return {
                kind: props.kind === "plan" && props.title === "Move the docs",
                items: eq(props.items, [
                    "Copy the pages",
                    "Fix the links",
                    "Publish",
                ]),
                state: props.completed === 1 && props.status === "running",
                place: q.up(q.one("Agent")) === section(q, "Resources"),
            };
        },
    },
    {
        id: "G06",
        page: "ops",
        prompt: 'After the Resources section, add a section "Repository" that shows these files in their folders: src/app.ts, src/pages/home.ts and README.md.',
        check: (q) => ({
            files: eq([...q.one("FileTree").props.files].sort(), [
                "README.md",
                "src/app.ts",
                "src/pages/home.ts",
            ]),
            place:
                q.at(section(q, "Repository")) ===
                    q.at(section(q, "Resources")) + 1 &&
                q.in(section(q, "Repository"), "FileTree").length === 1,
        }),
    },
    {
        id: "G07",
        page: "store",
        prompt: 'Before the line above the footer, add a chat with the store assistant titled "Ask the store". The customer wrote "Do you ship to Norway?" on the right, and the assistant answered "Yes, in five days." on the left. Below it is the field to write the next message, which is sent to /chat.',
        check: (q) => {
            const chat = q.one("Chat");
            // The field is the one of the Chat, or a PromptInput right after it.
            const [field] = q.all("PromptInput");
            const messages = q.in(chat, "Message");
            return {
                title: chat.props.title === "Ask the store",
                words: eq(
                    messages.map(({ props }) => [
                        props.text,
                        props.align ?? "start",
                    ]),
                    [
                        ["Do you ship to Norway?", "end"],
                        ["Yes, in five days.", "start"],
                    ],
                ),
                input:
                    (field ?? chat).props.action === "/chat" &&
                    (field === undefined ||
                        (q.up(field) === q.up(chat) &&
                            q.at(field) === q.at(chat) + 1)),
                place:
                    q.pos(section(q, "Support team")) < q.pos(chat) &&
                    q.pos(chat) < q.pos(q.one("Separator")),
            };
        },
    },
    {
        id: "G08",
        page: "store",
        prompt: 'Move the list of what is low on stock into a panel that slides up from the bottom edge. A "Show low stock" button in the same place opens it, and its title is "Low stock". Remove the old heading.',
        check: (q) => {
            const drawer = q.one("Drawer");
            return {
                words:
                    drawer.props.title === "Low stock" &&
                    drawer.props.triggerLabel === "Show low stock",
                side: (drawer.props.side ?? "bottom") === "bottom",
                list: q.in(drawer, "ListItem").length === 5,
                heading: !q.has("Text", { text: "Low stock" }),
                place:
                    q.pos(section(q, "Top products")) < q.pos(drawer) &&
                    q.pos(drawer) < q.pos(section(q, "Support team")),
            };
        },
    },
    {
        id: "G09",
        page: "ops",
        prompt: 'Above the header row, add a row of menus as in a desktop app, named "Main menu": "File" with New (/new) and Export (/export), and "Help" with Guide (/guide).',
        check: (q) => {
            const bar = q.one("Menubar");
            return {
                label: bar.props.label === "Main menu",
                menus: eq(
                    q
                        .kids(bar)
                        .map((menu) => [
                            menu.props.label,
                            ...q
                                .kids(menu)
                                .map(
                                    ({ props }) =>
                                        `${props.label} ${props.href}`,
                                ),
                        ]),
                    [
                        ["File", "New /new", "Export /export"],
                        ["Help", "Guide /guide"],
                    ],
                ),
                place:
                    q.pos(bar) <
                    q.pos(q.one("Text", { text: "Acme Operations" })),
            };
        },
    },
    {
        id: "G10",
        page: "ops",
        prompt: 'At the end of the Milestones section, add the sentence "The beta launch moved to 2 February." with its source, https://example.com/notes, shown in the sentence.',
        check: (q) => {
            const cited = q.one("InlineCitation");
            return {
                sources: eq(cited.props.sources, ["https://example.com/notes"]),
                words:
                    cited.props.text ===
                        "The beta launch moved to 2 February." ||
                    q.has("Text", {
                        text: "The beta launch moved to 2 February.",
                    }),
                place:
                    q.pos(section(q, "Milestones")) < q.pos(cited) &&
                    q.pos(cited) < q.pos(section(q, "Recent activity")),
            };
        },
    },
];
