/** Requests that name a look, a size or a layout of a Component. */

const products = ["In stock", "Low stock", "Sold out"];

export default [
    {
        id: "L01",
        page: "account",
        delta: 0,
        prompt: 'Make the "Delete account" button red, but with a light red background and not a solid one.',
        check: (q) => ({
            button: q.has("Button", {
                label: "Delete account",
                variant: "danger-light",
            }),
        }),
    },
    {
        id: "L02",
        page: "ops",
        delta: 0,
        prompt: "Make every progress bar thick and striped.",
        check: (q) => ({
            bars: q
                .all("Progress")
                .every(
                    ({ props }) =>
                        props.size === "lg" && props.fill === "striped",
                ),
        }),
    },
    {
        id: "L03",
        page: "store",
        delta: 0,
        prompt: "On the product cards, show the stock badges as a dot of color without words.",
        check: (q) => ({
            dots: q
                .all("Badge")
                .every(
                    ({ props }) =>
                        products.includes(props.label) ===
                        /^status/.test(props.size),
                ),
        }),
    },
    {
        id: "L04",
        page: "ops",
        delta: 0,
        prompt: 'Make the "Help center" link look like a small outlined button.',
        check: (q) => ({
            link: q.has("Link", {
                label: "Help center",
                button: "outline",
                size: "sm",
            }),
        }),
    },
    {
        id: "L05",
        page: "ops",
        prompt: "At the end of the page, add a timeline of the release with filled markers of a small size: Design is done, Build is in progress and Launch has not started.",
        check: (q) => {
            const timeline = q.one("Timeline");
            const steps = q.kids(timeline);
            const names = ["Design", "Build", "Launch"];

            return {
                look:
                    timeline.props.variant === "filled" &&
                    timeline.props.size === "sm",
                names:
                    steps.length === 3 &&
                    names.every((name, index) =>
                        steps[index].props.text.startsWith(name),
                    ),
                steps:
                    steps
                        .map(({ props }) => props.status ?? "pending")
                        .join() === "completed,active,pending",
            };
        },
    },
    {
        id: "L06",
        page: "account",
        delta: 1,
        prompt: 'In the Plan card, let the user choose Free, Pro or Team from cards that are side by side. Name the choice "Plan" and start with Pro.',
        check: (q) => ({
            choice: q.has("RadioGroup", {
                label: "Plan",
                variant: "card",
                orientation: "horizontal",
                options: ["Free", "Pro", "Team"],
                defaultValue: "Pro",
            }),
        }),
    },
];
