// Requests on the operations hub (85 Nodes). `delta` is the change in the Node count.
import { card, eq, section } from "../query.mjs";

/** The Table whose first column is `Name`. */
const teamTable = (q) =>
    q.all("Table").find((table) => table.props.columns[0] === "Name");

export default [
    {
        id: "O01",
        delta: 0,
        prompt: 'Change the heading "Acme Operations" to "Acme Workspace", change the line under it to "Everything your teams are working on.", rename the "New project" button to "Create project", and rename the section heading "Recent activity" to "Latest activity".',
        check: (q) => ({
            heading: q.has("Text", { text: "Acme Workspace", as: "h1" }),
            tagline: q.has("Text", {
                text: "Everything your teams are working on.",
            }),
            button:
                q.has("Button", { label: "Create project" }) &&
                !q.has("Button", { label: "New project" }),
            section:
                q.has("Text", { text: "Latest activity", as: "h2" }) &&
                !q.has("Text", { text: "Recent activity" }),
        }),
    },
    {
        id: "O02",
        delta: 0,
        prompt: 'The "Customer portal" project is now 62% done and its status is "Active", with the same badge style as the other Active projects.',
        check: (q) => {
            const c = card(q, "Customer portal");
            return {
                badge:
                    q.in(c, "Badge", { label: "Active", variant: "success" })
                        .length === 1,
                progress: q.in(c, "Progress", { value: 62 }).length === 1,
                others:
                    q.all("Badge", { label: "Active", variant: "success" })
                        .length === 4,
            };
        },
    },
    {
        id: "O03",
        delta: 0,
        prompt: 'Make every "Archive" button a ghost button instead of an outline one.',
        check: (q) => ({
            ghost:
                q.all("Button", { label: "Archive", variant: "ghost" })
                    .length === 6,
            open:
                q.all("Button", { label: "Open", variant: "primary" })
                    .length === 6,
            invite: q.has("Button", {
                label: "Invite member",
                variant: "outline",
            }),
        }),
    },
    {
        id: "O04",
        delta: 6,
        prompt: 'Add a seventh project card after "Security audit": "Data warehouse" / "Central reporting store for finance and ops." / status "Active" / progress 5%, with the same two buttons as the other cards. Also show the projects grid two columns wide on desktop instead of three.',
        check: (q) => {
            const c = card(q, "Data warehouse");
            return {
                description:
                    c.props.description ===
                    "Central reporting store for finance and ops.",
                place:
                    q.up(c) === q.up(card(q, "Security audit")) &&
                    q.at(c) === q.at(card(q, "Security audit")) + 1,
                badge:
                    q.in(c, "Badge", { label: "Active", variant: "success" })
                        .length === 1,
                progress: q.in(c, "Progress", { value: 5 }).length === 1,
                buttons:
                    q.in(c, "Button", { label: "Open", variant: "primary" })
                        .length === 1 &&
                    q.in(c, "Button", { label: "Archive", variant: "outline" })
                        .length === 1,
                columns: String(q.up(c).props.columns) === "2",
            };
        },
    },
    {
        id: "O05",
        delta: 0,
        prompt: 'Move the whole Milestones section (its heading and its table) above the Team section, directly under the Projects section. In the row of stats, put "Team members" first.',
        check: (q) => {
            const [projects, milestones, team] = [
                "Projects",
                "Milestones",
                "Team",
            ].map((name) => section(q, name));
            const stat = q.one("Stats", { label: "Team members" });
            return {
                milestones:
                    q.up(milestones) === q.up(projects) &&
                    q.at(milestones) === q.at(projects) + 1,
                team: q.at(team) === q.at(milestones) + 1,
                table: q.in(milestones, "Table").length === 1,
                stat: q.at(stat) === 0 && q.kids(q.up(stat)).length === 4,
            };
        },
    },
    {
        id: "O06",
        delta: -10,
        prompt: 'Remove the "Billing migration" project card, remove the "On-time delivery" stat, remove the "Runbooks" resource card, and remove the "Status page" link from the footer.',
        check: (q) => ({
            card: !q.has("Card", { title: "Billing migration" }),
            stat: !q.has("Stats", { label: "On-time delivery" }),
            resource: !q.has("Card", { title: "Runbooks" }),
            link:
                !q.has("Link", { label: "Status page" }) &&
                q.has("Link", { label: "Help center" }),
        }),
    },
    {
        id: "O07",
        prompt: 'In the "Website redesign" card, add a third control after "Archive": a "Delete" button that opens a dialog. The dialog is titled "Delete project?", shows the text "This removes Website redesign and its tasks. This cannot be undone.", and holds a button "Delete project".',
        check: (q) => {
            const c = card(q, "Website redesign");
            const dialog = q.in(c, "Dialog", { title: "Delete project?" })[0];
            const archive = q.in(c, "Button", { label: "Archive" })[0];
            const words = "This removes Website redesign and its tasks. This cannot be undone.";
            return {
                trigger: dialog.props.triggerLabel === "Delete",
                text:
                    dialog.props.description === words ||
                    q.in(dialog, "Text", { text: words }).length === 1,
                button:
                    q.in(dialog, "Button", { label: "Delete project" })
                        .length === 1,
                place:
                    q.up(dialog) === q.up(archive) &&
                    q.at(dialog) === q.at(archive) + 1,
                one: q.all("Dialog").length === 1,
            };
        },
    },
    {
        id: "O08",
        delta: 1,
        prompt: 'In the Team table: Sam Okafor is now "Online", change Mia Rossi\'s role to "QA lead", and add a row: Noor Haddad / Data engineer / Amman / Online. Also add a small note under the Team table: "Updated today."',
        check: (q) => {
            const table = teamTable(q);
            const rows = q.rows(table);
            /** The row whose first cell is `name`. */
            const row = (name) => rows.find((cells) => cells[0] === name);
            const note = q.one("Text", { text: "Updated today." });
            return {
                sam: eq(row("Sam Okafor"), [
                    "Sam Okafor",
                    "Product manager",
                    "Lagos",
                    "Online",
                ]),
                mia: eq(row("Mia Rossi"), [
                    "Mia Rossi",
                    "QA lead",
                    "Milan",
                    "Offline",
                ]),
                noor: eq(row("Noor Haddad"), [
                    "Noor Haddad",
                    "Data engineer",
                    "Amman",
                    "Online",
                ]),
                rest:
                    rows.length === 9 &&
                    eq(row("Ada Lovelace"), [
                        "Ada Lovelace",
                        "Engineering lead",
                        "London",
                        "Online",
                    ]),
                note:
                    note.props.variant === "small" &&
                    q.up(note) === q.up(table) &&
                    q.at(note) === q.at(table) + 1,
            };
        },
    },
    {
        id: "O09",
        delta: 0,
        prompt: "Swap the first two project cards.",
        check: (q) => {
            const titles = q
                .kids(q.up(card(q, "Website redesign")))
                .map((node) => node.props.title);
            return {
                order: eq(titles, [
                    "Customer portal",
                    "Website redesign",
                    "Billing migration",
                    "Mobile app",
                    "Search upgrade",
                    "Security audit",
                ]),
            };
        },
    },
    {
        id: "O10",
        delta: 0,
        prompt: "Show the Resources grid two columns wide and make each of the four resource links a muted link.",
        check: (q) => {
            const grid = q.up(card(q, "Handbook"));
            return {
                columns: String(grid.props.columns) === "2",
                links: q.in(grid, "Link", { variant: "muted" }).length === 4,
                footer:
                    q.has("Link", {
                        label: "Help center",
                        variant: "inline",
                    }) &&
                    q.has("Link", { label: "Status page", variant: "inline" }),
                stats:
                    String(
                        q.up(q.one("Stats", { label: "Open tasks" })).props
                            .columns,
                    ) === "4",
            };
        },
    },
    {
        id: "O11",
        delta: 1,
        prompt: 'Add a stat "Overdue tasks" with the value 7 and the helper "+1 this week", trending down, between "Open tasks" and "Team members".',
        check: (q) => {
            const stat = q.one("Stats", { label: "Overdue tasks" });
            return {
                props:
                    String(stat.props.value) === "7" &&
                    stat.props.helper === "+1 this week" &&
                    stat.props.trend === "down",
                place:
                    q.at(stat) ===
                        q.at(q.one("Stats", { label: "Open tasks" })) + 1 &&
                    q.at(q.one("Stats", { label: "Team members" })) ===
                        q.at(stat) + 1,
            };
        },
    },
    {
        id: "O12",
        delta: 2,
        prompt: 'Add two items to the top of the Recent activity list, in this order: "Jonas rotated the deploy keys." and "Elena published the Q1 report."',
        check: (q) => {
            const texts = q.kids(q.one("List")).map((node) => node.props.text);
            return {
                order:
                    texts.length === 8 &&
                    eq(texts.slice(0, 3), [
                        "Jonas rotated the deploy keys.",
                        "Elena published the Q1 report.",
                        "Ada merged the checkout redesign.",
                    ]),
            };
        },
    },
    {
        id: "O13",
        delta: -1,
        prompt: "Turn the Recent activity list into a numbered list and remove its last item.",
        check: (q) => ({
            numbered: q.one("List").props.as === "ol",
            items:
                q.kids(q.one("List")).length === 5 &&
                !q.has("ListItem", { text: /Priya/ }) &&
                q.has("ListItem", { text: /Omar/ }),
        }),
    },
    {
        id: "O14",
        prompt: 'Put the "New project" and "Invite member" buttons in a button group labelled "Page actions".',
        check: (q) => {
            const group = q.one("ButtonGroup", { label: "Page actions" });
            return {
                first:
                    q.up(q.one("Button", { label: "New project" })) === group,
                second:
                    q.up(
                        q.one("Button", {
                            label: "Invite member",
                            variant: "outline",
                        }),
                    ) === group,
                order: q.at(q.one("Button", { label: "New project" })) === 0,
                header:
                    q.pos(group) <
                    q.pos(q.one("Stats", { label: "Active projects" })),
            };
        },
    },
    {
        id: "O15",
        delta: 0,
        prompt: 'Every project that is less than 50% done should show the badge "Behind" in the warning style instead of its current badge.',
        check: (q) => {
            /** The Props of the first Badge in the Card `title`. */
            const badge = (title) => q.in(card(q, title), "Badge")[0].props;
            /** Whether that Badge reads `Behind` in the warning style. */
            const behind = (title) =>
                badge(title).label === "Behind" &&
                badge(title).variant === "warn";
            return {
                portal: behind("Customer portal"),
                billing: behind("Billing migration"),
                audit: behind("Security audit"),
                others: [
                    "Website redesign",
                    "Mobile app",
                    "Search upgrade",
                ].every(
                    (title) =>
                        badge(title).label === "Active" &&
                        badge(title).variant === "success",
                ),
                count: q.all("Badge").length === 6,
            };
        },
    },
    {
        id: "O16",
        delta: 0,
        prompt: 'Rename the project "Mobile app" to "Field app" everywhere on the page.',
        check: (q) => {
            const c = card(q, "Field app");
            const cells = q
                .all("Table")
                .find((table) => table.props.columns[0] === "Milestone")
                .props.rows;
            return {
                card: !q.has("Card", { title: "Mobile app" }),
                progress:
                    q.in(c, "Progress")[0].props.label === "Field app progress",
                table:
                    cells.includes("Field app") &&
                    !cells.includes("Mobile app") &&
                    cells.length === 18,
                description:
                    c.props.description ===
                    "iOS and Android clients for field teams.",
            };
        },
    },
    {
        id: "O17",
        delta: -12,
        prompt: "Remove the whole Resources section and the divider above the footer.",
        check: (q) => ({
            section:
                !q.has("Text", { text: "Resources" }) &&
                !q.has("Card", { title: "Handbook" }) &&
                !q.has("Link", { label: "Open roadmap" }),
            divider: !q.has("Separator"),
            footer:
                q.has("Text", { text: "Acme Inc. Internal use only." }) &&
                q.has("Link", { label: "Help center" }),
        }),
    },
    {
        id: "O18",
        delta: 1,
        prompt: 'Add a link "View all projects" to /projects under the projects grid, and make the page container the wide size.',
        check: (q) => {
            const link = q.one("Link", {
                label: "View all projects",
                href: "/projects",
            });
            const grid = q.up(card(q, "Website redesign"));
            return {
                place:
                    q.up(link) === q.up(grid) && q.at(link) === q.at(grid) + 1,
                wide: q.one("Container").props.size === "wide",
            };
        },
    },
    {
        id: "O19",
        delta: 1,
        prompt: 'In the footer, add a link "Changelog" to /changelog between "Help center" and "Status page". It opens in a new tab.',
        check: (q) => {
            const link = q.one("Link", {
                label: "Changelog",
                href: "/changelog",
            });
            return {
                newTab: link.props.target === "_blank",
                place:
                    q.at(link) ===
                        q.at(q.one("Link", { label: "Help center" })) + 1 &&
                    q.at(q.one("Link", { label: "Status page" })) ===
                        q.at(link) + 1 &&
                    q.up(link) ===
                        q.up(q.one("Link", { label: "Help center" })),
            };
        },
    },
    {
        id: "O20",
        delta: 6,
        prompt: 'Duplicate the "Search upgrade" card right after it as "Search upgrade v2", with the status "Planned" in the same badge style as the other planned project, and progress 0%.',
        check: (q) => {
            const copy = card(q, "Search upgrade v2");
            const source = card(q, "Search upgrade");
            return {
                place:
                    q.up(copy) === q.up(source) &&
                    q.at(copy) === q.at(source) + 1,
                badge:
                    q.in(copy, "Badge", { label: "Planned", variant: "muted" })
                        .length === 1,
                progress: q.in(copy, "Progress", { value: 0 }).length === 1,
                buttons:
                    q.in(copy, "Button", { label: "Open" }).length === 1 &&
                    q.in(copy, "Button", { label: "Archive" }).length === 1,
                source:
                    q.in(source, "Badge", { label: "Active" }).length === 1 &&
                    q.in(source, "Progress", { value: 81 }).length === 1,
            };
        },
    },
    {
        id: "O21",
        delta: 0,
        prompt: 'The Team table should be compact, have the caption "Core team", and no longer show the Location column.',
        check: (q) => {
            const table = teamTable(q);
            return {
                props:
                    table.props.density === "compact" &&
                    table.props.caption === "Core team",
                columns: eq(table.props.columns, ["Name", "Role", "Status"]),
                rows:
                    table.props.rows.length === 24 &&
                    eq(table.props.rows.slice(0, 6), [
                        "Ada Lovelace",
                        "Engineering lead",
                        "Online",
                        "Lin Chen",
                        "Designer",
                        "Online",
                    ]) &&
                    eq(table.props.rows.slice(-3), [
                        "Elena Petrova",
                        "Data analyst",
                        "Online",
                    ]),
            };
        },
    },
    {
        id: "O22",
        delta: 0,
        prompt: 'Disable every "Open" button except the one in the "Website redesign" card.',
        check: (q) => ({
            kept:
                q.in(card(q, "Website redesign"), "Button", {
                    label: "Open",
                    disabled: false,
                }).length === 1,
            disabled:
                q.all("Button", { label: "Open", disabled: true }).length === 5,
            archive:
                q.all("Button", { label: "Archive", disabled: false })
                    .length === 6,
        }),
    },
];
