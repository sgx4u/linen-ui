/** Requests for a Component that no other request of the set needs. */
import { card, section } from "../query.mjs";

export default [
    {
        id: "N01",
        page: "store",
        prompt: 'Above the header row, add a breadcrumb with three links: "Home" to /, "Shop" to /shop, and "Orders" to /orders, which is the page the reader is on.',
        check: (q) => {
            const breadcrumb = q.one("Breadcrumb");
            const links = q.kids(breadcrumb);
            return {
                links:
                    links.map((link) => link.props.label).join() ===
                    "Home,Shop,Orders",
                hrefs:
                    links.map((link) => link.props.href).join() ===
                    "/,/shop,/orders",
                active: links[2].props.active === true,
                place: q.pos(breadcrumb) < q.pos(q.up(q.one("ButtonGroup"))),
            };
        },
    },
    {
        id: "N02",
        page: "store",
        delta: 6,
        prompt: "Show every product picture cropped to a square.",
        check: (q) => ({
            square: q
                .all("Image")
                .every(
                    (image) =>
                        q.up(image).type === "AspectRatio" &&
                        q.up(image).props.ratio === "square",
                ),
        }),
    },
    {
        id: "N03",
        page: "store",
        delta: -5,
        prompt: 'Nothing is low on stock now. Replace the list under "Low stock" with an empty state that says "Nothing is low" and, under it, "Every product is well stocked."',
        check: (q) => ({
            empty: q.has("Empty", {
                title: "Nothing is low",
                description: "Every product is well stocked.",
            }),
            place:
                q.up(q.one("Empty")) === section(q, "Low stock") &&
                q.at(q.one("Empty")) === 1,
            list: !q.has("List"),
        }),
    },
    {
        id: "N04",
        page: "ops",
        prompt: 'Between the Milestones section and the Recent activity section, add a section with the heading "Release plan" (h2) and a timeline of three steps: "Design", which is done, "Build", which is going on now, and "Launch", which has not started.',
        check: (q) => {
            const timeline = q.one("Timeline");
            const steps = q.kids(timeline);
            const [milestones, plan, recent] = [
                "Milestones",
                "Release plan",
                "Recent activity",
            ].map((name) => section(q, name));
            return {
                steps:
                    steps.map((step) => step.props.text).join() ===
                    "Design,Build,Launch",
                status:
                    steps
                        .map((step) => step.props.status ?? "pending")
                        .join() === "completed,active,pending",
                heading: q.has("Text", { text: "Release plan", as: "h2" }),
                place:
                    q.up(timeline) === plan &&
                    q.up(plan) === q.up(milestones) &&
                    q.at(recent) === q.at(plan) + 1,
            };
        },
    },
    {
        id: "N05",
        page: "ops",
        delta: 1,
        prompt: 'Under the header row, add a countdown to the beta launch on 2 February 2027 at 09:00 UTC. Name it "Time to the beta launch".',
        check: (q) => {
            const timer = q.one("Timer");
            const header = q.up(section(q, "Acme Operations"));
            return {
                moment:
                    Date.parse(timer.props.endsAt) === Date.UTC(2027, 1, 2, 9),
                label: timer.props.label === "Time to the beta launch",
                place:
                    q.up(timer) === q.up(header) &&
                    q.at(timer) === q.at(header) + 1,
            };
        },
    },
    {
        id: "N06",
        page: "account",
        prompt: 'After the Plan card, add a card "Support" that shows a chat of two messages: "How can we help?" from Ada Lin on the left, then "Please change my invoice address." from Riya Sen on the right.',
        check: (q) => {
            const support = card(q, "Support");
            const plan = card(q, "Plan");
            const messages = q.in(support, "Message");
            return {
                words:
                    messages.map((message) => message.props.text).join("|") ===
                    "How can we help?|Please change my invoice address.",
                names:
                    messages.map((message) => message.props.name).join() ===
                    "Ada Lin,Riya Sen",
                sides:
                    messages
                        .map((message) => message.props.align ?? "start")
                        .join() === "start,end",
                place:
                    q.up(support) === q.up(plan) &&
                    q.at(support) === q.at(plan) + 1,
            };
        },
    },
    {
        id: "N07",
        page: "ops",
        delta: 1,
        prompt: "Keep the header row, with the page heading and its two buttons, at the top of the window while the page scrolls.",
        check: (q) => {
            const box = q.one("StickyBox");
            return {
                holds:
                    q.in(box, "Text", { text: "Acme Operations" }).length ===
                        1 && q.in(box, "Button").length === 2,
                only: !q.in(box, "Stats").length,
                edge: (box.props.edge ?? "top") === "top",
                place: q.at(box) === 0,
            };
        },
    },
    {
        id: "N08",
        page: "store",
        delta: 1,
        prompt: "Put a soft gradient of color behind the whole page.",
        check: (q) => ({
            gradient:
                (q.one("Background").props.variant ?? "bg-gradient") ===
                "bg-gradient",
        }),
    },
    {
        id: "N09",
        page: "account",
        delta: 1,
        prompt: 'Add a round "Contact support" button that stays at the bottom left of the window.',
        check: (q) => ({
            button: q.has("FloatingActionButton", {
                label: "Contact support",
                position: "bottom-start",
            }),
        }),
    },
];
