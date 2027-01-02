import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { pageCatalog, type ComponentDefinitionType } from "linen-ui";
import * as core from "../../core.js";
import { AccordionItemModule } from "../../modules/accordion-module/react/accordion-item-module.js";
import { Accordion } from "../../elements/accordion/react/accordion.js";
import { TreeItemModule } from "../../modules/tree-view-module/react/tree-item-module.js";
import { TreeView } from "../../elements/tree-view/react/tree-view.js";
import { mount } from "../mount.js";
import { mountPage, type TreeType } from "./mount-page.js";

/** Every Definition an Agent can use. */
const catalog = Object.values(core).filter(
    (value): value is ComponentDefinitionType =>
        typeof value === "object" &&
        "name" in value &&
        "parts" in value &&
        (value as ComponentDefinitionType).catalog !== false,
);

/** A Node of a Definition, with a value for each Prop it cannot go without. */
function nodeOf({ name, props }: ComponentDefinitionType): TreeType {
    const needed = props
        .filter((prop) => prop.required)
        .map((prop) => {
            // The first is also the `value` of a TabPanel, so its panel shows.
            if (prop.type === "text-list") return [prop.name, ["Words", "2"]];
            if (prop.type === "number") return [prop.name, 3];
            if (prop.type === "enum") return [prop.name, prop.values[0]];
            if (prop.type === "text" && prop.format === "date-time") {
                return [prop.name, "2999-01-01T00:00:00Z"];
            }

            return [prop.name, prop.name === "keys" ? "mod+k" : "Words"];
        });

    return [name, Object.fromEntries(needed) as Record<string, unknown>];
}

/** The same Node as a document stores it: with the default of each Prop. */
function storedNodeOf(definition: ComponentDefinitionType): TreeType {
    const [name, needed] = nodeOf(definition);
    const defaults = definition.props
        .filter((prop) => prop.default !== undefined)
        .map((prop) => [prop.name, prop.default]);

    return [name, { ...Object.fromEntries(defaults), ...needed }];
}

/**
 * Those with no element in their own place: two draw only what is inside them, and
 * two draw it at the end of the page.
 */
const placeless = ["ActionBar", "ClickAwayListener", "Portal", "Slot"];

test.each(
    catalog.flatMap((definition) =>
        [false, true].map((stored) => ({
            name: definition.name,
            props: stored ? "stored" : "needed",
            definition,
            nodeOf: stored ? storedNodeOf : nodeOf,
        })),
    ),
)(
    "$name of the catalog is drawn from the $props Props of a Node",
    ({ definition, nodeOf }) => {
        const errors = vi.spyOn(console, "error");
        const { name, children } = definition;
        const parent = catalog.find(
            (one) =>
                one !== definition &&
                one.children.length === 1 &&
                one.children[0] === name,
        );
        const inside = catalog
            .filter((one) => children !== "any" && children.includes(one.name))
            .filter((one) => one !== definition)
            .map(nodeOf);
        const isPlaceless = placeless.includes(name);
        if (isPlaceless) inside.push(["Text", { text: "Words" }]);
        const node: TreeType = [...nodeOf(definition), ...inside];
        const open = parent?.props.some((prop) => prop.name === "defaultOpen");
        mountPage(
            parent === undefined
                ? node
                : [
                      parent.name,
                      {
                          ...nodeOf(parent)[1],
                          ...(open && { defaultOpen: true }),
                      },
                      node,
                  ],
        );
        /** What a Node draws itself, without the Nodes inside it. */
        const drawnBy = (id: string): Element | null =>
            document.querySelector(
                `[data-ui-node=${id}] > :not([data-ui-node])`,
            );

        expect(drawnBy(parent === undefined ? "n1" : "n2") === null).toBe(
            isPlaceless,
        );
        // The Text inside it.
        if (isPlaceless) expect(drawnBy("n2")).not.toBeNull();
        expect(errors).not.toHaveBeenCalled();
        errors.mockRestore();
    },
);

/** What a Container may hold, as a Batch reads it. */
const inContainer = pageCatalog(catalog).children[
    "Container"
] as readonly string[];

test.each(catalog.filter(({ name }) => inContainer.includes(name)))(
    "$name, which a Container accepts, is drawn in one",
    (definition) => {
        const errors = vi.spyOn(console, "error");
        mountPage(["Container", {}, nodeOf(definition)]);

        expect(errors).not.toHaveBeenCalled();
        errors.mockRestore();
    },
);

test("a stored ButtonModule keeps the look of its job, and no Prop of another job reaches its button", () => {
    const [button, props] = storedNodeOf(core.buttonModuleDefinition);
    /** The button of a stored Node, with these Props of its own. */
    const drawn = (own: Record<string, unknown>): HTMLButtonElement =>
        mountPage([button, { ...props, ...own }]).querySelector("button") as HTMLButtonElement;

    expect(drawn({ variant: "delete" }).classList).toContain("bg-danger");
    expect(drawn({ variant: "cancel" }).classList).not.toContain("bg-primary");
    expect(drawn({ variant: "save" }).classList).toContain("bg-primary");
    expect(drawn({ variant: "progress" }).classList).toContain("bg-primary");
    for (const variant of ["save", "copy", "progress"]) {
        const names = drawn({ variant, text: "x" }).getAttributeNames();
        for (const name of ["progresswidth", "progresslabel"]) {
            expect(names).not.toContain(name);
        }
        expect(names).not.toContain("text");
    }
});

test("an Accordion opens one section at a time, and the arrows move between them", async () => {
    const host = mountPage([
        "Accordion",
        { defaultValue: ["Shipping"] },
        [
            "AccordionItem",
            { title: "Shipping" },
            ["Text", { text: "Two days" }],
        ],
        ["AccordionItem", { title: "Returns" }, ["Text", { text: "Free" }]],
    ]);
    const open = (): readonly boolean[] =>
        [...host.querySelectorAll("button[aria-expanded]")].map(
            (one) => one.getAttribute("aria-expanded") === "true",
        );

    expect(open()).toEqual([true, false]);
    await userEvent.click(page.getByText("Returns"));
    await expect.poll(open).toEqual([false, true]);
    await userEvent.keyboard("{ArrowUp}");
    expect(document.activeElement?.textContent).toBe("Shipping");
});

test("Tabs draw a tab for each word, and show the panel of the chosen one", async () => {
    mountPage([
        "Tabs",
        { label: "Plans", tabs: ["Monthly", "Yearly"] },
        ["TabPanel", { value: "Monthly" }, ["Text", { text: "10 a month" }]],
        ["TabPanel", { value: "Yearly" }, ["Text", { text: "99 a year" }]],
    ]);

    await expect.element(page.getByText("10 a month")).toBeVisible();
    await userEvent.click(page.getByRole("tab", { name: "Yearly" }));
    await expect.element(page.getByText("99 a year")).toBeVisible();
    await expect.element(page.getByText("10 a month")).not.toBeInTheDocument();
});

test("a Stepper numbers its steps and marks the current one", () => {
    const host = mountPage([
        "Stepper",
        { defaultValue: 1 },
        ["Step", { title: "Cart" }],
        ["Step", { title: "Address" }],
        ["Step", { title: "Pay" }],
    ]);

    expect(host.querySelector("[aria-current=step]")?.textContent).toContain("Address");
    // Each step but the last takes its share of the width.
    expect(
        [...host.querySelectorAll("li")].map((step) =>
            step.classList.contains("flex-1"),
        ),
    ).toEqual([true, true, false]);
});

test("a TreeView opens a branch and picks an item by its label", async () => {
    mountPage([
        "TreeView",
        { label: "Files", defaultExpanded: ["src"], defaultValue: ["app.ts"] },
        ["TreeItem", { label: "src" }, ["TreeItem", { label: "app.ts" }]],
        ["TreeItem", { label: "docs" }],
    ]);

    await expect
        .element(page.getByRole("treeitem", { name: "app.ts" }))
        .toHaveAttribute("aria-selected", "true");
    await userEvent.click(page.getByText("app.ts"));
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("docs");
});

test("a DropdownMenu, a Popover and a Sheet open from their words", async () => {
    mountPage(
        [
            "DropdownMenu",
            { label: "More" },
            ["DropdownMenuItem", { label: "Docs", href: "/docs" }],
            ["DropdownMenuItem", { label: "Help", href: "/help" }],
        ],
        [
            "Popover",
            { title: "Filters", description: "Narrow the list" },
            ["Checkbox", { label: "In stock" }],
        ],
        [
            "Sheet",
            { title: "Cart", description: "Two items", triggerLabel: "Cart" },
            ["Text", { text: "Tea" }],
        ],
    );

    await userEvent.click(page.getByRole("button", { name: "More" }));
    await expect
        .element(page.getByRole("menuitem", { name: "Docs" }))
        .toHaveAttribute("href", "/docs");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement?.textContent).toBe("Help");
    await userEvent.keyboard("{Escape}");

    await userEvent.click(page.getByRole("button", { name: "Open" }));
    const popover = page.getByRole("dialog", { name: "Filters" });
    await expect.element(popover.getByText("Narrow the list")).toBeVisible();
    await expect
        .element(popover.getByRole("checkbox", { name: "In stock" }))
        .toHaveFocus();
    await userEvent.keyboard("{Escape}");

    await userEvent.click(page.getByRole("button", { name: "Cart" }));
    const sheet = page.getByRole("dialog", { name: "Cart" });
    await expect.element(sheet.getByText("Two items")).toBeVisible();
    await userEvent.click(sheet.getByRole("button", { name: "Close" }));
    await expect.element(sheet).not.toBeInTheDocument();
});

test("a Tooltip describes the control itself, and a HoverCard draws its link", async () => {
    mountPage(
        [
            "HoverCard",
            { label: "@ada", href: "/ada" },
            ["Text", { text: "Ada" }],
        ],
        ["Tooltip", { label: "Saves a copy" }, ["Button", { label: "Save" }]],
    );

    await expect
        .element(page.getByRole("link", { name: "@ada" }))
        .toHaveAttribute("href", "/ada");
    await userEvent.hover(page.getByRole("button", { name: "Save" }));
    await expect
        .element(page.getByRole("button", { name: "Save" }))
        .toHaveAccessibleDescription("Saves a copy");
});

test("each Node inside a Carousel is a slide, and one alone has no arrows", () => {
    const host = mountPage(
        [
            "Carousel",
            { label: "Rooms" },
            ["Text", { text: "Hall" }],
            ["Text", { text: "Kitchen" }],
        ],
        ["Carousel", { label: "Alone" }, ["Text", { text: "Hall" }]],
    );
    const [rooms, alone] = [
        ...host.querySelectorAll("[aria-roledescription=carousel]"),
    ];

    expect(
        rooms?.querySelectorAll("[aria-roledescription=slide]"),
    ).toHaveLength(2);
    expect(rooms?.querySelectorAll("button")).toHaveLength(4);
    expect(alone?.querySelectorAll("button")).toHaveLength(0);
});

test("a Form names its controls, and gives their values to the browser", async () => {
    const host = mountPage([
        "Form",
        { label: "Join", action: "/join", method: "get" },
        [
            "Input",
            { label: "Email", name: "email", type: "email", required: true },
        ],
        ["Textarea", { label: "About you", name: "about" }],
        ["Select", { label: "Plan", name: "plan", options: ["Free", "Pro"] }],
        ["AutoComplete", { label: "City", name: "city", options: ["Kolkata"] }],
        ["RadioGroup", { label: "Size", name: "size", options: ["S", "L"] }],
        ["Slider", { label: "Seats", name: "seats", defaultValue: 4 }],
        ["Rating", { label: "Mood", name: "mood", defaultValue: 3 }],
        ["Checkbox", { label: "I agree", name: "terms" }],
        ["Switch", { label: "News", name: "news", defaultChecked: true }],
        [
            "TimePicker",
            { label: "Start", name: "start", defaultValue: "09:00" },
        ],
        ["Button", { label: "Join", type: "submit" }],
    ]);
    const form = host.querySelector("form") as HTMLFormElement;

    expect(form.getAttribute("action")).toBe("/join");
    expect(form.method).toBe("get");
    await userEvent.fill(
        page.getByRole("textbox", { name: "Email" }),
        "a@b.co",
    );
    await userEvent.fill(page.getByLabelText("About you"), "Hi");
    await userEvent.click(page.getByRole("combobox", { name: "Plan" }));
    await userEvent.click(page.getByRole("option", { name: "Pro" }));
    await userEvent.fill(page.getByRole("combobox", { name: "City" }), "Pune");
    await userEvent.click(page.getByText("L", { exact: true }));
    await userEvent.click(page.getByText("I agree"));

    const sent = vi.fn();
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        sent(Object.fromEntries(new FormData(form)));
    });
    await userEvent.click(page.getByRole("button", { name: "Join" }));
    expect(sent).toHaveBeenCalledWith({
        email: "a@b.co",
        about: "Hi",
        plan: "Pro",
        city: "Pune",
        size: "L",
        seats: "4",
        mood: "3",
        terms: "on",
        news: "on",
        start: "09:00",
    });
});

test.each([
    ["Checkbox", { label: "I agree", name: "a" }],
    ["Radio", { label: "Yes", name: "a", value: "yes" }],
    ["RadioGroup", { label: "Plan", name: "a", options: ["Free", "Pro"] }],
    ["Switch", { label: "I agree", name: "a" }],
    ["AutoComplete", { label: "City", name: "a", options: ["Pune"] }],
] as const)(
    "a Form is not sent while a required %s has no value",
    (type, props) => {
        const isReady = (required: boolean) =>
            (
                mountPage([
                    "Form",
                    {},
                    [type, { ...props, required }],
                ]).querySelector("form") as HTMLFormElement
            ).checkValidity();

        expect(isReady(false)).toBe(true);
        expect(isReady(true)).toBe(false);
    },
);

test("a Form that has no address stays on the page", () => {
    const host = mountPage([
        "Form",
        { action: "javascript:alert(1)" },
        ["Button", { label: "Send", type: "submit" }],
    ]);
    const form = host.querySelector("form") as HTMLFormElement;
    const event = new Event("submit", { cancelable: true, bubbles: true });
    form.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(form.hasAttribute("action")).toBe(false);
});

test("a section has the id a link goes to", () => {
    const host = mountPage(
        ["Link", { label: "Prices", href: "#pricing" }],
        ["Container", { anchor: "about" }],
        ["Stack", { anchor: "pricing" }],
    );

    expect(host.querySelector("a")?.getAttribute("href")).toBe("#pricing");
    expect(host.querySelector("#pricing")).not.toBeNull();
    expect(host.querySelector("#about")).not.toBeNull();
});

test("a Chart of each kind has its numbers as a table", () => {
    const columns = ["Month", "Web", "Shop"];
    const rows = ["Jan", "1,200", "7", "Feb", "€18", "none", "Mar"];
    const host = mountPage(
        ...["bar", "line", "area", "radar", "pie", "radial"].map(
            (kind): TreeType => ["Chart", { label: kind, kind, columns, rows }],
        ),
    );
    const cells = [...host.querySelectorAll("table")].map((table) =>
        [...table.querySelectorAll("tbody td")].map((cell) => cell.textContent),
    );
    const every = ["1,200", "7", "18", "0", "0", "0"];
    const first = ["1,200", "18", "0"];

    expect(cells).toEqual([every, every, every, every, first, first]);
});

test("a DataTable is searched by its words, sorted by its numbers and has pages", async () => {
    const host = mountPage([
        "DataTable",
        {
            caption: "Prices",
            columns: ["Item", "Price"],
            rows: ["Tea", "€300", "Coffee", "€1,200", "Milk", "€80", "Salt"],
            pageSize: 2,
        },
    ]);
    const items = (): readonly (string | null)[] =>
        [...host.querySelectorAll("tbody td:first-child")].map(
            (cell) => cell.textContent,
        );

    expect(items()).toEqual(["Tea", "Coffee"]);
    await userEvent.click(page.getByRole("button", { name: "Item" }));
    expect(items()).toEqual(["Coffee", "Milk"]);
    await userEvent.click(page.getByRole("button", { name: "Price" }));
    expect(items()).toEqual(["Milk", "Tea"]);
    await userEvent.click(page.getByRole("button", { name: "Page 2" }));
    expect(items()).toEqual(["Coffee", "Salt"]);
    await userEvent.fill(page.getByRole("searchbox"), "1,2");
    expect(items()).toEqual(["Coffee"]);
});

test("a DataTable without pages shows every row, and an empty cell for a missing one", () => {
    const host = mountPage([
        "DataTable",
        {
            caption: "Prices",
            columns: ["Item", "Price"],
            rows: ["Tea", "2", "Milk"],
        },
    ]);

    expect(host.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(
        host.querySelector("tbody tr:last-child td:last-child")?.textContent,
    ).toBe("");
    expect(host.querySelector("nav")).toBeNull();
});

test("a Gallery takes addresses with their words, and a Pagination an address with a place for the page", () => {
    const host = mountPage(
        [
            "Gallery",
            { label: "Rooms", pictures: ["/a.png", "/a.png"], alts: ["Hall"] },
        ],
        ["Pagination", { count: 3, href: "/blog?page={page}" }],
        ["ScrollArea", { label: "Log", height: 120 }],
    );

    expect(
        [...host.querySelectorAll<HTMLImageElement>("ul img")].map(
            (image) => image.alt,
        ),
    ).toEqual(["Hall", "Rooms 2"]);
    expect(
        [...host.querySelectorAll("nav a")].map((link) =>
            link.getAttribute("href"),
        ),
    ).toContain("/blog?page=2");
    expect(
        host.querySelector<HTMLElement>("[aria-label=Log]")?.style.maxHeight,
    ).toBe("120px");
});

test("a Resizable takes any number of Nodes: the first, and then the rest", () => {
    const host = mountPage(
        ["Resizable", { label: "One" }, ["Text", { text: "a" }]],
        [
            "Resizable",
            { label: "Three" },
            ["Text", { text: "a" }],
            ["Text", { text: "b" }],
            ["Text", { text: "c" }],
        ],
    );
    const panels = [...host.querySelectorAll("[role=separator]")].map(
        (handle) => [
            handle.previousElementSibling?.textContent,
            handle.parentElement?.lastElementChild?.textContent,
        ],
    );

    expect(panels).toEqual([
        ["a", ""],
        ["a", "bc"],
    ]);
});

test("a KeyboardShortcut that has nothing to press leaves the key to the page", () => {
    mountPage(["KeyboardShortcut", { keys: "mod+k" }]);
    const event = new KeyboardEvent("keydown", {
        key: "k",
        ctrlKey: true,
        cancelable: true,
        bubbles: true,
    });
    document.body.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
});

test("a section title or an item that is not words still has a value of its own", async () => {
    mount(
        <>
            <Accordion>
                <AccordionItemModule title={<em>Shipping</em>}>
                    Two days
                </AccordionItemModule>
                <AccordionItemModule title={<em>Returns</em>}>
                    Free
                </AccordionItemModule>
            </Accordion>
            <TreeView label="Files">
                <TreeItemModule label={<em>src</em>} />
                <TreeItemModule label={<em>docs</em>} />
            </TreeView>
        </>,
    );

    await userEvent.click(page.getByText("Returns"));
    await expect.element(page.getByText("Free")).toBeVisible();
    await expect.element(page.getByText("Two days")).not.toBeVisible();
    await userEvent.click(page.getByText("docs"));
    await expect
        .element(page.getByRole("treeitem", { name: "docs" }))
        .toHaveAttribute("aria-selected", "true");
    await expect
        .element(page.getByRole("treeitem", { name: "src" }))
        .toHaveAttribute("aria-selected", "false");
});

test("the looks of a Node reach its element", () => {
    const host = mountPage(
        ["Badge", { label: "New", variant: "primary-light" }],
        ["Separator", { variant: "dashed", size: "lg" }],
        ["Link", { label: "Home", href: "/", active: true, mark: "dot" }],
        ["Progress", { value: 40, fill: "gradient" }],
        ["Timeline", { orientation: "horizontal" }],
        ["Card", { title: "Plan", variant: "glass" }],
    );
    const classes = host.innerHTML
        .replaceAll("&amp;", "&")
        .replaceAll("&gt;", ">");

    expect(classes).toContain(
        core.badgeClassName({
            variant: "primary-light",
            size: "md",
            radius: "full",
        }),
    );
    expect(classes).toContain(
        core.separatorClassName({
            orientation: "horizontal",
            variant: "dashed",
            size: "lg",
        }),
    );
    expect(classes).toContain(
        core.linkClassName({
            variant: "plain",
            mark: "dot",
            markSide: "bottom",
            button: "none",
            size: "md",
        }),
    );
    expect(classes).toContain(
        core.progressFillClassName({
            fill: "gradient",
            variant: "primary",
        }),
    );
    expect(
        host.querySelector("ol[data-orientation=horizontal]")?.className,
    ).toBe(core.timelineClassName({ orientation: "horizontal", size: "md" }));
    expect(classes).toContain(
        core.cardClassName({ variant: "glass", size: "md", radius: "xl" }),
    );
});

test("a Link in a Breadcrumb Node takes the quiet look of the trail", () => {
    const host = mountPage(
        [
            "Breadcrumb",
            {},
            // A stored Node has the default of each Prop.
            ["Link", { label: "Home", href: "/", variant: "plain" }],
            ["Link", { label: "Docs", href: "/docs", active: true }],
        ],
        ["Link", { label: "Apart", href: "/" }],
    );
    const quiet = [...host.querySelectorAll("a")].map(({ classList }) =>
        classList.contains("text-muted-foreground"),
    );

    expect(quiet).toEqual([true, true, false]);
});

test("the lines of an Agent and of a Trace open what they hold", async () => {
    const host = mountPage(
        [
            "Agent",
            {},
            ["AgentLine", { kind: "reasoning", output: "Read it first." }],
            [
                "AgentLine",
                {
                    kind: "plan",
                    title: "Dark mode",
                    status: "running",
                    items: ["Tokens", "Restyle", "Test"],
                    completed: 1,
                },
            ],
            [
                "AgentLine",
                { kind: "task", title: "Header" },
                ["AgentLine", { title: "Read page.tsx", output: "export" }],
            ],
            ["AgentLine", { kind: "sources", urls: ["https://react.dev"] }],
            [
                "AgentLine",
                {
                    kind: "terminal",
                    title: "pnpm test",
                    status: "error",
                    output: "1 failed",
                },
            ],
        ],
        [
            "Trace",
            {},
            ["TraceItem", { title: "Built" }, ["Text", { text: "In 8 s" }]],
            ["TraceItem", { title: "Docs", href: "/docs" }],
        ],
    );
    const line = (name: RegExp) => page.getByRole("button", { name });

    await expect.element(page.getByText(/Restyle/)).toBeVisible();
    await expect.element(line(/Dark mode/)).toMatchTextContent("1 of 3");
    await userEvent.click(line(/Header/));
    await userEvent.click(line(/Read page.tsx/));
    await expect.element(page.getByText("export")).toBeVisible();
    await userEvent.click(line(/Built/));
    await expect.element(page.getByText("In 8 s")).toBeVisible();
    expect(host.querySelector('a[href="/docs"]')).not.toBeNull();
});

test("a Menubar and a NavigationMenu open their links, and a Sidebar marks the page", async () => {
    const host = mountPage(
        [
            "Menubar",
            { label: "Site" },
            [
                "MenubarMenu",
                { label: "Help" },
                ["DropdownMenuItem", { label: "Guide", href: "/guide" }],
            ],
        ],
        [
            "NavigationMenu",
            {},
            [
                "NavigationMenuItem",
                { label: "Products" },
                ["Link", { label: "Editor", href: "/editor" }],
            ],
            ["NavigationMenuItem", { label: "Prices", href: "/prices" }],
        ],
        [
            "Sidebar",
            {
                title: "Acme",
                links: ["Home", "Reports"],
                hrefs: ["/", "/reports"],
                current: "/reports",
                breakpoint: 0,
            },
            ["Text", { text: "Sales" }],
        ],
    );

    await userEvent.click(page.getByRole("menuitem", { name: "Help" }));
    await expect
        .element(page.getByRole("menuitem", { name: "Guide" }))
        .toBeVisible();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(page.getByRole("button", { name: "Products" }));
    await expect
        .element(page.getByRole("link", { name: "Editor" }))
        .toBeVisible();
    expect(host.querySelector('a[href="/prices"]')).not.toBeNull();
    expect(host.querySelector("aside a[aria-current=page]")?.textContent).toBe("Reports");
});

test("a Questionnaire and a PromptInput send what was written to their action", async () => {
    const host = mountPage(
        [
            "Questionnaire",
            { action: "/answers" },
            [
                "QuestionnaireItem",
                {
                    name: "plan",
                    title: "Which plan?",
                    options: ["Free", "Pro"],
                    required: true,
                    requiredMessage: "Pick a plan.",
                },
            ],
            ["QuestionnaireItem", { name: "notes", title: "Anything else?" }],
        ],
        ["PromptInput", { action: "/chat", placeholder: "Ask anything" }],
    );
    const sent: Record<string, unknown>[] = [];
    host.addEventListener("submit", (event) => {
        if (event.defaultPrevented) return;
        event.preventDefault();
        const form = event.target as HTMLFormElement;
        sent.push({
            to: new URL(form.action).pathname,
            ...Object.fromEntries(new FormData(form)),
        });
    });

    await userEvent.click(page.getByRole("button", { name: "Next" }));
    await expect.element(page.getByText("Pick a plan.")).toBeVisible();
    await userEvent.click(page.getByRole("radio", { name: "Pro" }));
    await userEvent.click(page.getByRole("button", { name: "Next" }));
    await userEvent.fill(
        page.getByRole("textbox", { name: "Anything else?" }),
        "No",
    );
    await userEvent.click(page.getByRole("button", { name: "Submit" }));
    await userEvent.fill(page.getByRole("textbox", { name: "Message" }), "Hi");
    await userEvent.keyboard("{Enter}");

    expect(sent).toEqual([
        { to: "/answers", plan: "Pro", notes: "No" },
        { to: "/chat", message: "Hi" },
    ]);
    // Only code of the app can take a file.
    expect(host.querySelector("[data-slot=prompt-input-attach]")).toBeNull();
});

test("a Chat, an InlineCitation, a FileTree and a DirectionProvider take text alone", async () => {
    const host = mountPage(
        [
            "Chat",
            {
                title: "Mars",
                height: 300,
                action: "/ask",
                placeholder: "Ask anything",
            },
            ["Message", { text: "How long is a day?" }],
        ],
        [
            "InlineCitation",
            {
                text: "React draws it.",
                sources: ["https://react.dev", "https://nextjs.org"],
                titles: ["React"],
            },
        ],
        ["FileTree", { label: "Files", files: ["src/a.ts", "src/b.ts"] }],
        ["DirectionProvider", { dir: "rtl" }, ["Text", { text: "مرحبا" }]],
    );

    expect(host.querySelector("[role=log]")?.textContent).toContain("a day");
    // The field is under the messages, not one of them.
    expect(host.querySelector("[role=log] form")).toBeNull();
    expect(
        host.querySelector("[data-slot=chat-footer] textarea"),
    ).toHaveProperty("placeholder", "Ask anything");
    expect(host.querySelector("section")?.style.height).toBe("300px");
    await userEvent.click(page.getByRole("button", { name: /react.dev/ }));
    await expect
        .element(page.getByRole("link", { name: /React/ }))
        .toBeVisible();
    expect(host.querySelectorAll("[role=treeitem]")).toHaveLength(3);
    expect(getComputedStyle(page.getByText("مرحبا").element()).direction).toBe("rtl");
});
