import { expect, test } from "vitest";

/** Those that draw no element of their own, only others or their children. */
const withoutElement = new Set([
    "ActionDial",
    "AgentConfirmation",
    "AgentPlan",
    "AgentQueue",
    "AgentReasoning",
    "AgentSources",
    "AgentStackTrace",
    "AgentSteps",
    "AgentSubagent",
    "AgentTask",
    "AgentTerminal",
    "AgentTestResults",
    "AgentTool",
    "AutoCompleteItem",
    "CalendarMonths",
    "CarouselArrows",
    "Chart",
    "ClickAwayListener",
    "CodeTheme",
    "ColorFields",
    "ColorPicker",
    "CommandItem",
    "ContextMenu",
    "ContextMenuContent",
    "ControlLabel",
    "DatePicker",
    "DateRangePicker",
    "DateTimePicker",
    "Dialog",
    "Drawer",
    "DropdownMenu",
    "DropdownMenuContent",
    "FieldControl",
    "FileList",
    "FloatingWindow",
    "FormField",
    "GradientPickerStops",
    "GroupLabel",
    "Lightbox",
    "MenubarContent",
    "MenubarMenu",
    "Mention",
    "MessageCopy",
    "OptionList",
    "PaginationPages",
    "PickerField",
    "Popover",
    "Portal",
    "Select",
    "SelectItem",
    "SelectField",
    "Sheet",
    "TimePicker",
    "Tour",
]);

/** The kebab-case name of a Component, such as `accordion-trigger`. */
function slotOf(name: string): string {
    return name.replaceAll(/(?<=[a-z])(?=[A-Z])/g, "-").toLowerCase();
}

/** The code of each element. A root can draw what one of its Parts shows. */
const codes = new Map<string, string>();
for (const [path, code] of Object.entries(
    import.meta.glob("../{elements,modules}/*/react/*.tsx", {
        query: "?raw",
        import: "default",
        eager: true,
    }) as Record<string, string>,
)) {
    const element = path.split("/")[2] as string;
    codes.set(element, `${codes.get(element) ?? ""}\n${code}`);
}

const components = [...codes.values()].flatMap((code) =>
    [...code.matchAll(/^export function ([A-Z]\w*)/gm)].map(
        ([, name = ""]) => ({ name, code }),
    ),
);

// A module draws the Component it is named after, which has the slot.
test.each(
    components.filter(
        ({ name }) => !withoutElement.has(name) && !name.endsWith("Module"),
    ),
)("$name has its own name in data-slot", ({ name, code }) => {
    expect(code).toMatch(new RegExp(`slot[^>]*?"${slotOf(name)}"`, "u"));
});

/** The names the code and the classes look for, such as `tab` and `card-title`. */
const searched = new Set(
    [
        ...codes.values(),
        ...Object.values(
            import.meta.glob("../{elements,modules}/*/core/*.ts", {
                query: "?raw",
                import: "default",
                eager: true,
            }) as Record<string, string>,
        ),
    ].flatMap((code) =>
        [...code.matchAll(/\[(?:data-)?slot=([a-z-]+)\]/g)].map(
            ([, name = ""]) => name,
        ),
    ),
);

test.each([...searched])("nothing passed to a Part replaces %s", (name) => {
    const all = [...codes.values()].join("\n");

    expect(all).toMatch(new RegExp(`slot"?[=:] ?"${name}"`, "u"));
    expect(all).not.toMatch(
        new RegExp(`data-slot="${name}"[^>]*\\{\\.\\.\\.props\\}`, "u"),
    );
});

test("every Component without an element is one of the Components", () => {
    const names = components.map(({ name }) => name);

    expect([...withoutElement].filter((name) => !names.includes(name))).toEqual(
        [],
    );
});
