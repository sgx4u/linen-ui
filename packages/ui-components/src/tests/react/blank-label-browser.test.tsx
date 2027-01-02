/** The name of a button whose `label` has no words, as an agent can write it. */

import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import {
    CalendarNext,
    CalendarPrevious,
} from "../../elements/calendar/react/calendar-month-parts.js";
import { Calendar } from "../../elements/calendar/react/calendar.js";
import {
    DataTableColumns,
    DataTableFilters,
} from "../../elements/data-table/react/data-table-controls.js";
import { useDataTable } from "../../elements/data-table/react/use-data-table.js";
import {
    DatePickerClear,
    DatePickerClose,
    DatePickerContent,
    DatePickerTrigger,
} from "../../elements/date-time-picker/react/date-time-picker-parts.js";
import { DatePicker } from "../../elements/date-time-picker/react/date-picker.js";
import {
    Sortable,
    SortableHandle,
    SortableItem,
} from "../../elements/sortable/react/sortable.js";
import {
    Tour,
    TourContent,
    TourNext,
    TourPrevious,
    TourSkip,
} from "../../elements/tour/react/tour.js";
import {
    Questionnaire,
    QuestionnaireItem,
    QuestionnaireNext,
    QuestionnairePrevious,
    QuestionnaireSkip,
    QuestionnaireTitle,
} from "../../modules/questionnaire/react/questionnaire.js";
import { mount } from "../mount.js";

/** The two buttons of a DataTable that open a layer. */
function TableButtons(): ReactElement {
    const table = useDataTable<string>({
        rows: [],
        columns: [],
        idOf: (row) => row,
    });

    return (
        <>
            <DataTableFilters table={table} label="" />
            <DataTableColumns table={table} label="" />
        </>
    );
}

/** Questions, with the buttons that go through them. */
function Questions({
    names,
}: {
    readonly names: readonly string[];
}): ReactElement {
    return (
        <Questionnaire>
            {names.map((name) => (
                <QuestionnaireItem key={name} name={name}>
                    <QuestionnaireTitle>{name}</QuestionnaireTitle>
                </QuestionnaireItem>
            ))}
            <QuestionnairePrevious label="" />
            <QuestionnaireSkip label="" />
            <QuestionnaireNext label="" submitLabel="" />
        </Questionnaire>
    );
}

const steps = [
    { target: "#a", title: "One" },
    { target: "#b", title: "Two" },
    { target: "#c", title: "Three" },
];

test.each([
    [
        "Calendar",
        ["Previous month", "Next month"],
        <Calendar key="calendar" label="Day">
            <CalendarPrevious label="" />
            <CalendarNext label=" " />
        </Calendar>,
    ],
    [
        "Sortable",
        ["Move"],
        <Sortable key="sortable" label="Tasks" defaultValues={["a"]}>
            <SortableItem value="a">
                <SortableHandle label="" />
            </SortableItem>
        </Sortable>,
    ],
    [
        "Tour",
        ["Skip", "Back", "Next"],
        <Tour key="tour" steps={steps} defaultOpen defaultStep={1}>
            <TourContent aria-label="Help">
                <TourSkip label="" />
                <TourPrevious label="" />
                <TourNext label="" />
            </TourContent>
        </Tour>,
    ],
    [
        "Tour at its last stop",
        ["Done"],
        <Tour key="last" steps={steps.slice(2)} defaultOpen>
            <TourContent aria-label="Help">
                <TourNext label="" />
            </TourContent>
        </Tour>,
    ],
    ["DataTable", ["Filters", "Columns"], <TableButtons key="table" />],
    [
        "Questionnaire",
        ["Previous", "Skip", "Next"],
        <Questions key="questions" names={["One", "Two"]} />,
    ],
    [
        "Questionnaire at its last question",
        ["Previous", "Skip", "Submit"],
        <Questions key="last-question" names={["One"]} />,
    ],
])(
    "a button of the %s keeps its own name without words in its label",
    (_, names, node) => {
        const { host } = mount(node);

        expect(
            [...host.querySelectorAll("button")].map(
                (button) => button.ariaLabel ?? button.textContent,
            ),
        ).toEqual(names);
    },
);

test("the buttons in the layer of a DatePicker keep their own names without words in their labels", async () => {
    const { host } = mount(
        <DatePicker label="Day" defaultValue="2027-01-05">
            <DatePickerTrigger />
            <DatePickerContent>
                <DatePickerClose label="" />
                <DatePickerClear label="" />
            </DatePickerContent>
        </DatePicker>,
    );
    await userEvent.click(host.querySelector("button")!);

    expect(
        ["close", "clear"].map(
            (part) =>
                document.querySelector(`[data-slot=date-picker-${part}]`)
                    ?.textContent,
        ),
    ).toEqual(["Done", "Clear"]);
});
