import type { ReactElement, ReactNode } from "react";
import { expect, test } from "vitest";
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
import { DatePicker } from "../../elements/date-time-picker/react/date-picker.js";
import {
    DatePickerClear,
    DatePickerClose,
} from "../../elements/date-time-picker/react/date-time-picker-parts.js";
import { Dialog } from "../../elements/dialog/react/dialog.js";
import { DialogClose } from "../../elements/dialog/react/dialog-parts.js";
import {
    DualListbox,
    DualListboxMoveAllToDestination,
} from "../../elements/dual-listbox/react/dual-listbox.js";
import {
    EventCalendar,
    EventCalendarTitle,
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
import { Gallery, GalleryItem } from "../../elements/gallery/react/gallery.js";
import {
    Lightbox,
    LightboxContent,
    LightboxNext,
    LightboxPrevious,
} from "../../elements/gallery/react/lightbox.js";
import {
    ImageCropper,
    ImageCropperReset,
} from "../../elements/image-cropper/react/image-cropper.js";
import {
    Pagination,
    PaginationEllipsis,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "../../elements/pagination/react/pagination.js";
import {
    SignaturePad,
    SignaturePadClear,
    SignaturePadUndo,
} from "../../elements/signature-pad/react/signature-pad.js";
import {
    Sortable,
    SortableHandle,
    SortableItem,
} from "../../elements/sortable/react/sortable.js";
import {
    PromptInput,
    PromptInputAttach,
    PromptInputSend,
} from "../../modules/prompt-input/react/prompt-input.js";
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

/** The two buttons over a DataTable. */
function TableControls({
    children,
}: {
    readonly children: ReactNode;
}): ReactElement {
    const table = useDataTable({
        rows: [{ name: "Ada" }],
        columns: [{ id: "name", header: "Name", text: (row) => row.name }],
        idOf: (row) => row.name,
    });

    return (
        <>
            <DataTableFilters table={table}>{children}</DataTableFilters>
            <DataTableColumns table={table}>{children}</DataTableColumns>
        </>
    );
}

/** Each Part that has words or an icon of its own, with these children. */
const parts: Readonly<Record<string, (children: ReactNode) => ReactElement>> = {
    "calendar-previous, calendar-next": (children) => (
        <Calendar label="Day">
            <CalendarPrevious>{children}</CalendarPrevious>
            <CalendarNext>{children}</CalendarNext>
        </Calendar>
    ),
    "carousel-previous, carousel-next, carousel-play": (children) => (
        <Carousel label="Rooms" count={2} autoPlay={5000}>
            <CarouselPrevious>{children}</CarouselPrevious>
            <CarouselNext>{children}</CarouselNext>
            <CarouselPlay>{children}</CarouselPlay>
        </Carousel>
    ),
    "gradient-picker-add": (children) => (
        <GradientPicker label="Background">
            <GradientPickerAdd>{children}</GradientPickerAdd>
        </GradientPicker>
    ),
    "data-table-filters, data-table-columns": (children) => (
        <TableControls>{children}</TableControls>
    ),
    "date-picker-clear, date-picker-close": (children) => (
        <DatePicker label="Day">
            <DatePickerClear>{children}</DatePickerClear>
            <DatePickerClose>{children}</DatePickerClose>
        </DatePicker>
    ),
    "dialog-close": (children) => (
        <Dialog>
            <DialogClose label="Done">{children}</DialogClose>
        </Dialog>
    ),
    "dual-listbox-move-all-to-destination": (children) => (
        <DualListbox label="Columns" options={["Name"]}>
            <DualListboxMoveAllToDestination>
                {children}
            </DualListboxMoveAllToDestination>
        </DualListbox>
    ),
    "event-calendar-title, event-calendar-today": (children) => (
        <EventCalendar events={[]}>
            <EventCalendarTitle>{children}</EventCalendarTitle>
            <EventCalendarToday>{children}</EventCalendarToday>
        </EventCalendar>
    ),
    "file-input-remove": (children) => (
        <FileInputList files={[file]} onFilesChange={() => undefined}>
            <FileInputItem file={file}>
                <FileInputRemove>{children}</FileInputRemove>
            </FileInputItem>
        </FileInputList>
    ),
    "image-input-remove": (children) => (
        <ImageInput label="Me" defaultValue="data:,a">
            <ImageInputRemove>{children}</ImageInputRemove>
        </ImageInput>
    ),
    "gallery-item": (children) => (
        <Gallery label="Trip" pictures={pictures}>
            <GalleryItem index={0}>{children}</GalleryItem>
        </Gallery>
    ),
    "lightbox-previous, lightbox-next": (children) => (
        <Lightbox pictures={pictures} index={0} onIndexChange={() => undefined}>
            <LightboxContent aria-label="Trip">
                <LightboxPrevious>{children}</LightboxPrevious>
                <LightboxNext>{children}</LightboxNext>
            </LightboxContent>
        </Lightbox>
    ),
    "image-cropper-reset": (children) => (
        <ImageCropper src="" alt="Cover">
            <ImageCropperReset>{children}</ImageCropperReset>
        </ImageCropper>
    ),
    "signature-pad-clear, signature-pad-undo": (children) => (
        <SignaturePad label="Signature">
            <SignaturePadClear>{children}</SignaturePadClear>
            <SignaturePadUndo>{children}</SignaturePadUndo>
        </SignaturePad>
    ),
    "pagination-previous, pagination-link, pagination-ellipsis, pagination-next":
        (children) => (
            <Pagination count={9}>
                <PaginationPrevious>{children}</PaginationPrevious>
                <PaginationLink page={2}>{children}</PaginationLink>
                <PaginationEllipsis>{children}</PaginationEllipsis>
                <PaginationNext>{children}</PaginationNext>
            </Pagination>
        ),
    "sortable-handle": (children) => (
        <Sortable label="Tasks" values={["a"]} onValuesChange={() => undefined}>
            <SortableItem value="a">
                <SortableHandle>{children}</SortableHandle>
            </SortableItem>
        </Sortable>
    ),
    "prompt-input-attach, prompt-input-send": (children) => (
        <PromptInput>
            <PromptInputAttach>{children}</PromptInputAttach>
            <PromptInputSend>{children}</PromptInputSend>
        </PromptInput>
    ),
    "sidebar-trigger": (children) => (
        <SidebarProvider>
            <SidebarTrigger>{children}</SidebarTrigger>
        </SidebarProvider>
    ),
};

/** The markup of these Parts, without the ids, which are new in each tree. */
function drawn(slots: string, node: ReactElement): readonly string[] {
    mount(node);

    return slots.split(", ").map((slot) => {
        const found = document.querySelectorAll(`[data-slot=${slot}]`);

        return (found[found.length - 1] as Element).outerHTML.replace(
            /_r_\w+_/g,
            "id",
        );
    });
}

test.each(Object.entries(parts))(
    "%s keeps its own words when its child is not drawn",
    (slots, draw) => {
        const own = drawn(slots, draw(undefined));

        for (const nothing of [false, null, ""]) {
            expect(drawn(slots, draw(nothing))).toEqual(own);
        }
        for (const html of drawn(slots, draw("Words"))) {
            expect(html).toContain("Words");
        }
    },
);
