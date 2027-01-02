/** Some elements that are easily mixed up, and when to use each. */
export type ChoiceGroupType = {
    id: string;
    title: string;
    /** The one thing that decides. */
    rule: string;
    choices: Array<{
        /** The end of the address of the page of the element. */
        slug: string;
        when: string;
    }>;
};

export const CHOICE_GROUPS: Array<ChoiceGroupType> = [
    {
        id: "over-the-page",
        title: "A window over the page",
        rule: "Ask how much room the task needs, and whether people still need the page behind it.",
        choices: [
            {
                slug: "dialog",
                when: "One short task or one question that has to be answered first, such as deleting something.",
            },
            {
                slug: "sheet",
                when: "More content at the side, such as filters, details or a longer form.",
            },
            {
                slug: "drawer",
                when: "A panel that people drag, mostly on a phone.",
            },
            {
                slug: "floating-window",
                when: "Something to keep open while people work on the page, such as notes or a chat.",
            },
        ],
    },
    {
        id: "beside-a-control",
        title: "A small layer beside a button",
        rule: "Ask what is inside: a few words, actions, or content of its own.",
        choices: [
            {
                slug: "tooltip",
                when: "A few words that name or explain a control. Nothing in it can be pressed.",
            },
            {
                slug: "hover-card",
                when: "A preview of what a link leads to. A phone has no hover, so put nothing in it that people need.",
            },
            {
                slug: "popover",
                when: "Content to use, such as a small form or a few settings. A press opens it.",
            },
            {
                slug: "dropdown-menu",
                when: "A list of actions or links behind a button.",
            },
            {
                slug: "context-menu",
                when: "The same actions on a right-click. Offer them in another place too, because few people look for it.",
            },
        ],
    },
    {
        id: "choose-from-a-list",
        title: "Choosing from a list",
        rule: "Count the options. A few can all be on the page, and many need a search.",
        choices: [
            {
                slug: "radio-group",
                when: "Two to five options that people should compare before they choose one.",
            },
            {
                slug: "toggle-group",
                when: "A few short options that change a view at once, such as day, week and month.",
            },
            {
                slug: "select",
                when: "More options than fit on the page, when people know what they look for.",
            },
            {
                slug: "auto-complete",
                when: "A long list in which typing is faster than scrolling, such as cities.",
            },
            {
                slug: "dual-listbox",
                when: "Many options chosen from a long list, when people need to see what they have so far.",
            },
        ],
    },
    {
        id: "on-or-off",
        title: "On or off",
        rule: "Ask when it counts: at once, or after the form is sent.",
        choices: [
            {
                slug: "switch",
                when: "A setting that changes at once.",
            },
            {
                slug: "checkbox",
                when: "A choice in a form that counts when the form is sent, or several choices of a list.",
            },
            {
                slug: "toggle",
                when: "A button that stays pressed, such as bold in a toolbar.",
            },
        ],
    },
    {
        id: "a-message",
        title: "Telling people something",
        rule: "Ask how long it has to stay, and where people look at that moment.",
        choices: [
            {
                slug: "toast",
                when: "The result of an action, such as “Saved”. It goes away, so keep what people need out of it.",
            },
            {
                slug: "alert",
                when: "Something about the page that stays until it is solved or read.",
            },
            {
                slug: "field",
                when: "A mistake in one answer. The error is right under the control.",
            },
            {
                slug: "empty",
                when: "A list or a page with nothing in it yet, with the way to start.",
            },
            {
                slug: "badge",
                when: "A state or a count in one word, beside the thing it is about.",
            },
        ],
    },
    {
        id: "waiting",
        title: "While people wait",
        rule: "Ask what you know already: the shape of the content, how far it is, or neither.",
        choices: [
            {
                slug: "skeleton",
                when: "You know how the content will look. The page does not jump when it is there.",
            },
            {
                slug: "progress",
                when: "You know how far it is, as with an upload.",
            },
            {
                slug: "loader",
                when: "You know neither, or the wait is short, as in a button that sends a form.",
            },
        ],
    },
    {
        id: "show-and-hide",
        title: "Showing one part at a time",
        rule: "Ask whether people read one part, a few parts or all of them in order.",
        choices: [
            {
                slug: "tabs",
                when: "A few views of the same thing, of which people need one at a time.",
            },
            {
                slug: "accordion",
                when: "Many parts with a title each, such as questions and answers.",
            },
            {
                slug: "collapsible",
                when: "One part that most people do not need, such as more settings.",
            },
            {
                slug: "stepper",
                when: "Parts to finish in order, as in a setup.",
            },
        ],
    },
    {
        id: "rows-of-data",
        title: "Rows of data",
        rule: "Ask what people do with the rows: read them, or work with them.",
        choices: [
            {
                slug: "table",
                when: "Rows with the same columns, to read and compare.",
            },
            {
                slug: "data-table",
                when: "Rows that people search, sort, filter or choose.",
            },
            {
                slug: "description-list",
                when: "The details of one thing, such as an order.",
            },
            {
                slug: "list",
                when: "Short lines with no columns.",
            },
        ],
    },
    {
        id: "a-long-list",
        title: "More than fits on the page",
        rule: "Ask whether people go to a place in the list, or scroll through it.",
        choices: [
            {
                slug: "pagination",
                when: "People go back to a page, or share its address.",
            },
            {
                slug: "virtualizer",
                when: "Thousands of items in one list that has to scroll fast.",
            },
            {
                slug: "scroll-area",
                when: "A list in a box of a fixed height.",
            },
            {
                slug: "overflow-list",
                when: "A row in which a count such as “+3” can stand for the rest.",
            },
        ],
    },
    {
        id: "dates-and-times",
        title: "Dates and times",
        rule: "Ask whether the calendar is the page, or one field of a form.",
        choices: [
            {
                slug: "date-time-picker",
                when: "A date, a range of days or a date with a time, in a form.",
            },
            {
                slug: "time-picker",
                when: "A time alone.",
            },
            {
                slug: "calendar",
                when: "A month that is always open, as for a booking.",
            },
            {
                slug: "event-calendar",
                when: "Events that people look at by month, week or day.",
            },
        ],
    },
    {
        id: "typing",
        title: "Typing something",
        rule: "Ask what comes out of it: a line, a long text, a number or a list of things.",
        choices: [
            {
                slug: "input",
                when: "One line, such as a name or an email.",
            },
            {
                slug: "textarea",
                when: "More than one line.",
            },
            {
                slug: "input-group",
                when: "One line with something fixed beside it, such as “https://” or a button.",
            },
            {
                slug: "number-input",
                when: "A number that people also step up and down.",
            },
            {
                slug: "tags-input",
                when: "Several short answers in one field.",
            },
            {
                slug: "prompt-input",
                when: "A message to an AI agent, with files and a send button.",
            },
        ],
    },
    {
        id: "finding-the-way",
        title: "Finding the way",
        rule: "Ask how many places there are, and how often people change between them.",
        choices: [
            {
                slug: "navigation-menu",
                when: "The main links at the top of a website.",
            },
            {
                slug: "sidebar",
                when: "The pages of an app that people move between all day.",
            },
            {
                slug: "breadcrumb",
                when: "Where a page is, when pages are inside pages.",
            },
            {
                slug: "command",
                when: "A shortcut to any page or action by its name.",
            },
            {
                slug: "menubar",
                when: "The many actions of an editor, as in a desktop app.",
            },
        ],
    },
    {
        id: "moving-things",
        title: "Putting things in order",
        rule: "Ask whether the order changes, or the place.",
        choices: [
            {
                slug: "sortable",
                when: "One list whose items people put in order.",
            },
            {
                slug: "kanban",
                when: "Cards that go from one column to another, such as tasks.",
            },
            {
                slug: "resizable",
                when: "Two panels that share a space people divide themselves.",
            },
        ],
    },
];
