/**
 * Every class list the Definitions and the class helpers write, found through
 * the exports of `core.ts`, so a test can read all classes at
 * once. Each entry is the class list of one Part under one choice of Variants.
 * A helper that is exported and not listed here fails the completeness test,
 * and a Part of one that is not listed fails the type check, so neither can hide
 * from the checks.
 */

import { classNameOf, type ComponentDefinitionType } from "linen-ui";
import * as c from "../../core.js";
import { colorNames } from "./theme-colors.js";

/** One class list, with what wrote it. */
export type ClassEntryType = {
    /** The exported helper, or the Definition's own `classes`, that wrote it. */
    readonly source: string;
    /** The name of the Component. */
    readonly component: string;
    /** The Part that gets the classes. */
    readonly part: string;
    /** The class names, one each. */
    readonly classes: readonly string[];
};

/** Whether an exported value is a Definition. */
export function isDefinition(value: unknown): value is ComponentDefinitionType {
    return typeof value === "object" && value !== null && "schema" in value;
}

/** Every Definition the index exports. */
export const definitions: readonly ComponentDefinitionType[] = (
    Object.values(c) as unknown[]
).filter(isDefinition);

/** The values of one enum Prop of a Definition. */
function enumValues(
    definition: ComponentDefinitionType,
    prop: string,
): readonly string[] {
    for (const candidate of definition.props) {
        if (candidate.name === prop && candidate.type === "enum") {
            return candidate.values;
        }
    }

    throw new Error(`${definition.name} has no enum Prop ${prop}`);
}

/** The `classes` of every Definition, for each choice of its Variants. */
function definitionEntries(): readonly ClassEntryType[] {
    return definitions.flatMap((definition) => {
        const { name, classes } = definition;

        return choicesOf(definition, ...Object.keys(classes.variants)).map(
            (choice) => ({
                source: `${name}.classes ${Object.values(choice).join(" ")}`,
                component: name,
                part: "root",
                classes: classNameOf(classes, choice)
                    .split(" ")
                    .filter(Boolean),
            }),
        );
    });
}

/** Helpers called with each value of one enum Prop; the Part is `root` by default. */
const helpersOfOneProp: readonly (readonly [
    helper: keyof typeof c,
    definition: ComponentDefinitionType,
    prop: string,
    part?: string,
])[] = [
    ["buttonGroupClassName", c.buttonGroupDefinition, "orientation"],
    ["containerClassName", c.containerDefinition, "size"],
    ["iconClassName", c.iconDefinition, "size"],
    ["listClassName", c.listDefinition, "as"],
    ["statsTrendClassName", c.statsDefinition, "trend", "trend"],
    ["tableClassName", c.tableDefinition, "density"],
    ["textColorClassName", c.textDefinition, "color"],
    ["highlightClassName", c.highlightDefinition, "variant", "match"],
    ["listItemClassName", c.listItemDefinition, "color"],
    ["loaderClassName", c.loaderDefinition, "variant"],
    ["aspectRatioClassName", c.aspectRatioDefinition, "ratio"],
    ["backgroundClassName", c.backgroundDefinition, "variant"],
    ["conversationMarkerClassName", c.conversationMarkerDefinition, "variant"],
    [
        "floatingActionButtonClassName",
        c.floatingActionButtonDefinition,
        "position",
    ],
    ["textFormatClassName", c.textFormatDefinition, "as"],
    ["messageClassName", c.messageDefinition, "align"],
    ["resizableClassName", c.resizableDefinition, "direction"],
    ["resizableHandleClassName", c.resizableDefinition, "direction", "handle"],
    ["resizableGripClassName", c.resizableDefinition, "direction", "grip"],
    ["stickyBoxClassName", c.stickyBoxDefinition, "edge"],
    ["navigationMenuClassName", c.navigationMenuDefinition, "orientation"],
    [
        "navigationMenuArrowClassName",
        c.navigationMenuDefinition,
        "orientation",
        "arrow",
    ],
    ["traceTitleClassName", c.traceItemDefinition, "status", "title"],
    ["traceIconClassName", c.traceItemDefinition, "status", "icon"],
];

/** Helpers called with nothing; the Part is `root` by default. */
const helpersOfNoProp: readonly (readonly [
    helper: keyof typeof c,
    component: string,
    part?: string,
])[] = [
    ["statsClassName", "Stats"],
    ["indicatorsClassName", "Indicators"],
    ["selectionAreaClassName", "SelectionArea"],
    ["selectionAreaItemClassName", "SelectionArea", "item"],
    ["selectionAreaBoxClassName", "SelectionArea", "box"],
    ["virtualizerClassName", "Virtualizer"],
    ["breadcrumbClassName", "Breadcrumb", "list"],
    ["emptyClassName", "Empty"],
    ["visuallyHiddenClassName", "VisuallyHidden"],
    ["skeletonHandoffClassName", "Skeleton", "handoff"],
    ["liquidHeartClassName", "LiquidHeart"],
    ["autoScrollerClassName", "AutoScroller"],
    ["smoothScrollClassName", "SmoothScroll"],
    ["directionProviderClassName", "DirectionProvider"],
    ["menubarClassName", "Menubar"],
    ["menubarTriggerClassName", "Menubar", "trigger"],
    ["menuIndicatorClassName", "DropdownMenu", "indicator"],
    ["traceClassName", "Trace"],
    ["traceLineClassName", "Trace", "line"],
    ["agentClassName", "Agent"],
    ["chatClassName", "Chat"],
    ["checkpointClassName", "Checkpoint"],
    ["fileTreeClassName", "FileTree"],
    ["inlineCitationClassName", "InlineCitation"],
    ["promptInputClassName", "PromptInput"],
    ["codeDiffClassName", "CodeDiff"],
    ["collapsibleBoxClassName", "Collapsible", "box"],
    ["collapsibleContentClassName", "Collapsible", "content"],
    ["contextMenuPointClassName", "ContextMenu", "point"],
    ["menuShortcutClassName", "DropdownMenu", "shortcut"],
    ["emojiPickerClassName", "EmojiPicker"],
    ["fieldRequiredClassName", "Field", "required"],
    ["floatingWindowClassName", "FloatingWindow"],
    ["hoverCardRootClassName", "HoverCard"],
    ["imageCropperClassName", "ImageCropper"],
    ["imageCropperAreaClassName", "ImageCropper", "area"],
    ["mediaPlayerVideoClassName", "MediaPlayer", "video"],
    ["mentionClassName", "Mention"],
    ["numberTickerClassName", "NumberTicker"],
    ["relativeTimeFocusClassName", "RelativeTime", "focus"],
    ["resizableStepClassName", "Resizable", "step"],
    ["signaturePadClassName", "SignaturePad"],
    ["signaturePadAreaClassName", "SignaturePad", "area"],
    ["sortableItemClassName", "Sortable", "item"],
    ["sortableHandleClassName", "Sortable", "handle"],
    ["sortableSlotClassName", "Sortable", "slot"],
    ["sortableLiftClassName", "Sortable", "lift"],
    ["tableOfContentsClassName", "TableOfContents"],
    ["textAnimateFocusClassName", "TextAnimate", "focus"],
    ["tooltipRootClassName", "Tooltip"],
    ["loadingButtonWordsClassName", "ButtonModule", "hidden"],
    ["kanbanClassName", "Kanban"],
    ["kanbanColumnClassName", "Kanban", "column"],
    ["kanbanHeaderClassName", "Kanban", "header"],
    ["kanbanTitleClassName", "Kanban", "title"],
    ["kanbanCardsClassName", "Kanban", "cards"],
    ["kanbanCardClassName", "Kanban", "card"],
    ["showMoreClassName", "ShowMore"],
    ["questionnaireClassName", "Questionnaire"],
];

/**
 * Helpers called with the name of one of the Parts they style, and those called
 * with one value, whose Part has its name before the values.
 */
const helpersOfParts: readonly (readonly [
    helper: keyof typeof c,
    component: string,
    names: readonly string[],
    part?: string,
])[] = [
    [
        "calendarPartClassName",
        "Calendar",
        keysOf<InputOfType<typeof c.calendarPartClassName>>({
            month: true,
            grid: true,
            week: true,
            weekNumber: true,
            step: true,
            stepSpace: true,
            arrow: true,
            monthSelect: true,
            yearSelect: true,
            selects: true,
        }),
    ],
    [
        "carouselPartClassName",
        "Carousel",
        keysOf<InputOfType<typeof c.carouselPartClassName>>({
            dots: true,
            thumbnailsBox: true,
            thumbnails: true,
        }),
    ],
    [
        "chartPartClassName",
        "Chart",
        keysOf<InputOfType<typeof c.chartPartClassName>>({
            legendKey: true,
            legendMark: true,
            lineMark: true,
            tooltipTitle: true,
            tooltipRow: true,
            tooltipMark: true,
            tooltipValue: true,
            tooltipName: true,
        }),
    ],
    [
        "codeDiffPartClassName",
        "CodeDiff",
        keysOf<InputOfType<typeof c.codeDiffPartClassName>>({
            header: true,
            name: true,
            counts: true,
            added: true,
            removed: true,
            controls: true,
            scroll: true,
            scrollShort: true,
            pre: true,
            preWrapped: true,
            unified: true,
            split: true,
            splitWrapped: true,
            line: true,
            secondColumn: true,
            delete: true,
            insert: true,
            none: true,
            deletedPiece: true,
            insertedPiece: true,
            gap: true,
            gapButton: true,
        }),
    ],
    [
        "colorPickerPartClassName",
        "ColorPicker",
        keysOf<InputOfType<typeof c.colorPickerPartClassName>>({
            format: true,
            withFormatMenu: true,
            formatMenu: true,
            eyeDropper: true,
            eyeDropperIcon: true,
            swatches: true,
            swatch: true,
            swatchColor: true,
            gradientPreview: true,
            gradientBar: true,
            gradientBarTrack: true,
            gradientAngle: true,
            gradientAngleLabel: true,
            gradientStop: true,
            gradientStopRow: true,
            gradientIconButton: true,
            gradientIcon: true,
        }),
    ],
    [
        "commandPartClassName",
        "Command",
        keysOf<InputOfType<typeof c.commandPartClassName>>({ icon: true }),
    ],
    [
        "conversationMarkerPartClassName",
        "ConversationMarker",
        keysOf<InputOfType<typeof c.conversationMarkerPartClassName>>({
            icon: true,
            content: true,
        }),
    ],
    [
        "datePickerPartClassName",
        "DateTimePicker",
        keysOf<InputOfType<typeof c.datePickerPartClassName>>({
            close: true,
            typed: true,
            typedDay: true,
            typedDayFound: true,
            clear: true,
        }),
    ],
    [
        "descriptionListPartClassName",
        "DescriptionList",
        keysOf<InputOfType<typeof c.descriptionListPartClassName>>({
            item: true,
            term: true,
            details: true,
        }),
    ],
    [
        "dialogPartClassName",
        "Dialog",
        keysOf<InputOfType<typeof c.dialogPartClassName>>({
            title: true,
            description: true,
            corner: true,
            besideCorner: true,
        }),
    ],
    [
        "dualListboxPartClassName",
        "DualListbox",
        keysOf<InputOfType<typeof c.dualListboxPartClassName>>({
            panel: true,
            heading: true,
            actions: true,
            button: true,
            arrow: true,
        }),
    ],
    [
        "emojiPickerPartClassName",
        "EmojiPicker",
        keysOf<InputOfType<typeof c.emojiPickerPartClassName>>({
            search: true,
            groups: true,
            group: true,
            list: true,
            heading: true,
            row: true,
            emoji: true,
            empty: true,
            preview: true,
            picture: true,
            name: true,
            tones: true,
            tone: true,
        }),
    ],
    [
        "emptyPartClassName",
        "Empty",
        keysOf<InputOfType<typeof c.emptyPartClassName>>({
            icon: true,
            title: true,
            description: true,
            actions: true,
        }),
    ],
    [
        "eventCalendarPartClassName",
        "EventCalendar",
        keysOf<InputOfType<typeof c.eventCalendarPartClassName>>({
            root: true,
            header: true,
            heading: true,
            title: true,
            steps: true,
            arrow: true,
            viewsWide: true,
            viewsNarrow: true,
            month: true,
            row: true,
            weekdays: true,
            weekday: true,
            cell: true,
            dayNumber: true,
            dayNumberPress: true,
            outsideNumber: true,
            bar: true,
            more: true,
            dots: true,
            dot: true,
            dayList: true,
            dayListTitle: true,
            popover: true,
            time: true,
            grid: true,
            head: true,
            corner: true,
            columnHead: true,
            columnNumber: true,
            allDayLabel: true,
            allDayTrack: true,
            allDayCells: true,
            hourAxis: true,
            hourLabel: true,
            hourText: true,
            column: true,
            slot: true,
            slotPress: true,
            blocks: true,
            block: true,
            nowLine: true,
            agenda: true,
            agendaDay: true,
            agendaDate: true,
            agendaList: true,
        }),
    ],
    [
        "fileInputPartClassName",
        "FileInput",
        keysOf<InputOfType<typeof c.fileInputPartClassName>>({
            icon: true,
            title: true,
            titleHeld: true,
            titleUnder: true,
            titleOver: true,
            description: true,
            listRemove: true,
            listRemoveIcon: true,
            module: true,
            moduleList: true,
            imageBox: true,
            imageEmptyIcon: true,
            imageOverIcon: true,
            picture: true,
            imageRemove: true,
            imageRemoveIcon: true,
        }),
    ],
    [
        "floatingWindowPartClassName",
        "FloatingWindow",
        keysOf<InputOfType<typeof c.floatingWindowPartClassName>>({
            header: true,
            title: true,
            body: true,
            button: true,
            handle: true,
        }),
    ],
    [
        "lightboxPartClassName",
        "Gallery",
        keysOf<InputOfType<typeof c.lightboxPartClassName>>({
            body: true,
            header: true,
            counter: true,
            figure: true,
            image: true,
            caption: true,
            controls: true,
            button: true,
            thumbnailsBox: true,
            thumbnails: true,
        }),
    ],
    [
        "numberTickerPartClassName",
        "NumberTicker",
        keysOf<InputOfType<typeof c.numberTickerPartClassName>>({
            digit: true,
            digits: true,
        }),
    ],
    [
        "overflowListPartClassName",
        "OverflowList",
        keysOf<InputOfType<typeof c.overflowListPartClassName>>({
            item: true,
            more: true,
            count: true,
            panel: true,
            list: true,
        }),
    ],
    [
        "popoverPartClassName",
        "Popover",
        keysOf<InputOfType<typeof c.popoverPartClassName>>({
            title: true,
            description: true,
        }),
    ],
    [
        "selectPartClassName",
        "Select",
        keysOf<InputOfType<typeof c.selectPartClassName>>({
            value: true,
            placeholder: true,
            arrow: true,
            text: true,
            label: true,
            description: true,
            check: true,
        }),
    ],
    [
        "stepPartClassName",
        "Stepper",
        keysOf<InputOfType<typeof c.stepPartClassName>>({
            content: true,
            title: true,
            description: true,
        }),
    ],
    [
        "tableOfContentsPartClassName",
        "TableOfContents",
        keysOf<InputOfType<typeof c.tableOfContentsPartClassName>>({
            list: true,
            mark: true,
            link: true,
        }),
    ],
    [
        "pickerPartClassName",
        "TimePicker",
        keysOf<InputOfType<typeof c.pickerPartClassName>>({
            trigger: true,
            text: true,
            placeholder: true,
            content: true,
        }),
    ],
    [
        "toastPartClassName",
        "Toast",
        keysOf<InputOfType<typeof c.toastPartClassName>>({
            content: true,
            title: true,
            description: true,
            action: true,
            close: true,
            cross: true,
        }),
    ],
    [
        "tourCenteredClassName",
        "Tour",
        keysOf<InputOfType<typeof c.tourCenteredClassName>>({
            card: true,
            spotlight: true,
        }),
    ],
    [
        "tourPartClassName",
        "Tour",
        keysOf<InputOfType<typeof c.tourPartClassName>>({
            progress: true,
            title: true,
            description: true,
            actions: true,
            skip: true,
        }),
    ],
    [
        "treeItemPartClassName",
        "TreeView",
        keysOf<InputOfType<typeof c.treeItemPartClassName>>({ label: true }),
    ],
    [
        "actionBarPartClassName",
        "ActionBar",
        keysOf<InputOfType<typeof c.actionBarPartClassName>>({ count: true }),
    ],
    [
        "jsonViewerPartClassName",
        "JsonViewer",
        keysOf<InputOfType<typeof c.jsonViewerPartClassName>>({
            box: true,
            tree: true,
            list: true,
            row: true,
            spacer: true,
            actions: true,
            more: true,
            muted: true,
        }),
    ],
    [
        "numberInputPartClassName",
        "NumberInput",
        keysOf<InputOfType<typeof c.numberInputPartClassName>>({
            input: true,
            centered: true,
            stack: true,
            arrow: true,
            up: true,
            down: true,
            button: true,
        }),
    ],
    [
        "passwordInputPartClassName",
        "PasswordInput",
        keysOf<InputOfType<typeof c.passwordInputPartClassName>>({
            root: true,
            caps: true,
            meter: true,
            bars: true,
            bar: true,
            word: true,
        }),
    ],
    [
        "phoneInputPartClassName",
        "PhoneInput",
        keysOf<InputOfType<typeof c.phoneInputPartClassName>>({
            input: true,
            button: true,
            code: true,
            content: true,
            command: true,
            flag: true,
            name: true,
            check: true,
        }),
    ],
    [
        "showMorePartClassName",
        "ShowMore",
        keysOf<InputOfType<typeof c.showMorePartClassName>>({
            lines: true,
            height: true,
            content: true,
            fade: true,
            button: true,
        }),
    ],
    [
        "tagsInputPartClassName",
        "TagsInput",
        keysOf<InputOfType<typeof c.tagsInputPartClassName>>({
            list: true,
            item: true,
            tag: true,
            words: true,
            remove: true,
            plain: true,
            field: true,
            error: true,
        }),
    ],
    [
        "treeSelectPartClassName",
        "TreeSelect",
        keysOf<InputOfType<typeof c.treeSelectPartClassName>>({
            content: true,
            search: true,
            region: true,
            scroll: true,
            empty: true,
            row: true,
            box: true,
            check: true,
            icon: true,
        }),
    ],
    [
        "chartDrawingClassName",
        "Chart",
        keysOf<InputOfType<typeof c.chartDrawingClassName>>({
            waiting: true,
            drawing: true,
            drawn: true,
        }),
        "drawing",
    ],
    [
        "heatmapPartClassName",
        "Heatmap",
        keysOf<InputOfType<typeof c.heatmapPartClassName>>({
            scroll: true,
            gridTable: true,
            calendarTable: true,
            columnHeader: true,
            monthHeader: true,
            rowHeader: true,
            cell: true,
            day: true,
            strong: true,
            blank: true,
            none: true,
            legend: true,
            swatch: true,
        }),
    ],
    [
        "chartMotionClassName",
        "Chart",
        keysOf<InputOfType<typeof c.chartMotionClassName>>({
            vertical: true,
            horizontal: true,
            line: true,
            fade: true,
            shape: true,
        }),
        "motion",
    ],
    [
        "compareSliderClassName",
        "CompareSlider",
        keysOf<InputOfType<typeof c.compareSliderClassName>>({
            horizontal: true,
            vertical: true,
        }),
        "root",
    ],
    [
        "compareSliderBeforeClassName",
        "CompareSlider",
        keysOf<InputOfType<typeof c.compareSliderBeforeClassName>>({
            horizontal: true,
            vertical: true,
        }),
        "before",
    ],
    [
        "dataTableRowClassName",
        "DataTable",
        keysOf<InputOfType<typeof c.dataTableRowClassName>>({
            plain: true,
            even: true,
            picked: true,
        }),
        "row",
    ],
    [
        "dualListboxActionsClassName",
        "DualListbox",
        keysOf<InputOfType<typeof c.dualListboxActionsClassName>>({
            horizontal: true,
            vertical: true,
        }),
        "actions",
    ],
    [
        "dualListboxArrowClassName",
        "DualListbox",
        keysOf<InputOfType<typeof c.dualListboxArrowClassName>>({
            horizontal: true,
            vertical: true,
        }),
        "arrow",
    ],
    [
        "floatingWindowHandleClassName",
        "FloatingWindow",
        c.floatingWindowHandles,
        "handle",
    ],
    [
        "imageCropperWindowClassName",
        "ImageCropper",
        keysOf<InputOfType<typeof c.imageCropperWindowClassName>>({
            rectangle: true,
            round: true,
        }),
        "window",
    ],
    [
        "marqueeTrackClassName",
        "Marquee",
        keysOf<InputOfType<typeof c.marqueeTrackClassName>>({
            horizontal: true,
            vertical: true,
        }),
        "track",
    ],
    [
        "mediaPlayerClassName",
        "MediaPlayer",
        keysOf<InputOfType<typeof c.mediaPlayerClassName>>({
            video: true,
            audio: true,
        }),
        "root",
    ],
    [
        "mediaPlayerControlsClassName",
        "MediaPlayer",
        keysOf<InputOfType<typeof c.mediaPlayerControlsClassName>>({
            video: true,
            audio: true,
        }),
        "controls",
    ],
    [
        "mediaPlayerButtonClassName",
        "MediaPlayer",
        keysOf<InputOfType<typeof c.mediaPlayerButtonClassName>>({
            video: true,
            audio: true,
        }),
        "button",
    ],
    [
        "mediaPlayerSeekClassName",
        "MediaPlayer",
        keysOf<InputOfType<typeof c.mediaPlayerSeekClassName>>({
            video: true,
            audio: true,
        }),
        "seek",
    ],
    [
        "qrCodeClassName",
        "QrCode",
        keysOf<InputOfType<typeof c.qrCodeClassName>>({
            xs: true,
            sm: true,
            md: true,
            lg: true,
            xl: true,
        }),
        "root",
    ],
    [
        "resizableStepsClassName",
        "Resizable",
        keysOf<InputOfType<typeof c.resizableStepsClassName>>({
            row: true,
            column: true,
        }),
        "steps",
    ],
    [
        "toolbarGroupClassName",
        "Toolbar",
        keysOf<InputOfType<typeof c.toolbarGroupClassName>>({
            horizontal: true,
            vertical: true,
        }),
        "group",
    ],
    [
        "toolbarSeparatorClassName",
        "Toolbar",
        keysOf<InputOfType<typeof c.toolbarSeparatorClassName>>({
            horizontal: true,
            vertical: true,
        }),
        "separator",
    ],
    [
        "actionBarClassName",
        "ActionBar",
        keysOf<InputOfType<typeof c.actionBarClassName>>({
            bottom: true,
            top: true,
        }),
        "root",
    ],
    [
        "loadingButtonLoaderClassName",
        "ButtonModule",
        keysOf<InputOfType<typeof c.loadingButtonLoaderClassName>>({
            start: true,
            end: true,
            replace: true,
        }),
        "loadingButtonLoader",
    ],
    [
        "tagsInputClassName",
        "TagsInput",
        enumValues(c.inputDefinition, "size"),
        "root",
    ],
    [
        "tagsInputRowClassName",
        "TagsInput",
        enumValues(c.inputDefinition, "size"),
        "row",
    ],
    [
        "tagsInputTagClassName",
        "TagsInput",
        enumValues(c.inputDefinition, "size"),
        "tag",
    ],
];

/** The colors of an event, which its Definition has in a list and not an enum. */
const eventColors = [
    "primary",
    "secondary",
    "success",
    "warn",
    "danger",
    "muted",
] as const;

/**
 * Helpers called with one value of each choice: alone for one choice, and as an
 * object for more. A choice is an enum Prop of the Definition of its name, or
 * the values themselves.
 */
const helpersOfChoices: readonly (readonly [
    helper: keyof typeof c,
    definition: ComponentDefinitionType,
    part: string,
    choices: readonly string[] | Readonly<Record<string, readonly string[]>>,
])[] = [
    [
        "backgroundPatternClassName",
        c.backgroundDefinition,
        "pattern",
        {
            fade: keysOf<InputOfType<typeof c.backgroundPatternClassName>>({
                none: true,
                top: true,
                bottom: true,
                start: true,
                end: true,
                edges: true,
                center: true,
            }),
        },
    ],
    [
        "breadcrumbPartClassName",
        c.breadcrumbDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.breadcrumbPartClassName>>({
                item: true,
                link: true,
                current: true,
                more: true,
                menu: true,
                menuLink: true,
                list: true,
            }),
        },
    ],
    ["alertClassName", c.alertDefinition, "root", ["status", "variant"]],
    [
        "alertPartClassName",
        c.alertDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.alertPartClassName>>({
                icon: true,
                content: true,
                title: true,
                description: true,
                actions: true,
                close: true,
                cross: true,
            }),
        },
    ],
    [
        "badgeClassName",
        c.badgeDefinition,
        "root",
        ["variant", "size", "radius"],
    ],
    ["avatarClassName", c.avatarDefinition, "root", ["size", "radius"]],
    ["cardClassName", c.cardDefinition, "root", ["variant", "size", "radius"]],
    ["skeletonClassName", c.skeletonDefinition, "root", ["shape", "animation"]],
    [
        "skeletonHandoffPartClassName",
        c.skeletonDefinition,
        "mark",
        {
            part: keysOf<InputOfType<typeof c.skeletonHandoffPartClassName>>({
                content: true,
                arriving: true,
                leaving: true,
            }),
        },
    ],
    [
        "liquidHeartPartClassName",
        c.liquidHeartDefinition,
        "mark",
        {
            part: keysOf<InputOfType<typeof c.liquidHeartPartClassName>>({
                heart: true,
                liquid: true,
                outline: true,
                shine: true,
            }),
        },
    ],
    [
        "progressButtonClassName",
        c.buttonModuleDefinition,
        "root",
        {
            size: keysOf<InputOfType<typeof c.progressButtonClassName>>({
                xs: true,
                sm: true,
                md: true,
                lg: true,
                xl: true,
            }),
        },
    ],
    [
        "progressButtonPartClassName",
        c.buttonModuleDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.progressButtonPartClassName>>({
                track: true,
                button: true,
                bar: true,
                percent: true,
            }),
        },
    ],
    ["searchExpandClassName", c.searchExpandDefinition, "root", ["size"]],
    [
        "eventCalendarDotClassName",
        c.eventCalendarDefinition,
        "dot",
        { color: eventColors },
    ],
    [
        "typesetClassName",
        c.typesetDefinition,
        "root",
        ["size", "leading", "flow"],
    ],
    ["sortableClassName", c.sortableDefinition, "root", ["orientation", "gap"]],
    [
        "searchExpandPartClassName",
        c.searchExpandDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.searchExpandPartClassName>>({
                input: true,
                shortcut: true,
            }),
        },
    ],
    [
        "searchExpandButtonClassName",
        c.searchExpandDefinition,
        "button",
        ["size"],
    ],
    [
        "attachmentClassName",
        c.attachmentDefinition,
        "root",
        ["state", "layout"],
    ],
    ["backdropClassName", c.backdropDefinition, "root", ["variant"]],
    ["textClassName", c.textDefinition, "root", ["variant", "color"]],
    ["labelClassName", c.labelDefinition, "root", ["size", "color"]],
    ["dialogClassName", c.dialogDefinition, "content", ["size", "padding"]],
    [
        "timelineClassName",
        c.timelineDefinition,
        "root",
        ["orientation", "size"],
    ],
    [
        "timelineItemClassName",
        c.timelineItemDefinition,
        "root",
        { orientation: enumValues(c.timelineDefinition, "orientation") },
    ],
    [
        "timelineConnectorClassName",
        c.timelineItemDefinition,
        "connector",
        { orientation: enumValues(c.timelineDefinition, "orientation") },
    ],
    [
        "timelineContentClassName",
        c.timelineItemDefinition,
        "content",
        { orientation: enumValues(c.timelineDefinition, "orientation") },
    ],
    [
        "timelineStepClassName",
        c.timelineItemDefinition,
        "step",
        {
            status: enumValues(c.timelineItemDefinition, "status"),
            variant: enumValues(c.timelineDefinition, "variant"),
        },
    ],
    [
        "messageBubbleClassName",
        c.messageDefinition,
        "bubble",
        ["align", "variant", "radius"],
    ],
    [
        "loaderPieceClassName",
        c.loaderDefinition,
        "piece",
        {
            variant: keysOf<InputOfType<typeof c.loaderPieceClassName>>({
                spokes: true,
                dots: true,
            }),
        },
    ],
    ["buttonClassName", c.buttonDefinition, "root", ["variant", "size"]],
    [
        "progressClassName",
        c.progressDefinition,
        "root",
        ["shape", "variant", "size"],
    ],
    [
        "progressFillClassName",
        c.progressDefinition,
        "fill",
        ["fill", "variant"],
    ],
    [
        "separatorClassName",
        c.separatorDefinition,
        "root",
        ["orientation", "variant", "size"],
    ],
    ["inputClassName", c.inputDefinition, "root", ["variant", "size", "state"]],
    [
        "textareaClassName",
        c.textareaDefinition,
        "root",
        ["variant", "size", "state", "resize"],
    ],
    [
        "checkboxClassName",
        c.checkboxDefinition,
        "root",
        ["variant", "size", "state"],
    ],
    ["checkboxMarkClassName", c.checkboxDefinition, "mark", []],
    ["radioClassName", c.radioDefinition, "root", ["size", "state"]],
    [
        "switchClassName",
        c.switchDefinition,
        "root",
        ["variant", "size", "state"],
    ],
    ["toggleClassName", c.toggleDefinition, "root", ["variant", "size"]],
    ["toggleGroupClassName", c.toggleGroupDefinition, "root", ["orientation"]],
    ["sliderClassName", c.sliderDefinition, "root", ["orientation"]],
    ["sliderTrackClassName", c.sliderDefinition, "track", ["orientation"]],
    ["sliderValueClassName", c.sliderDefinition, "value", ["orientation"]],
    ["ratingClassName", c.ratingDefinition, "root", ["size"]],
    [
        "inputGroupClassName",
        c.inputGroupDefinition,
        "root",
        ["variant", "size", "state"],
    ],
    [
        "inputGroupAddonClassName",
        c.inputGroupDefinition,
        "addon",
        {
            place: keysOf<InputOfType<typeof c.inputGroupAddonClassName>>({
                start: true,
                end: true,
                top: true,
                bottom: true,
            }),
        },
    ],
    ["inputGroupFieldClassName", c.inputGroupDefinition, "field", []],
    ["inputOtpClassName", c.inputOtpDefinition, "root", ["size"]],
    ["inputOtpSlotClassName", c.inputOtpDefinition, "slot", ["state"]],
    ["collapsibleClassName", c.collapsibleDefinition, "root", []],
    [
        "collapsibleTriggerClassName",
        c.collapsibleDefinition,
        "collapsibleTrigger",
        {
            variant: enumValues(c.buttonDefinition, "variant"),
        },
    ],
    [
        "collapsibleArrowClassName",
        c.collapsibleDefinition,
        "collapsibleArrow",
        [],
    ],
    ["accordionClassName", c.accordionDefinition, "root", []],
    ["accordionItemClassName", c.accordionItemDefinition, "root", []],
    [
        "accordionTriggerClassName",
        c.accordionItemDefinition,
        "accordionTrigger",
        [],
    ],
    ["tabsClassName", c.tabsDefinition, "root", ["orientation"]],
    [
        "tabListClassName",
        c.tabsDefinition,
        "tabList",
        ["variant", "orientation"],
    ],
    ["tabClassName", c.tabsDefinition, "tab", ["variant"]],
    ["tabMarkerClassName", c.tabsDefinition, "tabMarker", ["variant"]],
    [
        "tabHintClassName",
        c.tabsDefinition,
        "hint",
        {
            edge: keysOf<InputOfType<typeof c.tabHintClassName>>({
                left: true,
                right: true,
            }),
        },
    ],
    ["tabPanelClassName", c.tabsDefinition, "tabPanel", []],
    ["stepperClassName", c.stepperDefinition, "root", ["orientation"]],
    [
        "stepClassName",
        c.stepperDefinition,
        "step",
        {
            orientation: enumValues(c.stepperDefinition, "orientation"),
            place: ["before", "last"],
        },
    ],
    ["stepRailClassName", c.stepperDefinition, "stepRail", ["orientation"]],
    [
        "stepMarkerClassName",
        c.stepperDefinition,
        "stepMarker",
        {
            status: keysOf<InputOfType<typeof c.stepMarkerClassName>>({
                done: true,
                current: true,
                coming: true,
            }),
        },
    ],
    [
        "stepLineClassName",
        c.stepperDefinition,
        "line",
        {
            status: ["done", "current", "coming"],
            orientation: enumValues(c.stepperDefinition, "orientation"),
        },
    ],
    ["paginationClassName", c.paginationDefinition, "root", []],
    ["paginationPageClassName", c.paginationDefinition, "paginationPage", []],
    ["paginationGapClassName", c.paginationDefinition, "paginationGap", []],
    ["paginationJumpClassName", c.paginationDefinition, "paginationJump", []],
    ["treeViewClassName", c.treeViewDefinition, "root", []],
    ["treeItemClassName", c.treeViewDefinition, "treeItem", []],
    ["treeRowClassName", c.treeViewDefinition, "treeRow", []],
    ["treeArrowClassName", c.treeViewDefinition, "treeArrow", []],
    ["treeGroupClassName", c.treeViewDefinition, "treeGroup", []],
    ["popoverClassName", c.popoverDefinition, "content", ["shadow", "border"]],
    [
        "keyboardShortcutClassName",
        c.keyboardShortcutDefinition,
        "root",
        ["variant", "size"],
    ],
    ["hoverCardClassName", c.hoverCardDefinition, "card", []],
    ["tooltipClassName", c.tooltipDefinition, "tip", ["variant", "size"]],
    ["tooltipArrowClassName", c.tooltipDefinition, "tip", []],
    ["menuClassName", c.dropdownMenuDefinition, "menu", []],
    [
        "menuItemClassName",
        c.dropdownMenuDefinition,
        "item",
        {
            tone: enumValues(c.dropdownMenuItemDefinition, "tone"),
            size: enumValues(c.dropdownMenuItemDefinition, "size"),
        },
    ],
    ["menuLabelClassName", c.dropdownMenuDefinition, "label", []],
    [
        "buttonGroupSeparatorClassName",
        c.buttonGroupSeparatorDefinition,
        "root",
        [],
    ],
    ["menuSeparatorClassName", c.dropdownMenuDefinition, "separator", []],
    ["phoneSheetClassName", c.dropdownMenuDefinition, "phone-sheet", []],
    ["menuBridgeClassName", c.dropdownMenuDefinition, "bridge", []],
    ["contextMenuClassName", c.contextMenuDefinition, "root", []],
    ["selectClassName", c.selectDefinition, "root", []],
    ["optionLayerClassName", c.selectDefinition, "layer", []],
    ["optionListClassName", c.selectDefinition, "list", []],
    ["optionGroupBoxClassName", c.selectDefinition, "group box", []],
    ["optionGroupClassName", c.selectDefinition, "group", []],
    ["optionClassName", c.selectDefinition, "option", []],
    ["optionEmptyClassName", c.selectDefinition, "empty", []],
    ["autoCompleteClassName", c.autoCompleteDefinition, "root", []],
    ["commandClassName", c.commandDefinition, "root", []],
    ["commandSearchClassName", c.commandDefinition, "search", []],
    ["commandInputClassName", c.commandDefinition, "input", []],
    ["commandListClassName", c.commandDefinition, "list", []],
    [
        "commandHintClassName",
        c.commandDefinition,
        "hint",
        {
            edge: keysOf<InputOfType<typeof c.commandHintClassName>>({
                top: true,
                bottom: true,
            }),
        },
    ],
    ["commandGroupClassName", c.commandDefinition, "group", []],
    ["commandGroupLabelClassName", c.commandDefinition, "group-label", []],
    ["commandItemClassName", c.commandDefinition, "item", []],
    ["commandSeparatorClassName", c.commandDefinition, "separator", []],
    ["sheetClassName", c.sheetDefinition, "content", ["side", "size"]],
    ["drawerClassName", c.drawerDefinition, "content", ["side"]],
    ["sidebarClassName", c.sidebarDefinition, "root", ["side", "variant"]],
    [
        "sidebarPanelClassName",
        c.sidebarDefinition,
        "panel",
        ["side", "variant"],
    ],
    [
        "fileTreeStatusClassName",
        c.fileTreeDefinition,
        "status",
        {
            status: keysOf<InputOfType<typeof c.fileTreeStatusClassName>>({
                added: true,
                modified: true,
                deleted: true,
                renamed: true,
            }),
        },
    ],
    [
        "drawerPartClassName",
        c.drawerDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.drawerPartClassName>>({
                panel: true,
                panelStart: true,
                panelEnd: true,
                panelLeft: true,
                panelRight: true,
                header: true,
                body: true,
                footer: true,
                handleAcross: true,
                handleUpright: true,
            }),
        },
    ],
    [
        "navigationMenuPartClassName",
        c.navigationMenuDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.navigationMenuPartClassName>>({
                trigger: true,
                link: true,
                panelLink: true,
                content: true,
                backdrop: true,
                columns: true,
                group: true,
                groupTitle: true,
                icon: true,
                title: true,
                description: true,
                card: true,
                cardMedia: true,
                footer: true,
                previews: true,
                preview: true,
            }),
        },
    ],
    [
        "navigationMenuWidthClassName",
        c.navigationMenuDefinition,
        "content",
        { width: c.navigationMenuWidths },
    ],
    [
        "navigationMenuGroupClassName",
        c.navigationMenuDefinition,
        "group",
        {
            columns: keysOf<InputOfType<typeof c.navigationMenuGroupClassName>>(
                { "1": true, "2": true, "3": true },
            ),
        },
    ],
    [
        "tracePartClassName",
        c.traceDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.tracePartClassName>>({
                item: true,
                trigger: true,
                press: true,
                arrow: true,
                away: true,
                description: true,
                content: true,
            }),
        },
    ],
    [
        "messagePartClassName",
        c.messageDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.messagePartClassName>>({
                avatar: true,
                body: true,
                name: true,
                nameAtEnd: true,
                footer: true,
                footerAtEnd: true,
                action: true,
            }),
        },
    ],
    [
        "attachmentPartClassName",
        c.attachmentDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.attachmentPartClassName>>({
                title: true,
                workingTitle: true,
                description: true,
                failed: true,
                waitingMedia: true,
                failedMedia: true,
                actions: true,
            }),
        },
    ],
    [
        "agentPartClassName",
        c.agentDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.agentPartClassName>>({
                prose: true,
                block: true,
                label: true,
                code: true,
                codeDanger: true,
                data: true,
                danger: true,
                card: true,
                cardWords: true,
                cardTitle: true,
                cardButtons: true,
                badges: true,
                terminal: true,
                output: true,
                command: true,
                frame: true,
                frameLink: true,
            }),
        },
    ],
    [
        "chatPartClassName",
        c.chatDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.chatPartClassName>>({
                header: true,
                region: true,
                messages: true,
                turn: true,
                empty: true,
                footer: true,
                regionAlone: true,
            }),
        },
    ],
    [
        "codeBlockPartClassName",
        c.codeBlockDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.codeBlockPartClassName>>({
                pre: true,
                preWrapped: true,
                code: true,
                codeWrapped: true,
                codeWithNumbers: true,
                marked: true,
                withControls: true,
                withCopy: true,
                controls: true,
                corner: true,
                control: true,
                toolbar: true,
            }),
        },
    ],
    [
        "checkpointPartClassName",
        c.checkpointDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.checkpointPartClassName>>({
                label: true,
                description: true,
                restore: true,
                actions: true,
            }),
        },
    ],
    [
        "progressPartClassName",
        c.progressDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.progressPartClassName>>({
                trigger: true,
                card: true,
                head: true,
                rows: true,
                row: true,
                name: true,
                value: true,
            }),
        },
    ],
    [
        "fileTreePartClassName",
        c.fileTreeDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.fileTreePartClassName>>({
                row: true,
                line: true,
                name: true,
                deletedName: true,
                icon: true,
                details: true,
                additions: true,
                deletions: true,
            }),
        },
    ],
    [
        "inlineCitationPartClassName",
        c.inlineCitationDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.inlineCitationPartClassName>>({
                text: true,
                anchor: true,
                pill: true,
                host: true,
                card: true,
                site: true,
                title: true,
                description: true,
                quote: true,
                pager: true,
                arrow: true,
                count: true,
                globe: true,
            }),
        },
    ],
    [
        "promptInputPartClassName",
        c.promptInputDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.promptInputPartClassName>>({
                group: true,
                files: true,
                file: true,
                preview: true,
                text: true,
                actions: true,
                send: true,
                stop: true,
                icon: true,
                picture: true,
                details: true,
                card: true,
                pictureBox: true,
                remove: true,
                attach: true,
            }),
        },
    ],
    [
        "questionnairePartClassName",
        c.questionnaireDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.questionnairePartClassName>>({
                item: true,
                title: true,
                description: true,
                options: true,
                option: true,
                number: true,
                words: true,
                hint: true,
                error: true,
                progress: true,
                dots: true,
                dot: true,
                navigation: true,
                next: true,
                border: true,
            }),
        },
    ],
    [
        "sidebarPartClassName",
        c.sidebarDefinition,
        "part",
        {
            part: keysOf<InputOfType<typeof c.sidebarPartClassName>>({
                provider: true,
                clip: true,
                sheet: true,
                sheetPanel: true,
                close: true,
                header: true,
                content: true,
                footer: true,
                group: true,
                groupLabel: true,
                groupAction: true,
                menu: true,
                menuItem: true,
                menuButton: true,
                menuAction: true,
                menuBadge: true,
                menuSub: true,
                menuSubItem: true,
                menuSubButton: true,
                menuSkeleton: true,
                skeletonIcon: true,
                skeletonText: true,
                rail: true,
                icon: true,
                inset: true,
                providerEven: true,
                providerOdd: true,
                triggerEven: true,
                triggerOdd: true,
                insetEven: true,
                insetOdd: true,
                title: true,
                letter: true,
                page: true,
            }),
        },
    ],
    ["toastClassName", c.toastDefinition, "root", []],
    ["toastIconClassName", c.toastDefinition, "icon", ["status"]],
    [
        "toasterClassName",
        c.toastDefinition,
        "toaster",
        {
            position: keysOf<InputOfType<typeof c.toasterClassName>>({
                "top-start": true,
                "top-center": true,
                "top-end": true,
                center: true,
                "bottom-start": true,
                "bottom-center": true,
                "bottom-end": true,
            }),
        },
    ],
    [
        "toasterItemClassName",
        c.toastDefinition,
        "toaster item",
        {
            position: keysOf<InputOfType<typeof c.toasterItemClassName>>({
                "top-start": true,
                center: true,
                "bottom-end": true,
                "top-center": true,
                "top-end": true,
                "bottom-start": true,
                "bottom-center": true,
            }),
        },
    ],
    ["actionDialClassName", c.actionDialDefinition, "list", ["direction"]],
    [
        "actionDialTriggerClassName",
        c.actionDialDefinition,
        "root",
        ["position"],
    ],
    [
        "actionDialItemClassName",
        c.actionDialDefinition,
        "item",
        { variant: enumValues(c.buttonDefinition, "variant") },
    ],
    ["backgroundCircleClassName", c.backgroundDefinition, "circle", []],
    ["backgroundShapesClassName", c.backgroundDefinition, "shapes", []],
    ["loadingButtonTickClassName", c.buttonModuleDefinition, "tick", []],
    ["tourClassName", c.tourDefinition, "root", []],
    ["tourSpotlightClassName", c.tourDefinition, "spotlight", []],
    ["calendarClassName", c.calendarDefinition, "root", []],
    ["calendarHeaderClassName", c.calendarDefinition, "header", []],
    ["calendarWeekdayClassName", c.calendarDefinition, "weekday", []],
    [
        "calendarCellClassName",
        c.calendarDefinition,
        "cell",
        {
            place: keysOf<InputOfType<typeof c.calendarCellClassName>>({
                none: true,
                only: true,
                start: true,
                middle: true,
                end: true,
            }),
        },
    ],
    [
        "calendarDayClassName",
        c.calendarDefinition,
        "day",
        {
            place: keysOf<InputOfType<typeof c.calendarDayClassName>>({
                none: true,
                only: true,
                start: true,
                middle: true,
                end: true,
            }),
        },
    ],
    ["timePickerClassName", c.timePickerDefinition, "root", []],
    ["timeColumnClassName", c.timePickerDefinition, "column", []],
    ["timeOptionClassName", c.timePickerDefinition, "option", []],
    ["dateTimePickerClassName", c.dateTimePickerDefinition, "root", []],
    ["colorPickerClassName", c.colorPickerDefinition, "root", []],
    ["colorAreaClassName", c.colorPickerDefinition, "mark", []],
    ["colorThumbClassName", c.colorPickerDefinition, "mark", []],
    ["colorSliderClassName", c.colorPickerDefinition, "mark", []],
    ["colorSwatchClassName", c.colorPickerDefinition, "mark", []],
    ["gradientThumbClassName", c.colorPickerDefinition, "mark", []],
    ["dualListboxClassName", c.dualListboxDefinition, "root", ["orientation"]],
    ["dualListboxListClassName", c.dualListboxDefinition, "list", []],
    ["dataTableClassName", c.dataTableDefinition, "root", []],
    ["dataTableSortClassName", c.dataTableDefinition, "sort", []],
    ["dataTableMovableClassName", c.dataTableDefinition, "movable", []],
    ["dataTableLiftClassName", c.dataTableDefinition, "lift", []],
    ["dataTableSlotClassName", c.dataTableDefinition, "slot", []],
    ["dataTableGripClassName", c.dataTableDefinition, "grip", []],
    [
        "dataTablePinnedClassName",
        c.dataTableDefinition,
        "pinned",
        {
            side: keysOf<InputOfType<typeof c.dataTablePinnedClassName>>({
                start: true,
                end: true,
            }),
        },
    ],
    ["fileInputClassName", c.fileInputDefinition, "root", ["state"]],
    ["fileInputFieldClassName", c.fileInputDefinition, "input", []],
    ["fileListClassName", c.fileInputDefinition, "list", []],
    [
        "imageInputClassName",
        c.fileInputDefinition,
        "image",
        {
            shape: ["square", "circle"],
            state: enumValues(c.fileInputDefinition, "state"),
        },
    ],
    ["formClassName", c.formDefinition, "root", []],
    ["fieldClassName", c.fieldDefinition, "root", []],
    [
        "fieldMessageClassName",
        c.fieldDefinition,
        "message",
        {
            kind: keysOf<InputOfType<typeof c.fieldMessageClassName>>({
                hint: true,
                error: true,
            }),
        },
    ],
    ["carouselClassName", c.carouselDefinition, "root", []],
    ["carouselTrackClassName", c.carouselDefinition, "track", ["orientation"]],
    ["carouselSlideClassName", c.carouselDefinition, "slide", []],
    [
        "carouselArrowClassName",
        c.carouselDefinition,
        "arrow",
        {
            place: keysOf<InputOfType<typeof c.carouselArrowClassName>>({
                start: true,
                end: true,
                top: true,
                bottom: true,
                corner: true,
            }),
        },
    ],
    ["carouselDotClassName", c.carouselDefinition, "dot", []],
    ["carouselThumbnailClassName", c.carouselDefinition, "thumbnail", []],
    ["galleryClassName", c.galleryDefinition, "root", ["layout"]],
    ["galleryPictureClassName", c.galleryDefinition, "picture", []],
    ["lightboxClassName", c.galleryDefinition, "lightbox", []],
    ["lightboxThumbnailClassName", c.galleryDefinition, "image", []],
    ["chartClassName", c.chartDefinition, "root", []],
    ["chartPlotClassName", c.chartDefinition, "plot", []],
    ["chartTooltipClassName", c.chartDefinition, "tooltip", []],
    ["chartLegendClassName", c.chartDefinition, "legend", []],
    [
        "chartHoverClassName",
        c.chartDefinition,
        "mark",
        {
            hover: keysOf<InputOfType<typeof c.chartHoverClassName>>({
                dim: true,
                marker: true,
                gone: true,
            }),
        },
    ],
];

// Each names every value of its type, so a new value fails the type check.
const cardParts: Record<c.CardPartType, true> = {
    title: true,
    description: true,
    content: true,
    footer: true,
    glass: true,
};
const tableParts: Record<c.TablePartType, true> = {
    caption: true,
    header: true,
    body: true,
    footer: true,
    row: true,
    head: true,
    cell: true,
};
const tableAligns: Record<c.TableAlignType, true> = {
    start: true,
    center: true,
    end: true,
    justify: true,
};
const timeParts: Record<Parameters<typeof c.timePartClassName>[0], true> = {
    field: true,
    segments: true,
    empty: true,
    placeholder: true,
    segment: true,
    half: true,
    column: true,
    stepper: true,
    step: true,
    digits: true,
    halfDigits: true,
    colon: true,
};
const scrollEdges: Record<c.ScrollAreaEdgeType, true> = {
    top: true,
    right: true,
    bottom: true,
    left: true,
};

/** The texts that a class helper takes, such as the names of its Parts. */
type InputOfType<Helper extends (...input: never[]) => unknown> = Extract<
    Parameters<Helper>[0],
    string
>;

/**
 * The keys of a record, with their type. Every key of the type has to be there, so
 * a new Part or value that is not listed fails the type check.
 */
function keysOf<Key extends string>(record: Record<Key, true>): Key[] {
    return Object.keys(record) as Key[];
}

/** Every choice of one value for each of these enum Props. */
function choicesOf<Prop extends string>(
    definition: ComponentDefinitionType,
    ...props: readonly Prop[]
): readonly Record<Prop, string>[] {
    return combinationsOf(
        Object.fromEntries(
            props.map((prop) => [prop, enumValues(definition, prop)]),
        ),
    ) as readonly Record<Prop, string>[];
}

/** Every way to take one value of each list. */
function combinationsOf(
    lists: Readonly<Record<string, readonly string[]>>,
): readonly Record<string, string>[] {
    return Object.entries(lists).reduce<readonly Record<string, string>[]>(
        (choices, [name, values]) =>
            choices.flatMap((choice) =>
                values.map((value) => ({ ...choice, [name]: value })),
            ),
        [{}],
    );
}

/** The class lists written by the exported helpers. */
function helperEntries(): readonly ClassEntryType[] {
    const entries: ClassEntryType[] = [];
    /** Adds one class list to the entries. */
    const add = (
        source: string,
        component: string,
        part: string,
        classes: string,
    ): void => {
        entries.push({
            source,
            component,
            part,
            classes: classes.split(/\s+/u).filter(Boolean),
        });
    };

    for (const [helper, definition, prop, part = "root"] of helpersOfOneProp) {
        const write = c[helper] as unknown as (value: string) => string;
        for (const value of enumValues(definition, prop)) {
            add(helper, definition.name, part, write(value));
        }
    }

    for (const [helper, component, part = "root"] of helpersOfNoProp) {
        add(helper, component, part, (c[helper] as unknown as () => string)());
    }

    for (const [helper, component, names, part] of helpersOfParts) {
        const write = c[helper] as unknown as (name: string) => string;
        for (const name of names) {
            add(helper, component, part ?? name, write(name));
        }
    }

    for (const [helper, definition, part, choices] of helpersOfChoices) {
        const values = Array.isArray(choices)
            ? Object.fromEntries(
                  (choices as readonly string[]).map((prop) => [
                      prop,
                      enumValues(definition, prop),
                  ]),
              )
            : (choices as Readonly<Record<string, readonly string[]>>);
        for (const choice of combinationsOf(values)) {
            const given = Object.values(choice);
            const write = c[helper] as unknown as (input: unknown) => string;
            add(
                helper,
                definition.name,
                part,
                write(given.length > 1 ? choice : given[0]),
            );
        }
    }

    // A name for each color of the theme that a fallback can have.
    for (const name of "abdfghjks") {
        const classes = c.avatarFallbackClassName({ name });
        add("avatarFallbackClassName", "Avatar", "fallback", classes);
    }

    for (const list of [
        c.backgroundColors,
        c.backgroundItemPositions,
        c.backgroundShapeColors,
        c.backgroundEffectColors,
        c.backgroundShapePositions,
        ...c.backgroundItemColors,
    ]) {
        for (const step of list.keys()) {
            const classes = c.backgroundStepClassName(list, step) as string;
            add("backgroundStepClassName", "Background", "circle", classes);
        }
    }

    for (const corner of c.backgroundCorners) {
        const classes = c.backgroundGradientClassName(corner);
        add("backgroundGradientClassName", "Background", "gradient", classes);
    }

    for (const shape of c.backgroundShapes) {
        const classes = c.backgroundShapeClassName(shape);
        add("backgroundShapeClassName", "Background", "shape", classes);
    }

    for (const gap of enumValues(c.overflowListDefinition, "gap")) {
        const classes = c.overflowListClassName({
            gap: gap as c.OverflowListGapType,
        });
        add("overflowListClassName", "OverflowList", "root", classes);
    }

    for (const layout of ["bar", "line", "block", "row"] as const) {
        for (const color of eventColors) {
            const classes = c.eventCalendarEventClassName({
                layout,
                color,
            });
            add(
                "eventCalendarEventClassName",
                "EventCalendar",
                "event",
                classes,
            );
        }
    }

    for (const part of ["box", "icon", "done", "loader", "moving"] as const) {
        for (const isShown of [true, false]) {
            const classes = c.loadingButtonIconClassName(part, isShown);
            // Each fades as it gives way to another.
            add("loadingButtonIconClassName", "ButtonModule", "mark", classes);
        }
    }

    for (const isOn of [true, false]) {
        for (const choice of combinationsOf({
            orientation: enumValues(c.descriptionListDefinition, "orientation"),
            columns: ["1", "2", "3", "4"],
            size: enumValues(c.descriptionListDefinition, "size"),
        })) {
            const classes = c.descriptionListClassName({
                ...choice,
                divided: isOn,
            } as unknown as Parameters<typeof c.descriptionListClassName>[0]);
            add("descriptionListClassName", "DescriptionList", "root", classes);
        }
        for (const choice of choicesOf(
            c.marqueeDefinition,
            "orientation",
            "gap",
        )) {
            const classes = c.marqueeClassName({
                ...choice,
                fade: isOn,
            } as Parameters<typeof c.marqueeClassName>[0]);
            add("marqueeClassName", "Marquee", "root", classes);
        }
        for (const choice of choicesOf(
            c.toolbarDefinition,
            "orientation",
            "variant",
            "size",
        )) {
            const classes = c.toolbarClassName({
                ...choice,
                wrap: isOn,
            } as Parameters<typeof c.toolbarClassName>[0]);
            add("toolbarClassName", "Toolbar", "root", classes);
        }
        const panel = c.resizablePanelClassName(isOn);
        add("resizablePanelClassName", "Resizable", "panel", panel);
    }

    for (const orientation of ["horizontal", "vertical"] as const) {
        const classes = c.compareSliderHandleClassName(orientation);
        for (const part of ["line", "knob"] as const) {
            add(
                "compareSliderHandleClassName",
                "CompareSlider",
                part,
                classes[part],
            );
        }
    }

    for (const handle of [
        "n",
        "e",
        "s",
        "w",
        "ne",
        "se",
        "sw",
        "nw",
    ] as const) {
        const classes = c.imageCropperHandleClassName(handle);
        for (const part of ["target", "mark"] as const) {
            add(
                "imageCropperHandleClassName",
                "ImageCropper",
                part,
                classes[part],
            );
        }
    }

    for (const loaded of [true, false]) {
        const classes = c.avatarImageClassName(loaded);
        add("avatarImageClassName", "Avatar", "image", classes);
    }

    // A Link drawn as a Button has the classes of the Button, which are above.
    for (const button of enumValues(c.linkDefinition, "button")) {
        for (const choice of choicesOf(
            c.linkDefinition,
            "variant",
            "mark",
            "markSide",
        )) {
            const classes = c.linkClassName({
                ...choice,
                button,
                size: "md",
            } as Parameters<typeof c.linkClassName>[0]);
            add("linkClassName", "Link", "root", classes);
        }
    }

    for (const choice of choicesOf(c.gridDefinition, "columns", "gap")) {
        const classes = c.gridClassName(
            choice as Parameters<typeof c.gridClassName>[0],
        );
        add("gridClassName", "Grid", "root", classes);
    }

    for (const choice of choicesOf(
        c.stackDefinition,
        "direction",
        "gap",
        "align",
        "justify",
    )) {
        const classes = c.stackClassName(
            choice as Parameters<typeof c.stackClassName>[0],
        );
        add("stackClassName", "Stack", "root", classes);
    }

    for (const part of keysOf(cardParts)) {
        add("cardPartClassName", "Card", part, c.cardPartClassName(part));
    }

    for (const density of enumValues(c.tableDefinition, "density")) {
        for (const part of keysOf(tableParts)) {
            for (const align of keysOf(tableAligns)) {
                const classes = c.tablePartClassName(
                    part,
                    density as c.TableDensityType,
                    align,
                );
                add("tablePartClassName", "Table", part, classes);
            }
        }
    }

    for (const { orientation, variant } of choicesOf(
        c.radioGroupDefinition,
        "orientation",
        "variant",
    )) {
        const classes = c.radioGroupClassName(
            orientation as c.RadioGroupOrientationType,
            variant as c.RadioGroupVariantType,
        );
        add("radioGroupClassName", "RadioGroup", "root", classes);
    }
    for (const { size, state } of choicesOf(
        c.radioDefinition,
        "size",
        "state",
    )) {
        const classes = c.radioCardClassName(
            size as c.RadioSizeType,
            state as c.RadioStateType,
        );
        add("radioCardClassName", "RadioGroup", "card", classes);
    }

    for (const part of keysOf(timeParts)) {
        add(
            "timePartClassName",
            "TimePicker",
            // An empty field has no text of its own until focus is in it.
            part === "empty" ? "input" : part,
            c.timePartClassName(part),
        );
    }
    for (const part of ["frame", "region", "left", "right"] as const) {
        add("tableHintClassName", "Table", part, c.tableHintClassName(part));
    }

    for (const below of ["mobile", "tablet", "laptop"] as const) {
        for (const part of ["table", ...keysOf(tableParts)] as const) {
            add(
                "tableListClassName",
                "Table",
                part === "table" ? "root" : part,
                c.tableListClassName(part, below),
            );
        }
    }

    for (const fit of enumValues(c.imageDefinition, "fit")) {
        const classes = c.imageClassName(fit as c.ImageFitType);
        add("imageClassName", "Image", "root", classes);
        for (const part of ["frame", "small", "full"] as const) {
            for (const loaded of [true, false]) {
                const input = { part, fit: fit as c.ImageFitType, loaded };
                const name = part === "frame" ? "frame" : "image";
                add(
                    "imagePartClassName",
                    "Image",
                    name,
                    c.imagePartClassName(input),
                );
            }
        }
    }

    for (const variant of enumValues(c.progressDefinition, "variant")) {
        // The fill takes the color of the root and is drawn on the track.
        const classes = `text-${variant} ${c.progressTrackClassName()}`;
        add("progressTrackClassName", "Progress", "track", classes);
    }

    for (const orientation of enumValues(c.sliderDefinition, "orientation")) {
        for (const range of [false, true]) {
            const classes = c.sliderInputClassName(
                orientation as c.SliderOrientationType,
                range,
            );
            add("sliderInputClassName", "Slider", "input", classes);
        }
    }

    for (const layout of ["row", "compact", "picture"] as const) {
        add(
            "attachmentMediaClassName",
            "Attachment",
            "media",
            c.attachmentMediaClassName(layout),
        );
        add(
            "attachmentContentClassName",
            "Attachment",
            "content",
            c.attachmentContentClassName(layout),
        );
    }
    for (const isExpanded of [false, true]) {
        add(
            "codeBlockClassName",
            "CodeBlock",
            "root",
            c.codeBlockClassName(isExpanded),
        );
    }
    for (const isShown of [false, true]) {
        // Over those of the Button it is.
        const button = c.buttonClassName({
            variant: "outline",
            size: "icon-sm",
        });
        const classes = `${button} ${c.autoScrollerButtonClassName(isShown)}`;
        // It holds an icon and no text.
        add("autoScrollerButtonClassName", "AutoScroller", "mark", classes);
    }

    for (const open of [false, true]) {
        add(
            "actionDialPlusClassName",
            "ActionDial",
            "plus",
            c.actionDialPlusClassName(open),
        );
    }
    for (const on of [false, true]) {
        // The words are drawn on the track, which has the fill.
        const fill = on ? "bg-primary" : "bg-muted-dark";
        const classes = `${fill} ${c.switchTextClassName(on)}`;
        add("switchTextClassName", "Switch", "text", classes);
    }

    for (const fadeColor of enumValues(c.scrollHintDefinition, "fadeColor")) {
        for (const fadeSize of enumValues(c.scrollHintDefinition, "fadeSize")) {
            const classes = c.scrollHintClassName({
                fadeColor: fadeColor as c.ScrollHintFadeColorType,
                fadeSize: fadeSize as c.ScrollHintFadeSizeType,
            });
            add("scrollHintClassName", "ScrollHint", "root", classes);
        }
    }

    for (const orientation of enumValues(
        c.scrollAreaDefinition,
        "orientation",
    )) {
        for (const smooth of [false, true]) {
            const classes = c.scrollAreaClassName({
                orientation: orientation as c.ScrollAreaOrientationType,
                smooth,
                scrollbarGap: smooth ? "md" : undefined,
            });
            add("scrollAreaClassName", "ScrollArea", "root", classes);
        }
    }

    for (const edge of keysOf(scrollEdges)) {
        const classes = c.scrollAreaHintClassName(edge);
        add("scrollAreaHintClassName", "ScrollArea", "hint", classes);
    }

    return entries;
}

/** Every class list of every Component. */
export const classEntries: readonly ClassEntryType[] = [
    ...definitionEntries(),
    ...helperEntries(),
];

/** The exported names that write class lists, which the table must cover. */
export function classHelperNames(): readonly string[] {
    return Object.keys(c).filter((name) => name.endsWith("ClassName"));
}

/** Whether a class is a color Token with an opacity, such as `bg-primary/10`. */
export function isSeeThrough(
    utility: string,
    kind: "text" | "bg" | "from" | "via" | "to",
): boolean {
    const [color = "", opacity] = utility.split("/");

    return (
        opacity !== undefined &&
        color.startsWith(`${kind}-`) &&
        colorNames.includes(color.slice(kind.length + 1))
    );
}

/** One parsed class: its variant prefixes and its utility. */
export type ParsedClassType = {
    /** The Variant prefixes, outermost first; empty without one. */
    readonly prefixes: readonly string[];
    /** The class without its prefixes and the `!` of an important one. */
    readonly utility: string;
};

/** Splits `hover:data-[a:b]:text-x` at the colons outside brackets. */
export function parseClass(name: string): ParsedClassType {
    const parts: string[] = [];
    let depth = 0;
    let start = 0;

    for (let index = 0; index < name.length; index += 1) {
        const character = name[index];
        if (character === "[") depth += 1;
        else if (character === "]") depth -= 1;
        else if (character === ":" && depth === 0) {
            parts.push(name.slice(start, index));
            start = index + 1;
        }
    }

    const utility = name.slice(start).replace(/^!|!$/g, "");

    return { prefixes: parts, utility };
}
