import type { ReactElement, ReactNode } from "react";
import { expect, test } from "vitest";
import { Alert, AlertClose } from "../../elements/alert/react/alert.js";
import {
    CalendarNext,
    CalendarPrevious,
} from "../../elements/calendar/react/calendar-month-parts.js";
import { Calendar } from "../../elements/calendar/react/calendar.js";
import {
    Carousel,
    CarouselNext,
    CarouselPlay,
    CarouselPrevious,
} from "../../elements/carousel/react/carousel.js";
import {
    GradientPicker,
    GradientPickerAdd,
} from "../../elements/color-picker/react/gradient-picker.js";
import {
    DataTableColumns,
    DataTableFilters,
} from "../../elements/data-table/react/data-table-controls.js";
import { useDataTable } from "../../elements/data-table/react/use-data-table.js";
import {
    DatePickerClear,
    DatePickerClose,
} from "../../elements/date-time-picker/react/date-time-picker-parts.js";
import { DatePicker } from "../../elements/date-time-picker/react/date-picker.js";
import { Dialog } from "../../elements/dialog/react/dialog.js";
import { DialogClose } from "../../elements/dialog/react/dialog-parts.js";
import {
    DualListbox,
    DualListboxMoveAllToDestination,
} from "../../elements/dual-listbox/react/dual-listbox.js";
import {
    EventCalendar,
    EventCalendarNext,
    EventCalendarPrevious,
    EventCalendarToday,
} from "../../elements/event-calendar/react/event-calendar.js";
import {
    FileInputItem,
    FileInputList,
    FileInputRemove,
} from "../../elements/file-input/react/file-input.js";
import {
    ImageInput,
    ImageInputRemove,
} from "../../elements/file-input/react/image-input.js";
import {
    FloatingWindow,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowMaximize,
    FloatingWindowMinimize,
} from "../../elements/floating-window/react/floating-window.js";
import {
    Lightbox,
    LightboxClose,
    LightboxContent,
    LightboxNext,
    LightboxPrevious,
} from "../../elements/gallery/react/lightbox.js";
import { Icon } from "../../elements/icon/react/icon.js";
import {
    ImageCropper,
    ImageCropperReset,
} from "../../elements/image-cropper/react/image-cropper.js";
import {
    MediaPlayer,
    MediaPlayerControls,
    MediaPlayerPlay,
    MediaPlayerSpeed,
} from "../../elements/media-player/react/media-player.js";
import {
    Pagination,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "../../elements/pagination/react/pagination.js";
import { Popover, PopoverClose } from "../../elements/popover/react/popover.js";
import {
    SignaturePad,
    SignaturePadClear,
    SignaturePadUndo,
} from "../../elements/signature-pad/react/signature-pad.js";
import { Step, StepTrigger } from "../../elements/stepper/react/step.js";
import { Stepper } from "../../elements/stepper/react/stepper.js";
import { Toast, ToastClose } from "../../elements/toast/react/toast.js";
import {
    Tour,
    TourNext,
    TourPrevious,
    TourSkip,
} from "../../elements/tour/react/tour.js";
import {
    ActionBar,
    ActionBarClose,
} from "../../modules/action-bar/react/action-bar.js";
import { LoadingButton } from "../../modules/button-module/react/loading-button.js";
import {
    PromptInput,
    PromptInputAttach,
    PromptInputSend,
} from "../../modules/prompt-input/react/prompt-input.js";
import {
    Questionnaire,
    QuestionnaireItem,
    QuestionnairePrevious,
    QuestionnaireSkip,
} from "../../modules/questionnaire/react/questionnaire.js";
import {
    SidebarProvider,
    SidebarTrigger,
} from "../../modules/sidebar/react/sidebar.js";
import { mount } from "../mount.js";

const pictures = [
    { src: "data:,a", alt: "One" },
    { src: "data:,b", alt: "Two" },
];
const file = new File(["a"], "a.txt");

/** What an app gives a Part: a name, or children of its own. */
type NameType = {
    readonly label?: string;
    readonly "aria-label"?: string;
    readonly children?: ReactNode;
};

/** The names of some buttons, and how they are drawn. */
type ButtonsType = readonly (readonly [
    names: readonly string[],
    draw: (name: NameType) => ReactElement,
])[];

/** Each button that is an icon named by the library, by the names it has. */
const buttons: ButtonsType = [
    [
        ["Previous month", "Next month"],
        (name) => (
            <Calendar label="Day">
                <CalendarPrevious {...name} />
                <CalendarNext {...name} />
            </Calendar>
        ),
    ],
    [
        ["Previous slide", "Next slide", "Pause"],
        (name) => (
            <Carousel label="Rooms" count={2} autoPlay={5000}>
                <CarouselPrevious {...name} />
                <CarouselNext {...name} />
                <CarouselPlay {...name} />
            </Carousel>
        ),
    ],
    [
        ["Choose all"],
        (name) => (
            <DualListbox label="Columns" options={["Name"]}>
                <DualListboxMoveAllToDestination {...name} />
            </DualListbox>
        ),
    ],
    [
        ["Previous", "Next"],
        (name) => (
            <EventCalendar events={[]}>
                <EventCalendarPrevious {...name} />
                <EventCalendarNext {...name} />
            </EventCalendar>
        ),
    ],
    [
        ["Remove a.txt"],
        (name) => (
            <FileInputList files={[file]} onFilesChange={() => undefined}>
                <FileInputItem file={file}>
                    <FileInputRemove {...name} />
                </FileInputItem>
            </FileInputList>
        ),
    ],
    [
        ["Remove Me"],
        (name) => (
            <ImageInput label="Me" defaultValue="data:,a">
                <ImageInputRemove {...name} />
            </ImageInput>
        ),
    ],
    [
        ["Minimize", "Maximize", "Close"],
        (name) => (
            <FloatingWindow defaultOpen>
                <FloatingWindowContent aria-label="Notes">
                    <FloatingWindowMinimize {...name} />
                    <FloatingWindowMaximize {...name} />
                    <FloatingWindowClose {...name} />
                </FloatingWindowContent>
            </FloatingWindow>
        ),
    ],
    [
        ["Previous picture", "Next picture", "Close"],
        (name) => (
            <Lightbox
                pictures={pictures}
                index={0}
                onIndexChange={() => undefined}
            >
                <LightboxContent aria-label="Trip">
                    <LightboxPrevious {...name} />
                    <LightboxNext {...name} />
                    <LightboxClose {...name} />
                </LightboxContent>
            </Lightbox>
        ),
    ],
    [
        ["Play", "Speed: 1×"],
        (name) => (
            <MediaPlayer kind="audio" label="Notes" src="data:,a">
                <MediaPlayerControls>
                    <MediaPlayerPlay {...name} />
                    <MediaPlayerSpeed {...name} />
                </MediaPlayerControls>
            </MediaPlayer>
        ),
    ],
    [
        ["Previous page", "Page 2", "Next page"],
        (name) => (
            <Pagination count={9}>
                <PaginationPrevious {...name} />
                <PaginationLink page={2} {...name} />
                <PaginationNext {...name} />
            </Pagination>
        ),
    ],
    [
        ["Go to step 1"],
        (name) => (
            <Stepper interactive>
                <Step>
                    <StepTrigger {...name} />
                </Step>
            </Stepper>
        ),
    ],
    [
        ["Save"],
        (name) => (
            <LoadingButton icon={<svg />} size="icon" label="Save" {...name} />
        ),
    ],
    [
        ["Attach files", "Send"],
        (name) => (
            <PromptInput>
                <PromptInputAttach {...name} />
                <PromptInputSend {...name} />
            </PromptInput>
        ),
    ],
    [
        ["Toggle sidebar"],
        (name) => (
            <SidebarProvider>
                <SidebarTrigger {...name} />
            </SidebarProvider>
        ),
    ],
    [
        ["Close"],
        (name) => (
            <Alert>
                <AlertClose {...name} />
            </Alert>
        ),
    ],
    [
        ["Close"],
        (name) => (
            <Dialog>
                <DialogClose {...name} />
            </Dialog>
        ),
    ],
    [
        ["Close"],
        (name) => (
            <Popover>
                <PopoverClose {...name} />
            </Popover>
        ),
    ],
    [
        ["Close"],
        (name) => (
            <Toast>
                <ToastClose {...name} />
            </Toast>
        ),
    ],
    [
        ["Clear selection"],
        (name) => (
            <ActionBar label="Files">
                <ActionBarClose {...name} />
            </ActionBar>
        ),
    ],
];

/** The Parts of a table with no rows that open a list. */
function TableButtons(name: NameType): ReactElement {
    const table = useDataTable({
        rows: [],
        columns: [{ id: "city", header: "City" }],
        idOf: () => "",
    });

    return (
        <>
            <DataTableFilters table={table} {...name} />
            <DataTableColumns table={table} {...name} />
        </>
    );
}

/** Each button that shows words of the library, by these words. */
const wordedButtons: ButtonsType = [
    [
        ["Clear", "Undo"],
        (name) => (
            <SignaturePad label="Signature">
                <SignaturePadClear {...name} />
                <SignaturePadUndo {...name} />
            </SignaturePad>
        ),
    ],
    [
        ["Add a color"],
        (name) => (
            <GradientPicker label="Background">
                <GradientPickerAdd {...name} />
            </GradientPicker>
        ),
    ],
    [
        ["Reset"],
        (name) => (
            <ImageCropper src="data:,a" alt="Photo">
                <ImageCropperReset {...name} />
            </ImageCropper>
        ),
    ],
    [
        ["Today"],
        (name) => (
            <EventCalendar events={[]}>
                <EventCalendarToday {...name} />
            </EventCalendar>
        ),
    ],
    [
        ["Done", "Clear"],
        (name) => (
            <DatePicker label="Day">
                <DatePickerClose {...name} />
                <DatePickerClear {...name} />
            </DatePicker>
        ),
    ],
    [
        ["Skip", "Back", "Next"],
        (name) => (
            <Tour
                step={1}
                steps={["One", "Two", "Three"].map((title) => ({
                    target: "#none",
                    title,
                }))}
            >
                <TourSkip {...name} />
                <TourPrevious {...name} />
                <TourNext {...name} />
            </Tour>
        ),
    ],
    [["Filters", "Columns"], (name) => <TableButtons {...name} />],
    [
        ["Previous", "Skip"],
        (name) => (
            <Questionnaire>
                <QuestionnaireItem name="city" />
                <QuestionnairePrevious {...name} />
                <QuestionnaireSkip {...name} />
            </Questionnaire>
        ),
    ],
];

test.each(buttons)(
    "%j stay the names of their buttons with an aria-label of undefined, and a name that is given wins",
    (names, draw) => {
        const { redraw } = mount(
            // An app in JavaScript, or one with looser types, can pass it on.
            draw({ "aria-label": undefined } as unknown as NameType),
        );
        const named = (): (string | null)[] =>
            Array.from(document.querySelectorAll("button"), (button) =>
                button.getAttribute("aria-label"),
            );
        expect(named()).toEqual(names);

        redraw(draw({ "aria-label": "Mine" }));
        expect(named()).toEqual(names.map(() => "Mine"));
    },
);

test.each([
    // The icon of a LoadingButton is a Prop, and it shows no words beside it.
    ...buttons.filter(([[name]]) => name !== "Save"),
    ...wordedButtons,
])(
    "%j stay the names of their buttons around an icon of the app, and words of the app name them in their place",
    (names, draw) => {
        const icon = <svg data-own="" aria-hidden="true" />;
        const { redraw } = mount(draw({ children: icon }));
        /** The name and the words of each button around the children. */
        const named = (): (string | null)[][] =>
            Array.from(
                document.querySelectorAll("button:has([data-own])"),
                (button) => [
                    button.getAttribute("aria-label"),
                    button.textContent,
                ],
            );
        expect(named()).toEqual(names.map((name) => [name, ""]));

        redraw(draw({ "aria-label": "Mine", children: icon }));
        expect(named()).toEqual(names.map(() => ["Mine", ""]));

        redraw(draw({ children: <b data-own="">Mine</b> }));
        expect(named()).toEqual(names.map(() => [null, "Mine"]));

        // An icon with a name of its own names the button it is in.
        redraw(
            draw({
                children: <svg data-own="" role="img" aria-label="Mine" />,
            }),
        );
        expect(named()).toEqual(names.map(() => [null, ""]));

        // So does the `label` of an Icon, and the one of the button itself.
        redraw(
            draw({
                children: <Icon name="arrow-left" label="Mine" data-own="" />,
            }),
        );
        expect(named()).toEqual(names.map(() => [null, ""]));

        redraw(draw({ children: <img alt="Mine" data-own="" /> }));
        expect(named()).toEqual(names.map(() => [null, ""]));

        redraw(draw({ label: "Mine", children: icon }));
        expect(named()).toEqual(
            // A StepTrigger is no Button, and takes no `label`.
            names.map((name) => [name === "Go to step 1" ? name : "Mine", ""]),
        );
    },
);
