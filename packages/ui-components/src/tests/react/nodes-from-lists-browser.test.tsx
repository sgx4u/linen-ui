/** What a Page document can do with the Components that take their content as lists. */

import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { stylePage } from "../style-page.js";
import { mountPage, type TreeType } from "./mount-page.js";

/** The words of every element that fits a selector. */
const textsOf = (host: HTMLElement, selector: string): string[] =>
    [...host.querySelectorAll(selector)].map((one) => one.textContent);

/** The values a form would send under a name. */
const sentAs = (host: HTMLElement, name: string): string[] =>
    [...host.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)].map(
        (one) => one.value,
    );

test("a DescriptionList puts each value beside its name", () => {
    const host = mountPage([
        "DescriptionList",
        { terms: ["Package", "License"], details: ["linen-ui", "MIT"] },
    ]);

    expect(textsOf(host, "dt")).toEqual(["Package", "License"]);
    expect(textsOf(host, "dd")).toEqual(["linen-ui", "MIT"]);
});

test("a ContextMenu lists its links over the Nodes inside it", async () => {
    const host = mountPage([
        "ContextMenu",
        { label: "Page", links: ["Open", "History"], hrefs: ["/a", "/b"] },
        ["Text", { text: "Right-click here" }],
    ]);

    await userEvent.click(page.getByText("Right-click here"), {
        button: "right",
    });
    const items = [...host.querySelectorAll("[role=menuitem]")];

    expect(items.map((one) => one.textContent)).toEqual(["Open", "History"]);
    expect(items.map((one) => one.getAttribute("href"))).toEqual(["/a", "/b"]);
});

test("an ActionDial opens links that are named by their words", async () => {
    mountPage([
        "ActionDial",
        { label: "Go to", links: ["Docs", "Home"], hrefs: ["/docs", "/"] },
    ]);

    await userEvent.click(page.getByRole("button", { name: "Go to" }));

    await expect
        .element(page.getByRole("link", { name: "Docs" }))
        .toHaveAttribute("href", "/docs");
});

test("a Command goes to the address of the option that is taken", async () => {
    const started = location.hash;
    mountPage([
        "Command",
        {
            label: "Go to",
            options: ["Home", "Prices"],
            hrefs: ["#home", "#prices"],
        },
    ]);

    await userEvent.type(page.getByRole("combobox"), "pri{Enter}");

    expect(location.hash).toBe("#prices");
    history.replaceState(null, "", started || location.pathname);
});

test("a Kanban sends each card with the column it is in, and moves it", async () => {
    const host = mountPage([
        "Kanban",
        {
            label: "Website",
            columns: ["Ideas", "Done"],
            cards: ["Blog", "Name", "Lost"],
            cardColumns: ["Ideas", "Done", "Elsewhere"],
            name: "card",
        },
    ]);
    expect(sentAs(host, "card")).toEqual([
        "Ideas/Blog",
        "Ideas/Lost",
        "Done/Name",
    ]);

    (host.querySelector("[data-slot=kanban-card]") as HTMLElement).focus();
    await userEvent.keyboard(" {ArrowRight} ");

    expect(sentAs(host, "card")).toEqual([
        "Ideas/Lost",
        "Done/Blog",
        "Done/Name",
    ]);
});

test("a Sortable sends its words in their new order", async () => {
    const host = mountPage([
        "Sortable",
        { label: "Sections", options: ["One", "Two", "Three"], name: "part" },
    ]);

    await userEvent.click(page.getByRole("button", { name: "Move One" }));
    host.querySelector<HTMLElement>("[data-slot=sortable-handle]")?.focus();
    await userEvent.keyboard(" {ArrowDown} ");

    expect(sentAs(host, "part")).toEqual(["Two", "One", "Three"]);
});

test("a SelectionArea sends what is picked", async () => {
    const host = mountPage([
        "SelectionArea",
        {
            label: "Parts",
            options: ["Button", "Card"],
            defaultValue: ["Card"],
            name: "part",
        },
    ]);
    expect(sentAs(host, "part")).toEqual(["Card"]);

    await userEvent.click(page.getByRole("option", { name: "Button" }));

    expect(sentAs(host, "part")).toEqual(["Button", "Card"]);
});

test("a TreeSelect makes its items from paths", async () => {
    const host = mountPage([
        "TreeSelect",
        {
            label: "Place",
            paths: ["Europe/France", "Europe/Italy", "Asia/Japan"],
            defaultValue: "Europe/Italy",
            name: "place",
        },
    ]);
    const button = page.getByRole("combobox", { name: "Place" });
    await expect.element(button).toHaveTextContent("Italy");

    await userEvent.click(button);
    await userEvent.click(page.getByRole("treeitem", { name: "France" }));

    expect(sentAs(host, "place")).toEqual(["Europe/France"]);
});

test("an EmojiPicker shows the picked emoji on its button and sends it", async () => {
    const host = mountPage(["EmojiPicker", { label: "Icon", name: "icon" }]);

    const button = page.getByRole("combobox", { name: "Icon" });
    await userEvent.click(button);
    await userEvent.fill(page.getByRole("searchbox"), "party popper");
    await userEvent.keyboard("{Enter}");

    await expect.element(button).toHaveTextContent("🎉");
    expect(sentAs(host, "icon")).toEqual(["🎉"]);
});

test("a Mention offers its options after its character", async () => {
    mountPage([
        "Mention",
        { label: "Comment", options: ["Designer", "Developer"] },
    ]);

    await userEvent.type(page.getByLabelText("Comment"), "Hi @dev{Enter}");

    await expect
        .element(page.getByLabelText("Comment"))
        .toHaveValue("Hi @Developer ");
});

test("an EventCalendar reads a day, a time with no offset, and an event with no end", () => {
    const host = mountPage([
        "EventCalendar",
        {
            titles: ["Release", "Review", "Broken"],
            starts: ["2027-01-04", "2027-01-05T09:30", "soon"],
            ends: ["2027-01-06"],
            hrefs: ["", "/review"],
            defaultDate: "2027-01-05",
            defaultView: "agenda",
            timeZone: "Asia/Kolkata",
        },
    ]);
    const events = [
        ...host.querySelectorAll("[data-slot=event-calendar-event]"),
    ].map((one) => one.getAttribute("aria-label") ?? one.textContent);

    expect(events.join("\n")).toContain("Release, Jan 4 – 6, 2027");
    expect(events.join("\n").replace(/\s/g, " ")).toContain("9:30 AM – 10:30 AM");
    expect(events.join("\n")).not.toContain("Broken");
    expect(host.querySelector('a[href="/review"]')).not.toBeNull();
});

test("a Field wires the control inside it, and draws one Label", async () => {
    const host = mountPage([
        "Field",
        { label: "Email", hint: "Never shared", error: "Not an address" },
        ["Input", { label: "Email", type: "email" }],
    ]);
    const input = page.getByRole("textbox", { name: "Email" });

    expect(textsOf(host, "label")).toEqual(["Email"]);
    await expect.element(input).toHaveAttribute("aria-invalid", "true");
    await expect
        .element(input)
        .toHaveAccessibleDescription("Never shared Not an address");
    await userEvent.click(page.getByText("Email", { exact: true }));
    expect(document.activeElement).toBe(input.element());
});

test("a Field keeps the words of a control that says something else", () => {
    const host = mountPage([
        "Field",
        { label: "Terms" },
        ["Checkbox", { label: "I agree" }],
    ]);

    expect(host.textContent).toContain("I agree");
});

test("an InputGroup has words on both sides of one named field", async () => {
    const host = mountPage([
        "InputGroup",
        { label: "Website", before: "https://", after: ".com", name: "site" },
    ]);

    await userEvent.fill(page.getByRole("textbox", { name: "Website" }), "ui");

    expect(textsOf(host, "[data-slot=input-group-addon]")).toEqual([
        "https://",
        ".com",
    ]);
    expect(sentAs(host, "site")).toEqual(["ui"]);
});

test("Radios with one name are one choice", async () => {
    const host = mountPage(
        [
            "Radio",
            { label: "Yes", value: "yes", name: "ok", defaultChecked: true },
        ],
        ["Radio", { label: "No", value: "no", name: "ok" }],
    );

    await userEvent.click(page.getByText("No"));

    expect(
        [...host.querySelectorAll<HTMLInputElement>("input:checked")].map(
            (one) => one.value,
        ),
    ).toEqual(["no"]);
});

test("a Tour starts at its button and goes to the parts it names", async () => {
    mountPage(
        ["Stack", { anchor: "prices" }, ["Text", { text: "Prices" }]],
        [
            "Tour",
            {
                titles: ["The prices", "The end"],
                contents: ["They are here"],
                anchors: ["prices", "#prices"],
            },
        ],
    );

    await userEvent.click(page.getByRole("button", { name: "Start tour" }));
    await expect.element(page.getByText("They are here")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Next" }));
    await expect.element(page.getByText("The end")).toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "Done" }));
    await expect.element(page.getByText("The end")).not.toBeInTheDocument();
});

test("a TableOfContents links to its parts", () => {
    const host = mountPage([
        "TableOfContents",
        { links: ["Features", "Prices"], hrefs: ["#features", "#prices"] },
    ]);

    expect(
        [...host.querySelectorAll("a")].map((one) => [
            one.textContent,
            one.getAttribute("href"),
        ]),
    ).toEqual([
        ["Features", "#features"],
        ["Prices", "#prices"],
    ]);
});

test("a FloatingWindow opens on its button", async () => {
    mountPage([
        "FloatingWindow",
        { title: "Notes", triggerLabel: "Show notes" },
        ["Text", { text: "Try a color" }],
    ]);

    await userEvent.click(page.getByRole("button", { name: "Show notes" }));

    await expect
        .element(page.getByRole("dialog", { name: "Notes" }))
        .toHaveTextContent("NotesTry a color");
});

test("a CompareSlider has its first child before the divider", () => {
    const host = mountPage([
        "CompareSlider",
        { label: "Compare" },
        ["Text", { text: "Old" }],
        ["Text", { text: "New" }],
    ]);

    expect(textsOf(host, "[data-slot=compare-slider-before]")).toEqual(["Old"]);
    expect(textsOf(host, "[data-slot=compare-slider-after]")).toEqual(["New"]);
});

test("an OverflowList puts the Nodes that do not fit behind a count", async () => {
    const host = mountPage([
        "OverflowList",
        {},
        ...Array.from({ length: 40 }, (_, index): TreeType => [
            "Badge",
            { label: `Item ${index}` },
        ]),
    ]);
    host.style.width = "400px";
    await stylePage();

    const more = page.getByRole("button", { name: /Show \d+ more/ });
    await expect.element(more).toBeVisible();
    await userEvent.click(more);
    await expect.element(page.getByText("Item 39").last()).toBeVisible();
});

test("a Virtualizer draws only the Nodes near the view", async () => {
    const host = mountPage([
        "Virtualizer",
        { itemSize: 40, height: 120 },
        ...Array.from({ length: 100 }, (_, index): TreeType => [
            "Text",
            { text: `Row ${index}` },
        ]),
    ]);
    await stylePage();

    await expect.element(page.getByText("Row 0")).toBeVisible();
    expect(textsOf(host, "p").length).toBeLessThan(10);
});

test("a chart of words reads its numbers, and leaves a cell with none empty", () => {
    const host = mountPage(
        [
            "Heatmap",
            {
                label: "Edits",
                columns: ["", "Mon", "Tue"],
                rows: ["Morning", "1,200", ""],
            },
        ],
        [
            "CalendarHeatmap",
            {
                label: "Days",
                dates: ["2027-01-04", "2027-01-05"],
                values: ["3"],
                valueName: "edits",
            },
        ],
        ["Sparkline", { label: "Trend", values: ["4", "none", "12"] }],
    );

    expect(host.querySelector("[data-slot=heatmap]")?.textContent).toMatch(
        /1,200.*No data/,
    );
    expect(
        host.querySelector("[data-slot=calendar-heatmap]")?.textContent,
    ).toContain("3 edits");
    // Two numbers, so the line has two points.
    expect(
        host.querySelector("[data-slot=sparkline] path")?.getAttribute("d"),
    ).toMatch(/^M[^LC]*[LC][^LC]*$/);
});

test("a JsonViewer shows JSON as a tree, and text that is none as text", () => {
    const host = mountPage(
        ["JsonViewer", { json: '{"name":"linen-ui"}' }],
        ["JsonViewer", { json: "{oops" }],
    );
    const [tree, text] = textsOf(host, "[data-slot=json-viewer]");

    expect(tree).toContain('name: "linen-ui"');
    expect(text).toContain("{oops");
});

test("an ImageCropper sends the part to keep", async () => {
    const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"/>')}`;
    const host = mountPage([
        "ImageCropper",
        { src: picture, alt: "Ridge", aspect: 1, name: "crop" },
    ]);

    await expect
        .poll(() => JSON.parse(sentAs(host, "crop")[0] as string) as unknown)
        .toEqual({ x: 0.25, y: 0, width: 0.5, height: 1, rotation: 0 });
});

test("a MediaPlayer has its captions, and a SignaturePad its buttons", () => {
    const host = mountPage(
        ["MediaPlayer", { label: "Tour", captions: "/en.vtt" }],
        ["SignaturePad", { label: "Sign" }],
        ["SignaturePad", { label: "Signed", readOnly: true }],
    );

    expect(host.querySelector("track")?.getAttribute("src")).toBe("/en.vtt");
    expect(textsOf(host, "[data-slot=signature-pad-clear]")).toHaveLength(1);
});

test("an ActionBar shows with no app to open it", async () => {
    mountPage(["ActionBar", { label: "Page" }, ["Button", { label: "Save" }]]);

    await expect
        .element(page.getByRole("button", { name: "Save" }))
        .toBeVisible();
});

test("a ClickAwayListener takes its child away on Escape", async () => {
    mountPage(["ClickAwayListener", {}, ["Text", { text: "Tip of the day" }]]);

    await userEvent.keyboard("{Escape}");

    await expect
        .element(page.getByText("Tip of the day"))
        .not.toBeInTheDocument();
});
