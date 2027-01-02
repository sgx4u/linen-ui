/** Requests for the Components that take what they show as lists of text. */
import { card, eq, section } from "../query.mjs";

export default [
    {
        id: "T01",
        page: "ops",
        prompt: 'At the end of the Projects section, add a board "Launch board" with the columns To do, Doing and Done. "Write the guide" and "Record the demo" are in To do, "Test the import" is in Doing and "Pick a date" is in Done.',
        check: (q) => {
            const { label, columns, cards, cardColumns } =
                q.one("Kanban").props;
            return {
                label: label === "Launch board",
                columns: eq(columns, ["To do", "Doing", "Done"]),
                cards: eq(
                    cards
                        .map(
                            (words, index) => `${words}: ${cardColumns[index]}`,
                        )
                        .sort(),
                    [
                        "Pick a date: Done",
                        "Record the demo: To do",
                        "Test the import: Doing",
                        "Write the guide: To do",
                    ],
                ),
                place:
                    q.pos(section(q, "Projects")) < q.pos(q.one("Kanban")) &&
                    q.pos(q.one("Kanban")) < q.pos(section(q, "Team")),
            };
        },
    },
    {
        id: "T02",
        page: "ops",
        prompt: 'At the end of the Milestones section, add a calendar of events that opens on February 2027: "Beta launch" on 2 February 2027, all day, and "Release review" on 16 February 2027 from 10:00 to 11:00, in the warning color.',
        check: (q) => {
            const calendar = q.one("EventCalendar");
            const { titles, starts, ends, colors, defaultDate } =
                calendar.props;
            const launch = titles.indexOf("Beta launch");
            const review = titles.indexOf("Release review");
            return {
                titles: titles.length === 2 && launch >= 0 && review >= 0,
                launch: starts[launch] === "2027-02-02",
                review:
                    starts[review].startsWith("2027-02-16T10:00") &&
                    ends?.[review]?.startsWith("2027-02-16T11:00") === true,
                color: colors?.[review] === "warn",
                opens: defaultDate?.startsWith("2027-02") === true,
                place:
                    q.pos(section(q, "Milestones")) < q.pos(calendar) &&
                    q.pos(calendar) < q.pos(section(q, "Recent activity")),
            };
        },
    },
    {
        id: "T03",
        page: "ops",
        delta: 1,
        prompt: "In the Handbook card, above its link, list the owner (Ada), the version (3.2) and the last change (12 January), each name beside its value.",
        check: (q) => {
            const handbook = card(q, "Handbook");
            const list = q.one("DescriptionList");
            return {
                details: eq(list.props.details, ["Ada", "3.2", "12 January"]),
                terms: list.props.terms.length === 3,
                beside: list.props.orientation === "horizontal",
                place:
                    q.in(handbook, "DescriptionList").length === 1 &&
                    q.pos(list) <
                        q.pos(q.one("Link", { label: "Open handbook" })),
            };
        },
    },
    {
        id: "T04",
        page: "store",
        prompt: 'Before the Support team section, add a heatmap "Orders by day" with the days Mon, Tue and Wed as columns. Morning had 4, 7 and 2 orders, and evening had 9, 12 and 5. Show the numbers in the squares.',
        check: (q) => {
            const heatmap = q.one("Heatmap");
            const cells = heatmap.props.rows.map(String);
            return {
                label: heatmap.props.label === "Orders by day",
                days: eq(heatmap.props.columns.slice(-3), [
                    "Mon",
                    "Tue",
                    "Wed",
                ]),
                values: eq(
                    cells.filter((cell) => /^\d+$/.test(cell)),
                    ["4", "7", "2", "9", "12", "5"],
                ),
                numbers: heatmap.props.showValues === true,
                place: q.pos(heatmap) < q.pos(section(q, "Support team")),
            };
        },
    },
    {
        id: "T05",
        page: "account",
        prompt: 'Before the Danger zone card, add a form that is sent to /invite. It asks for the email addresses to invite as tags, at most 5 of them, and for your password, which is needed, and has a "Send invites" button.',
        check: (q) => {
            const form = q.one("Form");
            const tags = q.in(form, "TagsInput")[0];
            const password = q.in(form, "PasswordInput")[0];
            return {
                action: form.props.action === "/invite",
                tags: tags.props.max === 5 && tags.props.name !== undefined,
                password:
                    password.props.required === true &&
                    password.props.name !== undefined,
                button:
                    q.in(form, "Button", { label: "Send invites" }).length ===
                    1,
                place: q.pos(form) < q.pos(card(q, "Danger zone")),
            };
        },
    },
];
