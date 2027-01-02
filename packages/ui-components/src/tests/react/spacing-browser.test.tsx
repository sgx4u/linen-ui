/**
 * The spacing the Components share: the rows of every list, and a heading with
 * its details.
 */

import { act, type ReactElement } from "react";
import { afterAll, beforeAll, expect, test } from "vitest";
import { mount } from "../mount.js";
import { createCompiler } from "../tailwind.js";
import { menuItemClassName } from "../../elements/dropdown-menu/core/dropdown-menu-item-definition.js";
import {
    menuClassName,
    menuLabelClassName,
} from "../../elements/dropdown-menu/core/dropdown-menu-definition.js";
import {
    optionClassName,
    optionGroupClassName,
    optionListClassName,
} from "../../elements/select/core/select-definition.js";
import { navigationMenuPartClassName } from "../../elements/navigation-menu/core/navigation-menu-definition.js";
import { breadcrumbPartClassName } from "../../elements/breadcrumb/core/breadcrumb-definition.js";
import { treeRowClassName } from "../../elements/tree-view/core/tree-item-definition.js";
import { traceLineClassName } from "../../elements/trace/core/trace-definition.js";
import { sidebarPartClassName } from "../../modules/sidebar/core/sidebar-definition.js";
import {
    Card,
    CardDescription,
    CardTitle,
} from "../../elements/card/react/card.js";
import {
    Empty,
    EmptyDescription,
    EmptyTitle,
} from "../../elements/empty/react/empty.js";
import { DialogModule } from "../../modules/dialog-module/react/dialog-module.js";
import { PopoverModule } from "../../modules/popover-module/react/popover-module.js";
import {
    QuestionnaireItemModule,
    QuestionnaireModule,
} from "../../modules/questionnaire/react/questionnaire-module.js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "../../elements/dropdown-menu/react/dropdown-menu.js";
import { DropdownMenuItem } from "../../elements/dropdown-menu/react/dropdown-menu-item.js";
import { DropdownMenuSub } from "../../elements/dropdown-menu/react/menu-items.js";
import { TourModule } from "../../modules/tour-module/react/tour-module.js";

const style = document.createElement("style");
let compiler: Awaited<ReturnType<typeof createCompiler>>;

beforeAll(async () => {
    compiler = await createCompiler();
    document.head.append(style);
});

afterAll(() => {
    style.remove();
});

/** Gives the page the CSS of what is drawn, with no motion to wait for. */
function paint(): void {
    style.textContent = `${compiler.build(
        [...document.querySelectorAll("*")].flatMap((item) => [
            ...item.classList,
        ]),
    )} * { transition: none !important; }`;
}

/** The computed style of a box with these classes. */
function drawn(className: string): CSSStyleDeclaration {
    mount(
        <div className="text-sm">
            <div className={className} data-testid="row">
                Row
            </div>
        </div>,
    );
    paint();

    return getComputedStyle(
        [...document.querySelectorAll("[data-testid=row]")].at(-1) as Element,
    );
}

test.each([
    ["DropdownMenuItem", menuItemClassName({ tone: "plain", size: "md" })],
    ["an option of a Select", optionClassName()],
    ["NavigationMenuLink", navigationMenuPartClassName("panelLink")],
    ["a hidden step of a Breadcrumb", breadcrumbPartClassName("menuLink")],
    ["TreeItem", treeRowClassName()],
    ["TraceLine", traceLineClassName()],
    ["SidebarMenuButton", sidebarPartClassName("menuButton")],
    ["SidebarMenuSubButton", sidebarPartClassName("menuSubButton")],
])(
    "a row is as high and as wide inside as any other: %s",
    (name, className) => {
        const { height, paddingLeft, paddingRight, fontSize, borderRadius } =
            drawn(className);
        expect({ height, paddingLeft, paddingRight, fontSize }).toEqual({
            height: "32px",
            paddingLeft: "8px",
            paddingRight: "8px",
            fontSize: "14px",
        });
        // A row in a layer follows its corner: 12px, less the 5px around it.
        const corners: Record<string, string> = {
            TreeItem: "6px",
            TraceLine: "6px",
            SidebarMenuButton: "6px",
            SidebarMenuSubButton: "6px",
        };
        expect(borderRadius).toBe(corners[name] ?? "7px");
    },
);

test.each([
    ["DropdownMenuContent", menuClassName()],
    ["SelectContent", optionListClassName()],
    ["NavigationMenuContent", navigationMenuPartClassName("content")],
    ["the menu of a Breadcrumb", breadcrumbPartClassName("menu")],
])("a layer keeps 4 pixels around its rows: %s", (_, className) => {
    expect(drawn(className).padding).toBe("4px");
});

test("the name of a group has one space in a menu and in a list", () => {
    expect(drawn(menuLabelClassName()).padding).toBe("4px 8px");
    expect(drawn(optionGroupClassName()).padding).toBe("4px 8px");
});

const words = { title: "Plan", description: "For small teams." };

test.each<[string, ReactElement]>([
    [
        "Card",
        <Card>
            <CardTitle>Plan</CardTitle>
            <CardDescription>For small teams.</CardDescription>
        </Card>,
    ],
    [
        "Empty",
        <Empty>
            <EmptyTitle>Plan</EmptyTitle>
            <EmptyDescription>For small teams.</EmptyDescription>
        </Empty>,
    ],
    [
        "a Card with a box around both",
        <Card>
            <div>
                <CardTitle>Plan</CardTitle>
                <CardDescription>For small teams.</CardDescription>
            </div>
        </Card>,
    ],
    [
        "Questionnaire",
        <QuestionnaireModule>
            <QuestionnaireItemModule name="plan" {...words} />
        </QuestionnaireModule>,
    ],
    ["Dialog", <DialogModule {...words} defaultOpen />],
    ["Popover", <PopoverModule {...words} defaultOpen />],
    [
        "Tour",
        <TourModule
            defaultOpen
            steps={[
                { target: "body", title: "Plan", content: "For small teams." },
            ]}
        />,
    ],
])("the details start right under their heading: %s", async (_, node) => {
    mount(node);
    paint();
    /** The box of the element whose words these are. */
    const boxOf = (text: string): DOMRect => {
        const boxes = [
            ...document.querySelectorAll("h1,h2,h3,legend,p,div"),
        ].filter((item) => item.textContent === text);

        return (boxes.at(-1) as Element).getBoundingClientRect();
    };

    await expect.poll(() => boxOf("Plan").height).toBe(24);
    await expect
        .poll(() => boxOf("For small teams.").top - boxOf("Plan").bottom)
        .toBeCloseTo(0, 1);
});

test("a question without details keeps its answers away from its title", () => {
    mount(
        <QuestionnaireModule>
            <QuestionnaireItemModule
                name="plan"
                title="Plan"
                options={["Free", "Team"]}
            />
        </QuestionnaireModule>,
    );
    paint();
    /** The box of a Part of the question. */
    const boxOf = (slot: string): DOMRect =>
        (
            document.querySelector(`[data-slot=${slot}]`) as Element
        ).getBoundingClientRect();

    expect(
        boxOf("questionnaire-options").top -
            boxOf("questionnaire-title").bottom,
    ).toBe(12);
});

test("a menu inside a menu stands 4 pixels from it", async () => {
    mount(
        <DropdownMenu defaultOpen>
            <DropdownMenuTrigger>File</DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuSub label="Share">
                    <DropdownMenuItem>Link</DropdownMenuItem>
                </DropdownMenuSub>
            </DropdownMenuContent>
        </DropdownMenu>,
    );
    act(() => {
        document
            .querySelector<HTMLElement>("[data-slot=dropdown-menu-sub-trigger]")
            ?.click();
    });
    paint();

    await expect
        .poll(() => {
            window.dispatchEvent(new Event("resize"));
            const [outer, inner] = [
                ...document.querySelectorAll("[role=menu]"),
            ].map((menu) => menu.getBoundingClientRect());

            return Math.round((inner?.left ?? 0) - (outer?.right ?? 0));
        })
        .toBe(4);
});
