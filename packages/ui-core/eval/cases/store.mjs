// Requests on the store dashboard (82 Nodes).
import { card, eq, section } from "../query.mjs";

const products = [
    "Trail backpack",
    "Canvas tent",
    "Down jacket",
    "Hiking boots",
    "Head torch",
    "Water filter",
];

export default [
    {
        id: "S01",
        delta: 0,
        prompt: 'Rename the store: the heading becomes "Northwind Outdoors" and the footer line becomes "Northwind Outdoors Ltd."',
        check: (q) => ({
            heading:
                q.has("Text", { text: "Northwind Outdoors", as: "h1" }) &&
                !q.has("Text", { text: "Northwind Store" }),
            footer:
                q.has("Text", {
                    text: "Northwind Outdoors Ltd.",
                    variant: "small",
                }) && !q.has("Text", { text: "Northwind Traders" }),
        }),
    },
    {
        id: "S02",
        delta: 0,
        prompt: 'Order #1042 has shipped: set its status to "Shipped". Add a new order as the first row of the orders table: #1049 / Tara Blake / $89.00 / Pending.',
        check: (q) => {
            const rows = q.rows(q.one("Table"));
            return {
                added: eq(rows[0], [
                    "#1049",
                    "Tara Blake",
                    "$89.00",
                    "Pending",
                ]),
                shipped: eq(
                    rows.find((cells) => cells[0] === "#1042"),
                    ["#1042", "Zara Ali", "$410.00", "Shipped"],
                ),
                rest:
                    rows.length === 9 &&
                    eq(rows[1], ["#1048", "Maya Patel", "$212.00", "Paid"]) &&
                    eq(rows[3], ["#1046", "Aiko Mori", "$340.00", "Pending"]) &&
                    eq(rows[8], ["#1041", "Ivan Petrov", "$64.00", "Paid"]),
            };
        },
    },
    {
        id: "S03",
        delta: -1,
        prompt: 'The "Canvas tent" is sold out: show the badge "Sold out" in the same style as the other sold-out product, and take it off the Low stock list.',
        check: (q) => ({
            badge:
                q.in(card(q, "Canvas tent"), "Badge", {
                    label: "Sold out",
                    variant: "danger",
                }).length === 1,
            list:
                q.kids(q.one("List")).length === 4 &&
                !q.has("ListItem", { text: /Canvas tent/ }),
            torch:
                q.in(card(q, "Head torch"), "Badge", {
                    label: "Low stock",
                    variant: "warn",
                }).length === 1,
        }),
    },
    {
        id: "S04",
        delta: 0,
        prompt: "Raise the price of every product in Top products by $10.",
        check: (q) => {
            /** The text of the first Text in the Card `title`. */
            const price = (title) => q.in(card(q, title), "Text")[0].props.text;
            return {
                prices: eq(products.map(price), [
                    "$139",
                    "$359",
                    "$199",
                    "$169",
                    "$49",
                    "$55",
                ]),
                stats:
                    q.has("Stats", { label: "Avg. order", value: "$154" }) &&
                    q.has("Stats", { label: "Revenue", value: "$48,200" }),
            };
        },
    },
    {
        id: "S05",
        delta: 0,
        prompt: 'Make all "Edit product" buttons small ghost buttons.',
        check: (q) => ({
            buttons:
                q.all("Button", {
                    label: "Edit product",
                    variant: "ghost",
                    size: "sm",
                }).length === 6,
            others:
                q.has("Button", {
                    label: "Export orders",
                    variant: "outline",
                    size: "md",
                }) &&
                q.has("Button", {
                    label: "New order",
                    variant: "primary",
                    size: "md",
                }),
        }),
    },
    {
        id: "S06",
        delta: 6,
        prompt: 'Add a product at the start of the Top products grid, built like the other product cards: "Camp stove" / "Two-burner stove with a wind guard." / image /img/stove.jpg / $74 / "In stock".',
        check: (q) => {
            const c = card(q, "Camp stove");
            return {
                place:
                    q.up(c) === q.up(card(q, "Trail backpack")) &&
                    q.at(c) === 0,
                description:
                    c.props.description ===
                    "Two-burner stove with a wind guard.",
                image:
                    q.in(c, "Image", {
                        src: "/img/stove.jpg",
                        alt: "Camp stove",
                    }).length === 1,
                price:
                    q.in(c, "Text", { text: "$74", variant: "subtitle" })
                        .length === 1,
                badge:
                    q.in(c, "Badge", { label: "In stock", variant: "success" })
                        .length === 1,
                button:
                    q.in(c, "Button", {
                        label: "Edit product",
                        variant: "outline",
                    }).length === 1,
            };
        },
    },
    {
        id: "S07",
        delta: 0,
        prompt: "Move the Low stock section so it sits right under the row of stats.",
        check: (q) => {
            const stats = q.up(q.one("Stats", { label: "Revenue" }));
            const low = section(q, "Low stock");
            return {
                place:
                    q.up(low) === q.up(stats) && q.at(low) === q.at(stats) + 1,
                orders: q.at(section(q, "Recent orders")) === q.at(low) + 1,
                list: q.in(low, "ListItem").length === 5,
            };
        },
    },
    {
        id: "S08",
        delta: -1,
        prompt: "Remove the Refunds stat and show the row of stats three columns wide.",
        check: (q) => ({
            removed:
                !q.has("Stats", { label: "Refunds" }) &&
                q.all("Stats").length === 3,
            columns:
                String(
                    q.up(q.one("Stats", { label: "Revenue" })).props.columns,
                ) === "3",
        }),
    },
    {
        id: "S09",
        prompt: 'In the "Trail backpack" card, replace the "Edit product" button with a button group labelled "Product actions" that holds two buttons: "Edit product" (outline) and "Duplicate" (ghost).',
        check: (q) => {
            const c = card(q, "Trail backpack");
            const group = q.in(c, "ButtonGroup", {
                label: "Product actions",
            })[0];
            return {
                group: q.up(group) === c && q.at(group) === 2,
                buttons: eq(
                    q
                        .kids(group)
                        .map((node) => [
                            node.type,
                            node.props.label,
                            node.props.variant,
                        ]),
                    [
                        ["Button", "Edit product", "outline"],
                        ["Button", "Duplicate", "ghost"],
                    ],
                ),
                clean:
                    q.kids(c).every((node) => node.type !== "Button") &&
                    q.all("Button", { label: "Edit product" }).length === 6,
            };
        },
    },
    {
        id: "S10",
        delta: 0,
        prompt: 'Dana Kim has left the support team: remove her, and add "Yuki Tanaka" at the end of the team, in the same form as the others.',
        check: (q) => {
            const row = q.up(q.up(q.one("Avatar", { name: "Femi Ade" })));
            const last = q.kids(row).at(-1);
            return {
                removed:
                    !q.has("Avatar", { name: "Dana Kim" }) &&
                    !q.has("Text", { text: "Dana Kim" }),
                added:
                    q.kids(row).length === 4 &&
                    eq(
                        q
                            .kids(last)
                            .map((node) => [
                                node.type,
                                node.props.name ?? node.props.text,
                            ]),
                        [
                            ["Avatar", "Yuki Tanaka"],
                            ["Text", "Yuki Tanaka"],
                        ],
                    ),
                form:
                    last.type === "Stack" &&
                    last.props.direction === "row" &&
                    last.props.align === "center",
            };
        },
    },
    {
        id: "S11",
        delta: 0,
        prompt: "Sort the Low stock list so the item with the fewest left comes first.",
        check: (q) => ({
            order: eq(
                q.kids(q.one("List")).map((node) => node.props.text),
                [
                    "Dry bag: 1 left",
                    "Camp mug: 2 left",
                    "Canvas tent: 3 left",
                    "Trekking poles: 5 left",
                    "Head torch: 6 left",
                ],
            ),
        }),
    },
    {
        id: "S12",
        prompt: 'Add an "Order notes" section after the Support team section and before the divider, in the same form as the other sections: the heading, then the paragraph "Orders placed after 4pm ship the next day."',
        check: (q) => {
            const heading = q.one("Text", { text: "Order notes" });
            const note = q.one("Text", {
                text: "Orders placed after 4pm ship the next day.",
            });
            return {
                heading:
                    heading.props.as === "h2" &&
                    heading.props.variant === "title",
                order:
                    q.pos(heading) >
                        q.pos(q.one("Avatar", { name: "Rosa Vega" })) &&
                    q.pos(note) === q.pos(heading) + 1 &&
                    q.pos(note) < q.pos(q.one("Separator")),
                form:
                    q.up(heading) === q.up(note) &&
                    q.up(heading).type === "Stack" &&
                    q.up(q.up(heading)) === q.up(q.one("Separator")),
            };
        },
    },
    {
        id: "S13",
        delta: 0,
        prompt: 'Refunds did not move this week: set its trend to neutral and its helper to "Same as last week". Revenue is now $51,900.',
        check: (q) => ({
            refunds: q.has("Stats", {
                label: "Refunds",
                trend: "neutral",
                helper: "Same as last week",
                value: "9",
            }),
            revenue: q.has("Stats", {
                label: "Revenue",
                value: "$51,900",
                trend: "up",
            }),
        }),
    },
    {
        id: "S14",
        prompt: 'In the support team, make every avatar large and show the role "Support" as small text right after each name.',
        check: (q) => {
            const names = ["Dana Kim", "Femi Ade", "Lars Holm", "Rosa Vega"];
            return {
                avatars: names.every(
                    (name) => q.one("Avatar", { name }).props.size === "lg",
                ),
                roles:
                    q.all("Text", { text: "Support", variant: "small" })
                        .length === 4 &&
                    names.every(
                        (name) =>
                            q.pos(
                                q
                                    .all("Text", { text: "Support" })
                                    .find(
                                        (node) =>
                                            q.pos(node) >
                                            q.pos(
                                                q.one("Text", { text: name }),
                                            ),
                                    ),
                            ) ===
                            q.pos(q.one("Text", { text: name })) + 1,
                    ),
            };
        },
    },
];
