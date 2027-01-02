/** Requests for the Components a reader presses, types in or opens. */
import { card, eq, section } from "../query.mjs";

/** The `anchor` of the parent of the Text that reads `heading`. */
const anchorAt = (q, heading) => section(q, heading).props.anchor;

export default [
    {
        id: "I01",
        page: "account",
        prompt: 'Before the Danger zone card, add three questions that open one at a time, all closed at first: "Can I change my plan?" with "Yes, at any time.", "Do you give refunds?" with "Within 30 days.", and "Is my data safe?" with "It is encrypted."',
        check: (q) => {
            const accordion = q.one("Accordion");
            const items = q.kids(accordion);
            return {
                titles: eq(
                    items.map((item) => item.props.title),
                    [
                        "Can I change my plan?",
                        "Do you give refunds?",
                        "Is my data safe?",
                    ],
                ),
                texts: eq(
                    items.map((item) => q.in(item, "Text")[0]?.props.text),
                    [
                        "Yes, at any time.",
                        "Within 30 days.",
                        "It is encrypted.",
                    ],
                ),
                closed: (accordion.props.defaultValue ?? []).length === 0,
                single: accordion.props.multiple !== true,
                place:
                    q.pos(card(q, "Sessions")) < q.pos(accordion) &&
                    q.pos(accordion) < q.pos(card(q, "Danger zone")),
            };
        },
    },
    {
        id: "I02",
        page: "account",
        delta: 3,
        prompt: 'Show the Plan card and the Notifications card in two tabs with those names, in place of one below the other. Name the tabs "Account settings".',
        check: (q) => {
            const tabs = q.one("Tabs");
            const panels = q.kids(tabs);
            return {
                tabs: eq(tabs.props.tabs, ["Plan", "Notifications"]),
                label: tabs.props.label === "Account settings",
                values: eq(
                    panels.map((panel) => panel.props.value),
                    ["Plan", "Notifications"],
                ),
                cards:
                    q.up(card(q, "Plan")) === panels[0] &&
                    q.up(card(q, "Notifications")) === panels[1],
                first: (tabs.props.defaultValue ?? "Plan") === "Plan",
            };
        },
    },
    {
        id: "I03",
        page: "store",
        prompt: 'Before the line above the footer, add a section "Ask us" (h2) with a form that is sent to /ask. It asks for a name and an email address, which are both needed, a topic (Order, Return or Other) and a message, and has a "Send" button.',
        check: (q) => {
            const form = q.one("Form");
            const [name, email] = q.in(form, "Input");
            const [topic] = q.in(form, "Select");
            const [message] = q.in(form, "Textarea");
            const send = q.in(form, "Button", { label: "Send" })[0];
            const fields = [name, email, topic, message];
            return {
                action: form.props.action === "/ask",
                sent: (form.props.method ?? "post") === "post",
                names:
                    new Set(fields.map((field) => field.props.name)).size ===
                        4 && fields.every((field) => field.props.name),
                needed: name.props.required && email.props.required,
                email: email.props.type === "email",
                topics: eq(topic.props.options, ["Order", "Return", "Other"]),
                button: send.props.type === "submit",
                heading: q.has("Text", { text: "Ask us", as: "h2" }),
                place:
                    q.pos(section(q, "Support team")) < q.pos(form) &&
                    q.pos(form) < q.pos(q.one("Separator")),
            };
        },
    },
    {
        id: "I04",
        page: "ops",
        prompt: 'Between the row of numbers and the Projects section, add a line chart named "Tasks per month" with two lines, Opened and Closed: October 35 and 31, November 40 and 42, December 44 and 38.',
        check: (q) => {
            const chart = q.one("Chart");
            return {
                kind: chart.props.kind === "line",
                label: chart.props.label === "Tasks per month",
                series: eq(chart.props.columns.slice(1), ["Opened", "Closed"]),
                numbers: eq(
                    q.rows(chart).map((row) => row.slice(1)),
                    [
                        ["35", "31"],
                        ["40", "42"],
                        ["44", "38"],
                    ],
                ),
                place:
                    q.pos(q.one("Stats", { label: "On-time delivery" })) <
                        q.pos(chart) &&
                    q.pos(chart) < q.pos(section(q, "Projects")),
            };
        },
    },
    {
        id: "I05",
        page: "ops",
        delta: 0,
        prompt: "Let people search the Team table and sort it by its columns, with five people on a page.",
        check: (q) => {
            const table = q.one("DataTable");
            return {
                columns: eq(table.props.columns, [
                    "Name",
                    "Role",
                    "Location",
                    "Status",
                ]),
                people:
                    q.rows(table).length === 8 &&
                    eq(q.rows(table)[7], [
                        "Elena Petrova",
                        "Data analyst",
                        "Sofia",
                        "Online",
                    ]),
                pages: table.props.pageSize === 5,
                place: q.up(table) === section(q, "Team") && q.at(table) === 1,
                others: q.all("Table").length === 1,
            };
        },
    },
    {
        id: "I06",
        page: "store",
        prompt: 'Under the header row, add a row of two links that jump down this page: "Orders" to the Recent orders section, and "Products" to the Top products section.',
        check: (q) => {
            const [orders, products] = ["Orders", "Products"].map((label) =>
                q.one("Link", { label }),
            );
            return {
                orders:
                    anchorAt(q, "Recent orders") !== undefined &&
                    orders.props.href === `#${anchorAt(q, "Recent orders")}`,
                products:
                    anchorAt(q, "Top products") !== undefined &&
                    products.props.href === `#${anchorAt(q, "Top products")}`,
                place:
                    q.pos(q.one("ButtonGroup")) < q.pos(orders) &&
                    q.pos(products) <
                        q.pos(q.one("Stats", { label: "Revenue" })),
            };
        },
    },
    {
        id: "I07",
        page: "store",
        delta: 0,
        prompt: "Give the badges of the products a light look, and make the line above the footer dashed.",
        check: (q) => ({
            badges: eq(
                q.all("Badge").map((badge) => badge.props.variant),
                [
                    "success-light",
                    "warn-light",
                    "success-light",
                    "success-light",
                    "warn-light",
                    "danger-light",
                ],
            ),
            line: q.one("Separator").props.variant === "dashed",
        }),
    },
    {
        id: "I08",
        page: "ops",
        prompt: "Under the header row, show the four numbered steps of the customer portal release side by side: Design, Build, Beta and Launch. The team is at Beta now.",
        check: (q) => {
            const stepper = q.one("Stepper");
            return {
                steps: eq(
                    q.kids(stepper).map((step) => step.props.title),
                    ["Design", "Build", "Beta", "Launch"],
                ),
                current: stepper.props.defaultValue === 2,
                across:
                    (stepper.props.orientation ?? "horizontal") ===
                    "horizontal",
                place:
                    q.pos(q.one("Button", { label: "Invite member" })) <
                        q.pos(stepper) &&
                    q.pos(stepper) <
                        q.pos(q.one("Stats", { label: "Active projects" })),
            };
        },
    },
    {
        id: "I09",
        page: "ops",
        delta: 4,
        prompt: 'After "Invite member", add a "More" menu with three links: "Import" to /import, "Export" to /export and "Settings" to /settings.',
        check: (q) => {
            const menu = q.one("DropdownMenu");
            return {
                label: menu.props.label === "More",
                items: eq(
                    q.kids(menu).map(({ props }) => [props.label, props.href]),
                    [
                        ["Import", "/import"],
                        ["Export", "/export"],
                        ["Settings", "/settings"],
                    ],
                ),
                place:
                    q.up(menu) ===
                        q.up(q.one("Button", { label: "Invite member" })) &&
                    q.at(menu) === 2,
            };
        },
    },
    {
        id: "I10",
        page: "ops",
        prompt: 'Under the "Projects" heading, add a "Filters" button that opens a panel from the left edge of the window. The panel is named "Filters" too and has two boxes to tick: "Active", which is ticked, and "At risk".',
        check: (q) => {
            const sheet = q.one("Sheet");
            // A row of its own keeps the button as narrow as its words.
            const row = q.up(sheet);
            const isAlone = row.type === "Stack" && q.kids(row).length === 1;
            const top = isAlone ? row : sheet;
            const [active, risk] = q.in(sheet, "Checkbox");
            return {
                words:
                    sheet.props.title === "Filters" &&
                    sheet.props.triggerLabel === "Filters",
                side: sheet.props.side === "left",
                active:
                    active.props.label === "Active" &&
                    active.props.defaultChecked === true,
                risk:
                    risk.props.label === "At risk" &&
                    risk.props.defaultChecked !== true,
                place: q.up(top) === section(q, "Projects") && q.at(top) === 1,
            };
        },
    },
    {
        id: "I11",
        page: "store",
        delta: 0,
        prompt: "Show the top products as a carousel with three products in view, in place of the grid.",
        check: (q) => {
            const carousel = q.one("Carousel");
            return {
                products:
                    q.kids(carousel).length === 6 &&
                    q.kids(carousel).every((node) => node.type === "Card"),
                view: carousel.props.perView === 3,
                place: q.up(carousel) === section(q, "Top products"),
                grid: q.all("Grid").length === 1,
            };
        },
    },
    {
        id: "I12",
        page: "ops",
        delta: 5,
        prompt: 'At the end of the Resources section, add a tree named "Documents": "Policies", which starts open and holds "Leave" and "Travel", and then "Templates".',
        check: (q) => {
            const tree = q.one("TreeView");
            const [policies, templates] = q.kids(tree);
            return {
                label: tree.props.label === "Documents",
                top:
                    policies.props.label === "Policies" &&
                    templates.props.label === "Templates",
                inside: eq(
                    q.kids(policies).map((item) => item.props.label),
                    ["Leave", "Travel"],
                ),
                open: eq(tree.props.defaultExpanded, [
                    policies.props.value ?? "Policies",
                ]),
                place:
                    q.up(tree) === section(q, "Resources") && q.at(tree) === 2,
            };
        },
    },
    {
        id: "I13",
        page: "account",
        prompt: "Replace the list in the Notifications card with a switch for each line, on or off as it says now.",
        check: (q) => {
            const notifications = card(q, "Notifications");
            const switches = q.in(notifications, "Switch");
            return {
                labels: eq(
                    switches.map((one) => one.props.label),
                    ["Weekly summary", "Mentions", "Product news"],
                ),
                states: eq(
                    switches.map((one) => one.props.defaultChecked === true),
                    [true, true, false],
                ),
                list: !q.has("List"),
                button:
                    q.in(notifications, "Button", {
                        label: "Change notifications",
                    }).length === 1,
            };
        },
    },
    {
        id: "I14",
        page: "ops",
        prompt: 'After the Resources section, add a card "Book a room" with a form that is sent to /rooms: a day and time named "Start", a slider "People" from 1 to 12 that starts at 4, a choice "Layout" of Board or Theatre with Board chosen, and a "Book" button.',
        check: (q) => {
            const form = q.one("Form");
            const [start] = q.in(form, "DateTimePicker");
            const [people] = q.in(form, "Slider");
            const [layout] = q.in(form, "RadioGroup");
            return {
                card: q.up(form) === card(q, "Book a room"),
                action: form.props.action === "/rooms",
                start: start.props.label === "Start",
                people:
                    people.props.label === "People" &&
                    people.props.min === 1 &&
                    people.props.max === 12 &&
                    people.props.defaultValue === 4,
                layout:
                    eq(layout.props.options, ["Board", "Theatre"]) &&
                    layout.props.defaultValue === "Board",
                names: [start, people, layout].every(
                    (field) => field.props.name,
                ),
                button:
                    q.in(form, "Button", { label: "Book", type: "submit" })
                        .length === 1,
                place:
                    q.pos(section(q, "Resources")) < q.pos(form) &&
                    q.pos(form) < q.pos(q.one("Separator")),
            };
        },
    },
    {
        id: "I15",
        page: "store",
        prompt: 'When the pointer is on "New order", say "Starts an empty order". After the "Northwind Store" heading, inside the header row, add a button "Opening hours" that opens a small layer titled "Opening hours" with the text "Every day from 9 to 18."',
        check: (q) => {
            const tooltip = q.one("Tooltip");
            const popover = q.one("Popover");
            return {
                tooltip:
                    tooltip.props.label === "Starts an empty order" &&
                    eq(
                        q.kids(tooltip).map((node) => node.props.label),
                        ["New order"],
                    ),
                popover:
                    popover.props.title === "Opening hours" &&
                    popover.props.triggerLabel === "Opening hours",
                hours:
                    popover.props.description === "Every day from 9 to 18." ||
                    q.in(popover, "Text", { text: "Every day from 9 to 18." })
                        .length === 1,
                place:
                    q.up(popover) === section(q, "Northwind Store") &&
                    q.at(popover) === 1,
            };
        },
    },
];
