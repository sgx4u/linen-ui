// Creating the operations hub from an empty page.
const projects = [
    "Website redesign",
    "Customer portal",
    "Billing migration",
    "Mobile app",
    "Search upgrade",
    "Security audit",
];
export default [
    {
        id: "C01",
        prompt: 'Build this page: an operations hub. Content, top to bottom:\n\n1. A header row: the heading "Acme Operations" (h1) on the left, with the line "Projects, people and deadlines in one place." under it, and two buttons on the right: "New project" (primary) and "Invite member" (outline).\n2. A row of four stats: "Active projects" 12 (helper "+2 this month", trending up), "Open tasks" 48 (helper "-5 this week", trending down), "Team members" 9 (helper "No change"), "On-time delivery" 94% (helper "+3% this quarter", trending up).\n3. A section with the heading "Projects" (h2) and a grid of six cards, three columns on desktop. Each card has a title, a one-line description, a status badge, a progress bar, and two buttons: "Open" (primary) and "Archive" (outline). Use the badge style that fits each status best.\n   - "Website redesign" / "New marketing site for the spring launch." / status "Active" / progress 72%\n   - "Customer portal" / "Self-service accounts and invoices for customers." / status "At risk" / progress 35%\n   - "Billing migration" / "Move invoices to the new payment provider." / status "Paused" / progress 10%\n   - "Mobile app" / "iOS and Android clients for field teams." / status "Active" / progress 58%\n   - "Search upgrade" / "Faster search across documents and tickets." / status "Active" / progress 81%\n   - "Security audit" / "Yearly review of access, keys and vendors." / status "Planned" / progress 0%\n4. A section with the heading "Team" (h2) and a table with the columns Name, Role, Location, Status and these rows: Ada Lovelace / Engineering lead / London / Online; Lin Chen / Designer / Singapore / Online; Sam Okafor / Product manager / Lagos / Away; Mia Rossi / QA engineer / Milan / Offline; Omar Farouk / Backend engineer / Cairo / Online; Priya Nair / Frontend engineer / Bengaluru / Online; Jonas Weber / DevOps engineer / Berlin / Away; Elena Petrova / Data analyst / Sofia / Online.\n5. A section with the heading "Milestones" (h2) and a table with the columns Milestone, Project, Due and these rows: Design sign-off / Website redesign / 14 Jan; Beta launch / Customer portal / 2 Feb; Provider cutover / Billing migration / 20 Feb; Store submission / Mobile app / 5 Mar; Index rebuild / Search upgrade / 18 Mar; Audit report / Security audit / 30 Mar.\n6. A section with the heading "Recent activity" (h2) and a bulleted list of six items: "Ada merged the checkout redesign."; "Lin shared new portal mockups."; "Sam moved the beta launch to 2 Feb."; "Mia closed 14 regression tickets."; "Omar finished the invoice export."; "Priya fixed the mobile login screen."\n7. A section with the heading "Resources" (h2) and a grid of four cards, four columns on desktop. Each card has a title, a one-line description and a link:\n   - "Handbook" / "How we plan, build and ship." / link "Open handbook" to /handbook\n   - "Design system" / "Components, tokens and patterns." / link "Open design system" to /design\n   - "Runbooks" / "What to do when something breaks." / link "Open runbooks" to /runbooks\n   - "Roadmap" / "What is planned for the next two quarters." / link "Open roadmap" to /roadmap\n8. A divider, then a footer with the line "Acme Inc. Internal use only." and two links: "Help center" to /help and "Status page" to /status.\n\nUse the components this project already has.',
        check: (q) => ({
            header:
                q.has("Text", { text: "Acme Operations", as: "h1" }) &&
                q.has("Text", {
                    text: "Projects, people and deadlines in one place.",
                }) &&
                q.has("Button", { label: "New project", variant: "primary" }) &&
                q.has("Button", { label: "Invite member", variant: "outline" }),
            stats:
                q.all("Stats").length === 4 &&
                q.has("Stats", {
                    label: "On-time delivery",
                    value: "94%",
                    trend: "up",
                }) &&
                q.has("Stats", {
                    label: "Open tasks",
                    value: "48",
                    trend: "down",
                }),
            projects: projects.every((title) => {
                const c = q.one("Card", { title });
                return (
                    q.in(c, "Badge").length === 1 &&
                    q.in(c, "Progress").length === 1 &&
                    q.in(c, "Button", { label: "Open", variant: "primary" })
                        .length === 1 &&
                    q.in(c, "Button", { label: "Archive", variant: "outline" })
                        .length === 1
                );
            }),
            progress:
                q.in(q.one("Card", { title: "Customer portal" }), "Progress", {
                    value: 35,
                }).length === 1 &&
                q.in(q.one("Card", { title: "Search upgrade" }), "Progress", {
                    value: 81,
                }).length === 1,
            grid:
                String(
                    q.up(q.one("Card", { title: "Mobile app" })).props.columns,
                ) === "3" &&
                String(
                    q.up(q.one("Card", { title: "Roadmap" })).props.columns,
                ) === "4",
            tables:
                q.all("Table").length === 2 &&
                q.all("Table")[0].props.rows.length === 32 &&
                q.all("Table")[1].props.rows.length === 18 &&
                q.all("Table")[0].props.rows.includes("Elena Petrova") &&
                q.all("Table")[1].props.rows.includes("Audit report"),
            list:
                q.all("ListItem").length === 6 &&
                q.has("ListItem", {
                    text: "Priya fixed the mobile login screen.",
                }),
            resources:
                ["Handbook", "Design system", "Runbooks", "Roadmap"].every(
                    (title) =>
                        q.in(q.one("Card", { title }), "Link").length === 1,
                ) && q.has("Link", { label: "Open roadmap", href: "/roadmap" }),
            footer:
                q.has("Separator") &&
                q.has("Text", { text: "Acme Inc. Internal use only." }) &&
                q.has("Link", { label: "Status page", href: "/status" }) &&
                q.has("Link", { label: "Help center", href: "/help" }),
            headings: [
                "Projects",
                "Team",
                "Milestones",
                "Recent activity",
                "Resources",
            ]
                .map((text) => q.pos(q.one("Text", { text, as: "h2" })))
                .every(
                    (place, index, places) =>
                        index === 0 || places[index - 1] < place,
                ),
        }),
    },
];
