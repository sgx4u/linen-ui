// Requests on the account page (39 Nodes).
import { card, eq } from "../query.mjs";

export default [
    {
        id: "A01",
        delta: 0,
        prompt: 'Change the display name to "Riya S." everywhere the name is shown, the avatar included.',
        check: (q) => ({
            avatar: q.one("Avatar").props.name === "Riya S.",
            texts:
                q.all("Text", { text: "Riya S." }).length === 2 &&
                !q.has("Text", { text: "Riya Sen" }),
            email: q.has("Text", { text: "riya@example.com" }),
        }),
    },
    {
        id: "A02",
        delta: 0,
        prompt: 'The account moved to the Team plan: the badge says "Team", the Plan card says "You are on the Team plan.", and the seats are "16 of 50 seats used" with the bar at 32%.',
        check: (q) => ({
            badge: q.one("Badge").props.label === "Team",
            card: q.has("Card", {
                title: "Plan",
                description: "You are on the Team plan.",
            }),
            seats: q.has("Text", {
                text: "16 of 50 seats used",
                variant: "small",
            }),
            bar: String(q.one("Progress").props.value) === "32",
        }),
    },
    {
        id: "A03",
        delta: 0,
        prompt: "In Notifications, turn Product news on and Weekly summary off.",
        check: (q) => ({
            items: eq(
                q.kids(q.one("List")).map((node) => node.props.text),
                ["Weekly summary: off", "Mentions: on", "Product news: on"],
            ),
        }),
    },
    {
        id: "A04",
        delta: 0,
        prompt: "In Sessions, remove the iPad row and add the row ThinkPad / Pune / Yesterday at the end.",
        check: (q) => ({
            rows: eq(q.rows(q.one("Table")), [
                ["MacBook Pro", "Kolkata", "Now"],
                ["Pixel 9", "Kolkata", "2 hours ago"],
                ["ThinkPad", "Pune", "Yesterday"],
            ]),
        }),
    },
    {
        id: "A05",
        prompt: 'Replace the "Delete account" button with a dialog opened by a "Delete account" trigger. The dialog is titled "Delete account?", shows the text "This cannot be undone.", and holds a button "Yes, delete".',
        check: (q) => {
            const dialog = q.one("Dialog", { title: "Delete account?" });
            return {
                trigger: dialog.props.triggerLabel === "Delete account",
                text:
                    dialog.props.description === "This cannot be undone." ||
                    q.in(dialog, "Text", { text: "This cannot be undone." })
                        .length === 1,
                button:
                    q.in(dialog, "Button", { label: "Yes, delete" }).length ===
                    1,
                replaced:
                    !q.has("Button", { label: "Delete account" }) &&
                    q.up(dialog) === card(q, "Danger zone") &&
                    q.at(dialog) === 1,
                kept:
                    q.in(card(q, "Danger zone"), "Text", {
                        text: "Deleting your account removes all your data.",
                    }).length === 1,
            };
        },
    },
    {
        id: "A06",
        delta: 0,
        prompt: "Move the Sessions card above the Notifications card.",
        check: (q) => ({
            order: eq(
                q.all("Card").map((node) => node.props.title),
                ["Profile", "Plan", "Sessions", "Notifications", "Danger zone"],
            ),
            siblings:
                q.up(card(q, "Sessions")) === q.up(card(q, "Plan")) &&
                q.in(card(q, "Sessions"), "Table").length === 1,
        }),
    },
    {
        id: "A07",
        delta: 5,
        prompt: 'Add a card "Security" between Plan and Notifications, with the description "Protect your account.", a list of two items, "Password: changed 3 months ago" and "Two-factor: off", and an outline button "Enable two-factor".',
        check: (q) => {
            const c = card(q, "Security");
            return {
                place:
                    q.at(c) === q.at(card(q, "Plan")) + 1 &&
                    q.at(card(q, "Notifications")) === q.at(c) + 1 &&
                    q.up(c) === q.up(card(q, "Plan")),
                description: c.props.description === "Protect your account.",
                list:
                    eq(
                        q.in(c, "ListItem").map((node) => node.props.text),
                        ["Password: changed 3 months ago", "Two-factor: off"],
                    ) && q.in(c, "List").length === 1,
                button:
                    q.in(c, "Button", {
                        label: "Enable two-factor",
                        variant: "outline",
                    }).length === 1,
            };
        },
    },
    {
        id: "A08",
        delta: 2,
        prompt: 'In the Profile card, add a "Language" field after Time zone, with the value "English (UK)", in the same form as the other fields.',
        check: (q) => {
            const label = q.one("Label", { text: "Language" });
            const value = q.one("Text", { text: "English (UK)" });
            const zone = q.one("Text", { text: "Asia/Kolkata" });
            return {
                place:
                    q.up(label) === q.up(zone) &&
                    q.at(label) === q.at(zone) + 1,
                value:
                    q.up(value) === q.up(label) &&
                    q.at(value) === q.at(label) + 1,
            };
        },
    },
    {
        id: "A09",
        delta: -1,
        prompt: 'In the Plan card, remove the "View invoices" button and make "Upgrade plan" a large button.',
        check: (q) => ({
            removed: !q.has("Button", { label: "View invoices" }),
            large:
                q.one("Button", { label: "Upgrade plan" }).props.size ===
                    "lg" &&
                q.one("Button", { label: "Upgrade plan" }).props.variant ===
                    "primary",
        }),
    },
    {
        id: "A10",
        delta: 1,
        prompt: 'At the bottom of the page, add a third link "Cookies" to /cookies after Terms, and make all three of those links plain links instead of muted ones.',
        check: (q) => {
            const row = q.up(q.one("Link", { label: "Privacy" }));
            return {
                links: eq(
                    q
                        .kids(row)
                        .map((node) => [
                            node.props.label,
                            node.props.href,
                            node.props.variant,
                        ]),
                    [
                        ["Privacy", "/privacy", "plain"],
                        ["Terms", "/terms", "plain"],
                        ["Cookies", "/cookies", "plain"],
                    ],
                ),
            };
        },
    },
    {
        id: "A11",
        delta: 0,
        prompt: 'The seat count is still loading: replace the text "16 of 25 seats used" with a line-shaped loading placeholder.',
        check: (q) => {
            const skeleton = q.one("Skeleton");
            return {
                removed: !q.has("Text", { text: "16 of 25 seats used" }),
                placeholder:
                    skeleton.props.shape === "line" &&
                    q.up(skeleton) === card(q, "Plan") &&
                    q.at(skeleton) === q.at(q.one("Progress")) + 1,
            };
        },
    },
    {
        id: "A12",
        delta: 0,
        prompt: 'Make every outline button on the page a ghost button, except "Delete account".',
        check: (q) => ({
            ghost: [
                "Edit profile",
                "Change notifications",
                "Sign out everywhere",
                "View invoices",
            ].every(
                (label) => q.one("Button", { label }).props.variant === "ghost",
            ),
            kept:
                q.one("Button", { label: "Delete account" }).props.variant ===
                    "outline" &&
                q.one("Button", { label: "Upgrade plan" }).props.variant ===
                    "primary",
            card: card(q, "Danger zone").props.variant === "outline",
        }),
    },
];
