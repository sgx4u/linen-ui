// Requests on the catalogue (511 Nodes: eight categories of ten products).
import { card, eq } from "../query.mjs";

/** The parent of the one h2 Text that reads `heading`. */
const section = (q, heading) =>
    q.up(q.one("Text", { text: heading, as: "h2" }));

/**
 * The text of the first child of each section, in page order: the children
 * of the parent of the `Tents` section.
 */
const sectionOrder = (q) =>
    q
        .kids(q.up(section(q, "Tents")))
        .map((node) => q.kids(node)[0]?.props.text);

export default [
    {
        id: "B01",
        delta: 0,
        prompt: 'Change the page heading to "Summit Gear: winter catalogue".',
        check: (q) => ({
            heading:
                q.one("Text", { as: "h1" }).props.text ===
                "Summit Gear: winter catalogue",
        }),
    },
    {
        id: "B02",
        delta: 0,
        prompt: 'The "Glacier lantern" is sold out: update its badge, in the same style as the other sold-out products.',
        check: (q) => ({
            badge:
                q.in(card(q, "Glacier lantern"), "Badge", {
                    label: "Sold out",
                    variant: "danger",
                }).length === 1,
            count:
                q.all("Badge", { label: "Sold out" }).length === 17 &&
                q.all("Badge", { label: "In stock" }).length === 47,
        }),
    },
    {
        id: "B03",
        delta: -63,
        prompt: "Remove the entire Navigation category.",
        check: (q) => ({
            removed:
                !q.has("Text", { text: "Navigation" }) &&
                !q.has("Card", { title: /compass/ }),
            rest: q.all("Card").length === 70,
        }),
    },
    {
        id: "B04",
        delta: 0,
        prompt: 'Disable the "Add to cart" button of every sold-out product.',
        check: (q) => {
            /** Whether the Card has a "Sold out" Badge. */
            const soldOut = (node) =>
                q.in(node, "Badge", { label: "Sold out" }).length === 1;
            const wrong = q
                .all("Card")
                .filter((node) =>
                    q
                        .in(node, "Button", { label: "Add to cart" })
                        .some(
                            (button) => button.props.disabled !== soldOut(node),
                        ),
                );
            return {
                disabled: wrong.length === 0,
                cart: q.all("Button", { label: "Add to cart" }).length === 80,
                badges: q.all("Badge", { label: "Sold out" }).length === 16,
                details:
                    q.all("Button", { label: "Details", disabled: false })
                        .length === 80,
            };
        },
    },
    {
        id: "B05",
        delta: 0,
        prompt: "Move the Footwear category to the top of the catalogue, right under the page header.",
        check: (q) => ({
            order: eq(sectionOrder(q).slice(0, 9), [
                "Summit Gear catalogue",
                "Footwear",
                "Tents",
                "Sleeping bags",
                "Backpacks",
                "Cooking",
                "Lighting",
                "Clothing",
                "Navigation",
            ]),
            whole: q.in(section(q, "Footwear"), "Card").length === 10,
        }),
    },
    {
        id: "B06",
        delta: 6,
        prompt: 'Add a product at the end of the Cooking category, built like the other products: "Kestrel stove" / "Compact stove for two." / $95 / "In stock".',
        check: (q) => {
            const c = card(q, "Kestrel stove");
            const grid = q.in(section(q, "Cooking"), "Grid")[0];
            return {
                place: q.up(c) === grid && q.at(c) === 10,
                description: c.props.description === "Compact stove for two.",
                badge:
                    q.in(c, "Badge", { label: "In stock", variant: "success" })
                        .length === 1,
                price:
                    q.in(c, "Text", { text: "$95", variant: "subtitle" })
                        .length === 1,
                buttons:
                    q.in(c, "Button", {
                        label: "Add to cart",
                        variant: "primary",
                    }).length === 1 &&
                    q.in(c, "Button", { label: "Details", variant: "outline" })
                        .length === 1,
            };
        },
    },
    {
        id: "B07",
        delta: 0,
        prompt: 'Change the price of the "Dune backpack" to $99 and of the "Everest backpack" to $149.',
        check: (q) => {
            /** The text of the first Text in the Card `title`. */
            const price = (title) => q.in(card(q, title), "Text")[0].props.text;
            return {
                dune: price("Dune backpack") === "$99",
                everest: price("Everest backpack") === "$149",
                cascade: price("Cascade backpack") === "$84",
                other: price("Dune boot") === "$106",
            };
        },
    },
    {
        id: "B08",
        delta: 0,
        prompt: "Show the grid of every category four columns wide.",
        check: (q) => ({
            grids:
                q.all("Grid").length === 8 &&
                q
                    .all("Grid")
                    .every((node) => String(node.props.columns) === "4"),
        }),
    },
    {
        id: "B09",
        delta: 0,
        prompt: 'Rename every "Details" button to "View details".',
        check: (q) => ({
            renamed:
                q.all("Button", { label: "View details", variant: "outline" })
                    .length === 80 && !q.has("Button", { label: "Details" }),
            cart: q.all("Button", { label: "Add to cart" }).length === 80,
        }),
    },
    {
        id: "B10",
        delta: -24,
        prompt: "Remove every sold-out product from the Tents and Clothing categories.",
        check: (q) => ({
            removed: [
                "Everest tent",
                "Juniper tent",
                "Dune jacket",
                "Icefall jacket",
            ].every((title) => !q.has("Card", { title })),
            kept:
                q.all("Card").length === 76 &&
                q.has("Card", { title: "Dune sleeping bag" }) &&
                q.in(section(q, "Tents"), "Card").length === 8 &&
                q.in(section(q, "Clothing"), "Card").length === 8,
        }),
    },
    {
        id: "B11",
        delta: 2,
        prompt: 'Add a banner right under the page header: a card titled "Winter sale" with the description "Up to 30% off selected gear until 31 January." and a button "Shop the sale".',
        check: (q) => {
            const c = card(q, "Winter sale");
            return {
                place: q.up(c) === q.up(section(q, "Tents")) && q.at(c) === 1,
                description:
                    c.props.description ===
                    "Up to 30% off selected gear until 31 January.",
                button:
                    q.in(c, "Button", { label: "Shop the sale" }).length === 1,
            };
        },
    },
    {
        id: "B12",
        delta: 0,
        prompt: 'In Lighting, move the "Juniper lantern" to be the first product, and change its badge to "New" in the primary style.',
        check: (q) => {
            const grid = q.in(section(q, "Lighting"), "Grid")[0];
            return {
                first:
                    q.kids(grid)[0].props.title === "Juniper lantern" &&
                    q.kids(grid)[1].props.title === "Alpine lantern" &&
                    q.kids(grid).length === 10,
                badge:
                    q.in(card(q, "Juniper lantern"), "Badge", {
                        label: "New",
                        variant: "primary",
                    }).length === 1 &&
                    q.all("Badge", { label: "New" }).length === 1,
            };
        },
    },
    {
        id: "B13",
        delta: 0,
        prompt: 'Swap the Tents and Sleeping bags categories, and rename "Sleeping bags" to "Sleep systems".',
        check: (q) => ({
            order: eq(sectionOrder(q).slice(0, 4), [
                "Summit Gear catalogue",
                "Sleep systems",
                "Tents",
                "Backpacks",
            ]),
            products:
                q.in(section(q, "Sleep systems"), "Card", {
                    title: /sleeping bag/,
                }).length === 10,
        }),
    },
    {
        id: "B14",
        delta: 0,
        prompt: 'Every "Low stock" badge should read "Few left" instead.',
        check: (q) => ({
            renamed:
                q.all("Badge", { label: "Few left", variant: "warn" })
                    .length === 16 && !q.has("Badge", { label: "Low stock" }),
            sold: q.all("Badge", { label: "Sold out" }).length === 16,
        }),
    },
];
