import { expect, test } from "vitest";
import type { ComponentDefinitionType } from "linen-ui";
import { definitions } from "./class-table.js";

/**
 * Each Part with a role or a name of its own, then the Prop that names the
 * Component.
 */
function accessibilityOf(definition: ComponentDefinitionType): string[] {
    const { parts, nameProp } = definition;

    return [
        ...parts
            .filter((part) => part.role !== undefined || part.nameRequired)
            .map(({ name, element, role, nameRequired }) =>
                [name, element, role, nameRequired && "named"]
                    .filter(Boolean)
                    .join(" "),
            ),
        ...(nameProp === undefined ? [] : [`by ${nameProp}`]),
    ];
}

test("each Component keeps its roles, its names and the Prop that gives them", () => {
    const found = definitions
        .map((definition) => [definition.name, accessibilityOf(definition)])
        .filter(([, facts]) => facts?.length);

    expect(Object.fromEntries(found)).toEqual({
        ActionBar: ["root div toolbar named", "by label"],
        ActionDial: [
            "trigger button named",
            "list ul named",
            "item button named",
        ],
        Agent: ["root ul list"],
        Alert: ["root div status", "close button named"],
        AutoComplete: ["root input combobox named", "list div listbox"],
        AutoScroller: [
            "region div region named",
            "button button button named",
            "by label",
        ],
        Avatar: ["image img named"],
        Badge: ["root span named"],
        Button: ["root button button named"],
        ButtonGroup: ["root div group named"],
        ButtonModule: ["root button button named", "bar div progressbar named"],
        Calendar: ["root div group named", "grid table grid"],
        CalendarHeatmap: ["root figure named", "by label"],
        Carousel: ["root section named", "slide div group"],
        Chart: ["root figure named", "plot div group"],
        Chat: ["root section named", "messages div log", "by label"],
        Checkpoint: ["restore button button named", "by restoreLabel"],
        CodeBlock: ["root div region named", "by label"],
        CodeDiff: ["code div region named", "by label"],
        ColorPicker: ["root button combobox named", "area div slider"],
        Command: ["input input combobox named", "list div listbox"],
        CompareSlider: ["input input named", "by label"],
        ContextMenu: ["menu div menu"],
        DateTimePicker: ["root button combobox named"],
        Dialog: ["content dialog dialog named"],
        Drawer: ["content dialog dialog named"],
        DropdownMenu: ["menu div menu", "item button menuitem"],
        DropdownMenuItem: ["root a menuitem named"],
        DualListbox: ["root div group named", "list div listbox"],
        EmojiPicker: ["list div grid", "option button gridcell"],
        EventCalendar: ["root div group named", "grid div grid", "by label"],
        Field: ["message p alert"],
        FileTree: ["root ul tree named", "item li treeitem"],
        FloatingActionButton: ["by label"],
        FloatingWindow: ["content div dialog named", "header div group"],
        Gallery: ["root ul named"],
        Heatmap: ["root figure named", "by label"],
        Image: ["root img named", "by alt"],
        ImageCropper: ["window div group named", "image img named", "by alt"],
        InlineCitation: ["pill button button"],
        InputGroup: ["root div group", "by label"],
        InputOtp: ["input input named"],
        Kanban: ["column section named"],
        Link: ["root a named"],
        LiquidHeart: ["root button button named", "by label"],
        Loader: ["root span status named", "by label"],
        MaskInput: ["root div group", "input input named", "by label"],
        MediaPlayer: ["root div group named", "by label"],
        Mention: ["list div listbox", "option div option", "by label"],
        Menubar: [
            "root div menubar named",
            "trigger button menuitem",
            "content div menu",
        ],
        MenubarMenu: [
            "trigger button menuitem named",
            "content div menu",
            "by label",
        ],
        NavigationMenu: [
            "root nav named",
            "trigger button named",
            "link a named",
            "by label",
        ],
        NavigationMenuItem: [
            "trigger button named",
            "link a named",
            "by label",
        ],
        NumberInput: [
            "root div group",
            "input input spinbutton named",
            "button button button named",
            "by label",
        ],
        PasswordInput: [
            "root div group",
            "input input named",
            "button button button named",
            "by label",
        ],
        PhoneInput: [
            "root div group",
            "button button named",
            "input input textbox named",
            "by label",
        ],
        Popover: ["content div dialog named"],
        Progress: ["root div progressbar named", "by label"],
        PromptInput: [
            "text textarea textbox",
            "attach button button",
            "send button button",
        ],
        QrCode: ["root div img named", "by label"],
        RadioGroup: ["root div radiogroup named"],
        Rating: ["root div named"],
        Resizable: ["handle div separator named"],
        ScrollArea: ["by label"],
        ScrollHint: ["region div region named", "by label"],
        SearchExpand: [
            "root div search",
            "button button button named",
            "input input searchbox named",
            "by label",
        ],
        Select: [
            "root button combobox named",
            "list div listbox",
            "option div option",
        ],
        SelectionArea: [
            "root div listbox named",
            "item div option",
            "by label",
        ],
        Separator: ["root div separator"],
        Sheet: ["content dialog dialog named"],
        Sidebar: [
            "sidebar aside complementary named",
            "group div group",
            "groupAction button named",
            "menuButton button named",
            "menuAction button named",
            "menuSubButton button named",
            "trigger button named",
            "by label",
        ],
        SignaturePad: ["area div application named", "by label"],
        Slider: ["input input named"],
        Sortable: ["root ul named", "by label"],
        Sparkline: ["root span img named", "by label"],
        Switch: ["root input switch"],
        TabPanel: ["root div tabpanel"],
        Table: ["root table table"],
        Tabs: ["list div tablist", "tab button tab", "panel div tabpanel"],
        TagsInput: [
            "root div group",
            "input input named",
            "remove button named",
            "by label",
        ],
        TimePicker: [
            "root div group named",
            "column div listbox",
            "option div option",
        ],
        Timer: ["root div timer named", "by label"],
        Toast: ["root div status", "close button named"],
        Toggle: ["root button button named"],
        ToggleGroup: ["root div group named"],
        Toolbar: ["root div toolbar named", "by label"],
        Tooltip: ["tip span tooltip"],
        Tour: ["root div dialog"],
        Trace: ["root ul list"],
        TraceItem: ["trigger button button"],
        TreeItem: ["root li treeitem"],
        TreeSelect: [
            "root button combobox named",
            "content div dialog named",
            "by label",
        ],
        TreeView: ["root ul tree named", "item li treeitem"],
    });
});

test("each heading value has its own level", () => {
    const levels = definitions.flatMap(({ name, heading }) =>
        heading === undefined
            ? []
            : [[name, heading.prop, heading.levels ?? heading.level]],
    );

    expect(levels).toEqual([
        ["AccordionItem", "title", 3],
        ["Card", "title", 3],
        ["Dialog", "title", 2],
        ["Drawer", "title", 2],
        ["FloatingWindow", "title", 2],
        ["Popover", "title", 2],
        ["Sheet", "title", 2],
        ["Text", "as", { h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6 }],
    ]);
});

test("everything a button or a link holds is a leaf, so nothing unsafe can sit in it", () => {
    const interactive = definitions.filter((definition) =>
        ["button", "link"].includes(definition.pattern),
    );
    expect(interactive.map((definition) => definition.name)).toEqual([
        "Button",
        "Link",
        "ButtonModule",
    ]);

    for (const { name, children } of interactive) {
        expect(children, name).not.toBe("any");

        for (const child of definitions) {
            if (!children.includes(child.name)) continue;

            expect(child.children, child.name).toEqual([]);
            expect(child.pattern, child.name).toBe("static");
        }
    }
});
