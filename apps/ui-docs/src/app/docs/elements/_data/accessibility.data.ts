/** What a page says about the keyboard and assistive technology. */
export type AccessibilityType = {
    /** The keys that work, and what they do. "Mod" is Command on a Mac and Control elsewhere. */
    keys: Array<{ keys: Array<string>; does: string }>;
    /** What a developer has to know or supply. */
    notes: Array<string>;
};

/** The keys and the notes of each element, by the end of its address. */
export const ACCESSIBILITY: Record<string, AccessibilityType | undefined> = {
    accordion: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the section of the focused title.",
            },
            {
                keys: ["ArrowDown", "ArrowUp"],
                does: "Moves to the next or the previous title, and wraps at the ends.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last title.",
            },
        ],
        notes: [
            'Each title is a button inside a heading and announces whether it is expanded; set "headingLevel" to fit your page.',
            "The open and close motion stops when the reader asks for reduced motion.",
        ],
    },
    "action-dial": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Shows or hides the actions, or runs the focused action.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves between the actions while they show, when the dial opens up or down.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves between the actions while they show, when the dial opens left or right.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the action at one end of the row while the actions show.",
            },
            {
                keys: ["Escape"],
                does: 'Hides the actions and returns focus to the button, unless "closeOnEscape" is false. On an action, the first press only closes its tooltip.',
            },
        ],
        notes: [
            'Give the trigger and the list an "aria-label", and each action a "label"; the trigger announces whether it is expanded.',
            "Focus stays on the button when the actions show, and the arrow keys move it into them. The motion stops with reduced motion.",
        ],
    },
    agent: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the focused item that has details, or presses a button that approves or denies a tool call.",
            },
        ],
        notes: [
            "The failed, running, pending or done state of an item that its words do not already tell is also written as hidden words, so a screen reader hears it.",
            "After you approve or deny a tool call, focus moves to its item, because the buttons go away.",
        ],
    },
    alert: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Takes the alert away when the close button has focus.",
            },
        ],
        notes: [
            'A "danger" alert has the role "alert" and every other status has the role "status".',
            'The close button is named "Close" and its icon is hidden from screen readers.',
            "When it closes with the focus inside, the focus goes back to where it was before.",
        ],
    },
    "aspect-ratio": {
        keys: [],
        notes: [
            'It only sets a shape, so give the picture inside its own "alt".',
        ],
    },
    attachment: {
        keys: [],
        notes: [
            "A hidden status tells a screen reader when the file uploads, is processed or fails.",
            'The file icon is hidden from screen readers; give a preview picture an empty "alt" when the title already names the file.',
        ],
    },
    "auto-complete": {
        keys: [
            {
                keys: ["ArrowDown", "ArrowUp"],
                does: "Moves through the options, and wraps at the ends.",
            },
            {
                keys: ["ArrowDown"],
                does: "Shows the options again when they are hidden.",
            },
            {
                keys: ["Enter"],
                does: "Takes the current option without sending the form.",
            },
            {
                keys: ["Escape"],
                does: "Hides the options.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Leaves the field and hides the options.",
            },
            {
                keys: ["A–Z"],
                does: "Types in the field and offers matching options.",
            },
        ],
        notes: [
            'The field has the role "combobox" and announces whether the list is open and which option is current; focus stays in the field.',
            'Name the field with a label or an "aria-label". The list is named "Suggestions" unless you name it.',
        ],
    },
    "auto-scroller": {
        keys: [
            {
                keys: [
                    "ArrowUp",
                    "ArrowDown",
                    "PageUp",
                    "PageDown",
                    "Home",
                    "End",
                ],
                does: "Scrolls the region while it has focus.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Goes to the end when the button has focus, and moves focus to the region.",
            },
        ],
        notes: [
            'The region takes focus and needs a name from "label"; the button is named by "buttonLabel".',
            "With reduced motion, the button jumps to the end without a smooth scroll.",
        ],
    },
    avatar: {
        keys: [],
        notes: [
            'Give the picture an "alt" that names the person, or give the avatar a "label" so it is announced as one image with that name.',
        ],
    },
    backdrop: {
        keys: [],
        notes: [
            "It is hidden from screen readers.",
            "The fade stops when the reader asks for reduced motion.",
        ],
    },
    background: {
        keys: [],
        notes: [
            "It is decoration and hidden from screen readers.",
            "It stays still when the reader asks for reduced motion.",
        ],
    },
    badge: {
        keys: [],
        notes: [
            "A status badge is drawn as a dot, and its words stay readable by screen readers, so always give it words.",
        ],
    },
    breadcrumb: {
        keys: [
            {
                keys: ["Enter"],
                does: "Follows the focused link.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Shows the hidden steps when the button for them has focus.",
            },
            {
                keys: ["Escape"],
                does: "Closes the list of hidden steps.",
            },
        ],
        notes: [
            'It is a navigation landmark named "Breadcrumb", and the separators are hidden from screen readers.',
            'The button for the hidden steps is named by "moreLabel".',
        ],
    },
    button: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Presses the button.",
            },
        ],
        notes: [
            'An icon alone needs an "aria-label".',
            'While "onClick" is unsettled, the button is marked busy, blocks a second press and, after one second, tells a screen reader that it is busy.',
            'Set "focusableWhenDisabled" when the button may be disabled by its own press, so focus is not lost.',
        ],
    },
    "button-group": {
        keys: [],
        notes: [
            'It has the role "group"; name it with "aria-label" or "label". Each button is its own tab stop.',
        ],
    },
    calendar: {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves one day back or forward.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves one week back or forward.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last day of the week.",
            },
            {
                keys: ["PageUp", "PageDown"],
                does: "Moves one month back or forward, or one year with Shift.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Chooses the focused day.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves into and out of the days, which are one tab stop.",
            },
        ],
        notes: [
            "Each day is announced with its full date, today is marked as the current date and chosen days are marked as selected.",
            "The slide between months stops when the reader asks for reduced motion.",
        ],
    },
    card: {
        keys: [],
        notes: [
            "It has no role of its own, so put headings and links inside it.",
            'The moving "variant" effects also show on keyboard focus inside the card, and the motion stops with reduced motion.',
        ],
    },
    carousel: {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Scrolls a horizontal row of slides while the row has focus.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Scrolls a vertical row of slides while the row has focus.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Presses the focused previous, next, dot, thumbnail or play button.",
            },
        ],
        notes: [
            'Name it with a "label"; each slide is announced with its number and the count.',
            "Autoplay waits while the pointer or focus is inside and does not run with reduced motion; give it a play button so it can be paused.",
        ],
    },
    chart: {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Steps through the points of a chart with a plot, and shows their numbers.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last point of a chart with a plot.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Moves between the cells of a heatmap.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last cell of a heatmap row.",
            },
            {
                keys: ["Mod+Home", "Mod+End"],
                does: "Moves to the first or the last cell of a heatmap.",
            },
            {
                keys: ["Escape"],
                does: "Hides the tooltip.",
            },
        ],
        notes: [
            'Give each chart a "label"; charts also hold their numbers in a hidden table, and a sparkline is one image named by "label".',
            "The draw-in motion stops when the reader asks for reduced motion.",
        ],
    },
    chat: {
        keys: [
            {
                keys: ["Enter"],
                does: "Sends the message.",
            },
            {
                keys: ["Shift+Enter"],
                does: "Starts a new line.",
            },
            {
                keys: ["Backspace"],
                does: "Removes the last file when the message field is empty.",
            },
            {
                keys: [
                    "ArrowUp",
                    "ArrowDown",
                    "PageUp",
                    "PageDown",
                    "Home",
                    "End",
                ],
                does: "Scrolls the messages while they have focus.",
            },
        ],
        notes: [
            'The messages are in a region with the role "log", so a screen reader hears new ones, and it is marked busy while a reply arrives.',
            'The message field is named "Message" unless you give it another name.',
        ],
    },
    checkbox: {
        keys: [
            {
                keys: ["Space"],
                does: "Ticks or unticks the box.",
            },
            {
                keys: ["Enter"],
                does: "Ticks or unticks the box, unless your own handler prevents the default.",
            },
        ],
        notes: [
            'It is a native checkbox; name it with the words beside it, a label or an "aria-label".',
            'The "danger" state marks it as invalid.',
        ],
    },
    checkpoint: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Presses the restore button or a button in the question.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves between the buttons, and stays inside the question while it is open.",
            },
        ],
        notes: [
            "The restore question is an alert dialog: Escape and a press outside never close it, by design.",
            "The current checkpoint is marked as current.",
        ],
    },
    "click-away-listener": {
        keys: [
            {
                keys: ["Escape"],
                does: "Calls the callback that closes the child.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Calls it when focus moves to an element outside the child.",
            },
        ],
        notes: [
            "It adds no role and moves no focus, so the child and its trigger supply those.",
        ],
    },
    "code-block": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Scrolls the code while it has focus.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Presses the focused copy, expand or wrap button.",
            },
        ],
        notes: [
            'The code is a region that takes focus and is named by "label".',
            "A hidden status tells a screen reader that the code is copied.",
        ],
    },
    "code-diff": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Scrolls the code while it has focus.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Shows hidden lines when their button has focus, and moves focus to the code.",
            },
        ],
        notes: [
            'The code is a region that takes focus and is named by "label".',
            "The counts of added and removed lines are announced in words.",
        ],
    },
    collapsible: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the section.",
            },
        ],
        notes: [
            "The trigger is a button that announces whether it is expanded; a disabled one leaves the tab order.",
            "The motion stops when the reader asks for reduced motion.",
        ],
    },
    "color-picker": {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Changes saturation on the color area by 1%, or by 10% with Shift.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Changes brightness on the color area by 1%, or by 10% with Shift.",
            },
            {
                keys: ["Home", "End"],
                does: "Sets the lowest or the highest saturation on the color area.",
            },
            {
                keys: ["PageUp", "PageDown"],
                does: "Raises or lowers brightness on the color area by 10%.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
                does: "Changes the hue or alpha slider, or moves a gradient stop by 1%, or by 10% with Shift.",
            },
            {
                keys: ["PageUp", "PageDown", "Home", "End"],
                does: "Moves a gradient stop by 10%, or to one end.",
            },
            {
                keys: ["Delete", "Backspace"],
                does: "Removes the focused gradient stop when there are more than two.",
            },
            {
                keys: ["Escape"],
                does: "Closes the picker when it is open in a layer.",
            },
        ],
        notes: [
            'The color area is a slider named "Color" that announces saturation and brightness; the other sliders are named "Hue" and "Alpha".',
        ],
    },
    command: {
        keys: [
            {
                keys: ["ArrowDown", "ArrowUp"],
                does: "Moves through the actions, and wraps at the ends.",
            },
            {
                keys: ["Enter"],
                does: "Runs the current action.",
            },
            {
                keys: ["A–Z"],
                does: "Types in the search field and filters the actions.",
            },
        ],
        notes: [
            'Give the field and the list an "aria-label"; focus stays in the field while the current action is announced.',
            "Escape is left to the dialog or layer around it.",
        ],
    },
    "compare-slider": {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
                does: "Moves the divider one step.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves the divider to one end.",
            },
            {
                keys: ["PageUp", "PageDown"],
                does: "Moves the divider by a larger step.",
            },
        ],
        notes: [
            'It is a native range field named by "label" that announces the value as a percentage.',
            'Give both pictures an "alt".',
        ],
    },
    container: {
        keys: [],
        notes: [
            "It only sets the width and the padding, so it adds nothing for a screen reader.",
        ],
    },
    "context-menu": {
        keys: [
            {
                keys: ["Shift+F10"],
                does: "Opens the menu when the trigger area has focus, on systems where the browser gives this key.",
            },
            {
                keys: ["ArrowDown", "ArrowUp", "Home", "End"],
                does: "Moves between the items.",
            },
            {
                keys: ["A–Z"],
                does: "Moves to the item that starts with the typed letters.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Runs the focused item.",
            },
            {
                keys: ["ArrowRight"],
                does: "Opens a submenu; in right to left text it is the left arrow.",
            },
            {
                keys: ["ArrowLeft"],
                does: "Closes the submenu that has focus; in right to left text it is the right arrow.",
            },
            {
                keys: ["Escape"],
                does: "Closes only the submenu that has focus, or else the menu.",
            },
            {
                keys: ["Tab"],
                does: "Closes the menu and moves on.",
            },
        ],
        notes: [
            'Give the trigger area a "tabIndex" of 0, or the keyboard cannot open the menu.',
            'Name the menu with "aria-label"; focus moves into it on open and returns when it closes.',
        ],
    },
    "conversation-marker": {
        keys: [],
        notes: [
            'The "note" variant has the role "status", so a screen reader hears it when it appears.',
            "The lines are hidden from screen readers.",
        ],
    },
    "data-table": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Sorts by the focused column; hold Shift to keep the earlier sorts.",
            },
            {
                keys: ["Space", "Enter"],
                does: "Chooses or clears a row when its checkbox has focus.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves a column when its move handle has focus.",
            },
            {
                keys: ["Escape"],
                does: "Puts a dragged column back, or closes an open filter or column layer.",
            },
        ],
        notes: [
            'Give it a "caption", which names the table; a sorted column announces its order.',
            "A region that scrolls takes focus, and hidden status messages announce changes such as a moved column.",
            "The column drag does not slide when the reader asks for reduced motion.",
        ],
    },
    "date-time-picker": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens the picker, or chooses the focused day.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
                does: "Moves by a day or a week in the calendar.",
            },
            {
                keys: ["PageUp", "PageDown"],
                does: "Moves by a month, or by a year with Shift.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "Home", "End"],
                does: "Changes the value in a focused time column.",
            },
            {
                keys: ["Enter"],
                does: "Takes the day typed in the field for typing a day, and closes the picker.",
            },
            {
                keys: ["Escape"],
                does: "Closes the picker.",
            },
        ],
        notes: [
            'The trigger has the role "combobox", so give it a name such as "label".',
            'The field for typing a day is named "Type a day" and announces what it finds.',
        ],
    },
    "description-list": {
        keys: [],
        notes: [
            "It uses native description list elements, so a screen reader pairs each term with its details.",
        ],
    },
    dialog: {
        keys: [
            {
                keys: ["Escape"],
                does: "Closes the dialog.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves between the controls, and stays inside a modal dialog.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Presses the trigger or a close button.",
            },
        ],
        notes: [
            'Give it a title or an "aria-label"; the description is linked to it, and the close button is named "Close" unless it has words of its own.',
            'Focus moves into the dialog and returns to the trigger when it closes; set "initialFocus" to choose where it starts.',
            'For an alert dialog, set "role" to "alertdialog" on the "DialogContent". Escape and a press outside then never close it, only its buttons do.',
        ],
    },
    "direction-provider": {
        keys: [],
        notes: [
            'It sets "dir" for what is inside, and arrow keys that go left and right mirror in right to left text.',
        ],
    },
    drawer: {
        keys: [
            {
                keys: ["Escape"],
                does: "Closes the drawer.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves between the controls, and stays inside a modal drawer.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: 'Makes the drawer larger or smaller from its handle, along the side it is on, when "snapPoints" is set.',
            },
            {
                keys: ["Home", "End"],
                does: 'Sets the smallest or the largest size from the handle, when "snapPoints" is set.',
            },
        ],
        notes: [
            'Give it a title or an "aria-label"; focus returns to the trigger when it closes.',
            'With "snapPoints" the handle is a slider that announces its size; without them it is hidden from screen readers. Motion stops with reduced motion.',
        ],
    },
    "dropdown-menu": {
        keys: [
            {
                keys: ["Enter", "Space", "ArrowDown"],
                does: "Opens the menu from the trigger.",
            },
            {
                keys: ["ArrowDown", "ArrowUp", "Home", "End"],
                does: "Moves between the items.",
            },
            {
                keys: ["A–Z"],
                does: "Moves to the item that starts with the typed letters.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Runs the focused item.",
            },
            {
                keys: ["ArrowRight"],
                does: "Opens a submenu; in right to left text it is the left arrow.",
            },
            {
                keys: ["ArrowLeft"],
                does: "Closes the submenu that has focus; in right to left text it is the right arrow.",
            },
            {
                keys: ["Escape"],
                does: "Closes only the submenu that has focus, or else the menu.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Closes the menu and moves on from the trigger.",
            },
        ],
        notes: [
            'The trigger announces that it has a menu and whether it is open; an icon trigger needs an "aria-label".',
            "Focus moves into the menu on open and returns to the trigger, and choice items announce whether they are checked.",
        ],
    },
    "dual-listbox": {
        keys: [
            {
                keys: [
                    "ArrowUp",
                    "ArrowDown",
                    "ArrowLeft",
                    "ArrowRight",
                    "Home",
                    "End",
                ],
                does: "Moves the current item inside a list.",
            },
            {
                keys: ["Space", "Enter"],
                does: "Picks or unpicks the current item; hold Shift to pick a range.",
            },
            {
                keys: ["Mod+A"],
                does: "Picks every item in the focused list.",
            },
        ],
        notes: [
            'Each list is a multiple choice "listbox" named by "label", and focus stays on the list itself.',
            "The count in each heading is announced after a move; move buttons with icons have their own names.",
        ],
    },
    "emoji-picker": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "On the button of the module, opens the picker.",
            },
            {
                keys: ["ArrowDown"],
                does: "Moves from the search field to the emoji.",
            },
            {
                keys: ["Enter"],
                does: "In the search field, picks the first match of a search.",
            },
            {
                keys: ["Escape"],
                does: "Clears the search words, or closes the skin tone choices.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Moves between emoji, or between skin tones.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the ends of a row, or to the first or the last emoji with Control or Command.",
            },
            {
                keys: ["PageUp", "PageDown"],
                does: "Moves five rows of emoji.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight", "Home", "End"],
                does: "Moves between the group buttons.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Picks the focused emoji or button.",
            },
            {
                keys: ["A–Z"],
                does: "Goes back to the search field and types.",
            },
        ],
        notes: [
            "The emoji are a grid and each one is announced by its name; a hidden status announces search results.",
            "The groups are a toolbar with pressed buttons, and the skin tones are a radio group.",
            "A group button also moves the keys to the first emoji of its group.",
        ],
    },
    empty: {
        keys: [],
        notes: [
            "The icon box is hidden from screen readers, so put the meaning in the title and the description.",
        ],
    },
    "event-calendar": {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
                does: "Moves by a day or a week in the month view, or between time slots in the week and day views.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the ends of the week in the month view, or to the first or the last hour in a time view.",
            },
            {
                keys: ["PageUp", "PageDown"],
                does: "Moves by a month in the month view, or by a year with Shift.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Presses the focused day, time slot, event or button.",
            },
        ],
        notes: [
            'Name it with "label"; days and time slots are announced with their full date.',
            "The title is announced when the shown dates change.",
        ],
    },
    field: {
        keys: [],
        notes: [
            "It links the label, the hint and the error to the control, and marks the control as required or invalid.",
            'An error has the role "alert", so a screen reader hears it when it appears.',
        ],
    },
    "file-input": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens the file chooser while the file field has focus, or removes a file while its remove button has focus.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves between the file field and the other controls.",
            },
        ],
        notes: [
            'The file field is a native file input, and the words inside a FileInput name it. ImageInput and the File Input Module take their name from a "label" prop.',
            "A remove button is named after its file, and after a removal focus moves to the next remove button or to the list.",
        ],
    },
    "file-tree": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to the previous or the next row.",
            },
            {
                keys: ["ArrowRight"],
                does: "Opens a closed row, or moves into an open one. Right-to-left layouts swap the two side arrows.",
            },
            {
                keys: ["ArrowLeft"],
                does: "Closes an open row, or moves to the parent row.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last row.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Selects a file, or opens or closes a folder.",
            },
            {
                keys: ["A–Z"],
                does: "Moves to the next row that starts with the typed letters.",
            },
        ],
        notes: [
            "A screen reader hears a tree with tree items that are expanded or collapsed and selected or not, plus the change status of a file in words.",
            "The tree has one tab stop, and you name it with its label prop.",
        ],
    },
    "floating-action-button": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Presses the button.",
            },
        ],
        notes: [
            'It is a native button, so give an icon-only button an "aria-label".',
        ],
    },
    "floating-window": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the window from its trigger, or presses a focused window button.",
            },
            {
                keys: ["Escape"],
                does: "Closes the window, unless something open inside it uses the key first.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Moves the window by 10 pixels while the header has focus and the window is not maximized.",
            },
            {
                keys: [
                    "Shift+ArrowUp",
                    "Shift+ArrowDown",
                    "Shift+ArrowLeft",
                    "Shift+ArrowRight",
                ],
                does: "Resizes the window from the header, when it can be resized and is not minimized or maximized.",
            },
        ],
        notes: [
            'The window is a dialog that is not modal, named by its title or your "aria-label".',
            "Focus moves into the window when it opens, and goes back to the trigger when it closes with focus inside.",
        ],
    },
    "focus-trap": {
        keys: [
            {
                keys: ["Tab"],
                does: "Moves to the next control and wraps to the first one, while the trap is active.",
            },
            {
                keys: ["Shift+Tab"],
                does: "Moves to the previous control and wraps to the last one, while the trap is active.",
            },
        ],
        notes: [
            "Focus moves to the first control when the trap starts and goes back to where it was when it stops.",
            "It has no role or name, so add them yourself when it acts as a dialog.",
        ],
    },
    form: {
        keys: [
            {
                keys: ["Enter"],
                does: "Sends the form from a single-line field or the submit button.",
            },
            {
                keys: ["Space"],
                does: "Sends the form from the submit button.",
            },
        ],
        notes: [
            "When a checked form fails, focus moves to the first field marked as invalid.",
            'Give the form a "label" or "aria-label" so that it has a name.',
        ],
    },
    gallery: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens the focused picture large, or presses a focused button in the viewer.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Shows the previous or the next picture in the viewer, mirrored in a right-to-left page.",
            },
            {
                keys: ["Escape"],
                does: "Closes the viewer.",
            },
        ],
        notes: [
            "The viewer is a dialog, and the shown figure is a polite live region.",
            'Give every picture an "alt", which also names its small button in the viewer.',
        ],
    },
    grid: {
        keys: [],
        notes: [
            "It is layout only and adds no role, so the reading and focus order follow the order of the children.",
        ],
    },
    highlight: {
        keys: [],
        notes: [
            "Each match is a native mark element, and screen readers do not always announce it, so do not rely on it alone to carry meaning.",
        ],
    },
    "hover-card": {
        keys: [
            {
                keys: ["Tab"],
                does: "Opens the card when keyboard focus reaches the trigger, and moves on into the card.",
            },
            {
                keys: ["Escape"],
                does: "Closes the card.",
            },
        ],
        notes: [
            "While the card is open, the trigger names it as its details. Keep needed facts available elsewhere too.",
            "A touch does not open it by hover.",
        ],
    },
    icon: {
        keys: [],
        notes: [
            'It is hidden from screen readers unless you give it a name with "label", "aria-label" or "aria-labelledby", and then it is read as an image.',
        ],
    },
    image: {
        keys: [],
        notes: [
            'Give every image an "alt", and an empty one for decoration.',
            "The fade-in stops with reduced motion.",
        ],
    },
    "image-cropper": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Moves the crop window by a small step while it has focus.",
            },
            {
                keys: [
                    "Shift+ArrowUp",
                    "Shift+ArrowDown",
                    "Shift+ArrowLeft",
                    "Shift+ArrowRight",
                ],
                does: "Resizes the crop window.",
            },
            {
                keys: [
                    "ArrowUp",
                    "ArrowDown",
                    "ArrowLeft",
                    "ArrowRight",
                    "Home",
                    "End",
                ],
                does: "Changes the focused zoom or rotation slider.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Resets the crop from the reset button.",
            },
        ],
        notes: [
            "The crop window is a named group with a hint, and each keyboard change is announced politely.",
            'Give the picture an "alt"; the preview is hidden from screen readers.',
        ],
    },
    indicators: {
        keys: [],
        notes: [
            'The mark is hidden from screen readers, so also tell them the state, for example with "required" on the field.',
        ],
    },
    "inline-citation": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens the source card from the pill, or presses the previous or next button in it.",
            },
            {
                keys: ["Tab"],
                does: "Opens the card when keyboard focus reaches the pill, and moves on into the card.",
            },
            {
                keys: ["Escape"],
                does: "Closes the card.",
            },
        ],
        notes: [
            "The pill is a button that says whether it is expanded.",
            'Name the previous and next buttons in your language with "previousLabel" and "nextLabel".',
        ],
    },
    input: {
        keys: [],
        notes: [
            'It is a native input, so typing and text keys work as usual; give it a "label" or "aria-label".',
            "The danger state marks the field as invalid.",
        ],
    },
    "input-group": {
        keys: [],
        notes: [
            'It has the group role, so name it with "aria-label" when the field name is not enough.',
            "A click on an addon moves focus to the field.",
        ],
    },
    "input-otp": {
        keys: [],
        notes: [
            "It is one native input behind the boxes, so typing, deleting and pasting work as usual and the boxes are hidden from screen readers.",
            'Give it a "label" or "aria-label".',
        ],
    },
    "json-viewer": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to the previous or the next row.",
            },
            {
                keys: ["ArrowRight"],
                does: "Opens a closed row, or moves into an open one.",
            },
            {
                keys: ["ArrowLeft"],
                does: "Closes an open row, or moves to the parent row.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last row.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the row, or shows all of a long text and shortens it again.",
            },
            {
                keys: ["A–Z"],
                does: "Moves to the next row that starts with the typed letters.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves to the copy and show buttons of the rows.",
            },
        ],
        notes: [
            "A screen reader hears a tree with expanded and collapsed items, and a copy is announced as a status.",
        ],
    },
    kanban: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Lifts the focused card, and drops it when pressed again.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves a lifted card up or down in its column.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves a lifted card to the column beside it.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves a lifted card to the top or the bottom of its column.",
            },
            {
                keys: ["Escape"],
                does: "Cancels the move and puts the card back.",
            },
        ],
        notes: [
            "A screen reader hears how to move a card, and each step is announced.",
            "Each column is a section named by its title.",
        ],
    },
    "keyboard-shortcut": {
        keys: [],
        notes: [
            'It listens for the keys in its "keys" prop and presses the button or link around it, or calls "onTrigger".',
            'The shown keys are hidden from screen readers, and the button or link around them gets them as "aria-keyshortcuts". With "onTrigger" and no control around it, tell the keys in another way.',
        ],
    },
    label: {
        keys: [],
        notes: [
            'It is a native label, so connect it to its field with "htmlFor" or put the field inside it.',
        ],
    },
    link: {
        keys: [
            {
                keys: ["Enter"],
                does: "Follows the link.",
            },
        ],
        notes: [
            "An active link is read as the current page, and a disabled one leaves the tab order.",
            'Give an icon-only link an "aria-label", and say in the text when it opens a new tab.',
        ],
    },
    list: {
        keys: [],
        notes: [
            "It draws native list elements, so screen readers hear a list and its items.",
        ],
    },
    loader: {
        keys: [],
        notes: [
            'It has the status role and holds its "label" as hidden text.',
            "The motion stops with reduced motion.",
        ],
    },
    marquee: {
        keys: [
            {
                keys: ["Space"],
                does: "Stops the focused content, or lets it run again.",
            },
        ],
        notes: [
            "It also pauses while the pointer or focus is inside, and the repeated copies are hidden from a screen reader and the Tab key. A press works on them too.",
            'It is a group named by "label". With reduced motion it stands still and scrolls by hand.',
        ],
    },
    "media-player": {
        keys: [
            {
                keys: ["K"],
                does: "Plays or pauses, from anywhere in the player outside a menu.",
            },
            {
                keys: ["Space"],
                does: "Plays or pauses while the player or the media has focus, and presses a focused button.",
            },
            {
                keys: ["Enter"],
                does: "Presses a focused button.",
            },
            {
                keys: ["M"],
                does: "Mutes or unmutes.",
            },
            {
                keys: ["C"],
                does: "Turns the captions of a video on or off.",
            },
            {
                keys: ["F"],
                does: "Enters or leaves full screen, for video where the browser allows it.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Goes back or ahead 5 seconds, while the player, the media or the seek slider has focus.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Changes the volume while the player or the media has focus, and seeks while the seek slider has focus.",
            },
            {
                keys: ["Home", "End", "PageUp", "PageDown"],
                does: "Moves the focused seek or volume slider in larger jumps.",
            },
        ],
        notes: [
            "The player is a named group with named buttons, and an error is announced as an alert.",
            "Pass the captions prop for a video with speech, and put the words of a sound on the page as text.",
        ],
    },
    mention: {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to the previous or the next option while the list is open.",
            },
            {
                keys: ["Enter", "Tab"],
                does: "Takes the current option while the list is open.",
            },
            {
                keys: ["Escape"],
                does: "Closes the list.",
            },
        ],
        notes: [
            "Focus stays in the field while the number of results is announced, and a one-line field is read as a combobox.",
            "Give the field a label.",
        ],
    },
    menubar: {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves along the bar, or opens the menu beside the open one.",
            },
            {
                keys: ["ArrowDown", "Enter", "Space"],
                does: "Opens the menu of the focused button on its first item.",
            },
            {
                keys: ["ArrowUp"],
                does: "Opens the menu of the focused button on its last item.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "Home", "End"],
                does: "Moves between the items of an open menu.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Chooses the focused item.",
            },
            {
                keys: ["A–Z"],
                does: "Moves to the button or item that starts with the typed letters.",
            },
            {
                keys: ["Escape"],
                does: "Closes the menu.",
            },
            {
                keys: ["Tab"],
                does: "Closes the menu and moves on.",
            },
        ],
        notes: [
            "A screen reader hears a menu bar with menu items that open menus, so name the bar with its label prop.",
            "The bar has one tab stop, and in a submenu the side arrows open and close it.",
        ],
    },
    message: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Presses a focused message action.",
            },
            {
                keys: ["Escape"],
                does: "Hides the tooltip of an action.",
            },
        ],
        notes: [
            'Each action is a button named by its "label", which also shows as a tooltip.',
            "The avatar is hidden from screen readers, so show the sender name too.",
        ],
    },
    "navigation-menu": {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves along the row of a horizontal menu.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves along the row of a vertical menu.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last entry of the row.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the panel of a trigger; a link follows with Enter.",
            },
            {
                keys: ["ArrowDown"],
                does: "Moves into the open panel of a horizontal menu from its trigger.",
            },
            {
                keys: ["ArrowRight"],
                does: "Moves into the open panel of a vertical menu from its trigger, or ArrowLeft in right-to-left layouts.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to the previous or the next button, link or checkbox in the panel when there are at least two controls.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last control in the panel, from a button, link or checkbox.",
            },
            {
                keys: ["Escape"],
                does: "Closes the panel.",
            },
        ],
        notes: [
            "It is a nav landmark whose triggers say whether they are expanded, so name it with its label prop.",
            "Transitions stop with reduced motion.",
        ],
    },
    "number-input": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Adds or takes away one step.",
            },
            {
                keys: [
                    "Shift+ArrowUp",
                    "Shift+ArrowDown",
                    "PageUp",
                    "PageDown",
                ],
                does: "Adds or takes away a large step.",
            },
            {
                keys: ["Home", "End"],
                does: 'Jumps to the "min" or "max" value, when that prop is set.',
            },
            {
                keys: ["Enter"],
                does: "Accepts the typed value.",
            },
        ],
        notes: [
            'The field is read as a spin button with its value and limits, so give it a "label".',
            "The plus and minus buttons are not tab stops, since the arrow keys do the same.",
        ],
    },
    "number-ticker": {
        keys: [],
        notes: [
            "Screen readers hear only the final number, not the rolling digits.",
            "The roll stops with reduced motion.",
        ],
    },
    "overflow-list": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the panel of hidden items from the more button.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to the previous or the next button, link or checkbox in the panel when there are at least two controls.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last control in the panel, from a button, link or checkbox.",
            },
            {
                keys: ["Escape"],
                does: "Closes the panel.",
            },
        ],
        notes: [
            'The more button is named "Show 3 more" with the real count, and you can change it with "labels".',
            "Focus moves into the panel when it opens.",
        ],
    },
    pagination: {
        keys: [
            {
                keys: ["Enter"],
                does: "Goes to the focused page, previous or next control, or to the number typed in the jump field.",
            },
            {
                keys: ["Space"],
                does: "Presses a focused page control that is a button, not a link.",
            },
        ],
        notes: [
            "It is a nav landmark, and the current page is marked as such.",
        ],
    },
    "phone-input": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens the country list from its button.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves through the countries while the search field has focus.",
            },
            {
                keys: ["Enter"],
                does: "Chooses the current country.",
            },
            {
                keys: ["Escape"],
                does: "Closes the list.",
            },
        ],
        notes: [
            "The country button reads the country name and calling code.",
            'Give the number field a "label"; focus moves to it after you choose a country.',
        ],
    },
    popover: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the popover from its trigger.",
            },
            {
                keys: ["Escape"],
                does: "Closes it and returns focus to the trigger.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to the previous or the next button, link or checkbox in the panel when there are at least two controls.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last control in the panel, from a button, link or checkbox.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves through the controls, and leaving the popover closes it.",
            },
        ],
        notes: [
            'It is a dialog named by its title or your "aria-label", and focus moves into it when it opens.',
        ],
    },
    portal: {
        keys: [],
        notes: [
            'It moves its content to the end of the page or into "container", so check the focus and reading order yourself.',
        ],
    },
    progress: {
        keys: [
            {
                keys: ["Escape"],
                does: 'Closes the details card, when the "details" prop is set.',
            },
        ],
        notes: [
            'It has the progress bar role and gives its value unless it is indeterminate, so give it a "label".',
            'With "details" it takes keyboard focus and shows them in a card; its motion respects reduced motion.',
        ],
    },
    "prompt-input": {
        keys: [
            {
                keys: ["Enter"],
                does: "Sends the message from the text field.",
            },
            {
                keys: ["Shift+Enter"],
                does: "Starts a new line.",
            },
            {
                keys: ["Backspace"],
                does: "Removes the last attached file when the text field is empty.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Presses a focused button.",
            },
        ],
        notes: [
            'The text field is named "Message" and the file list "Attached files" unless you pass an "aria-label".',
            "Each remove button is named after its file.",
        ],
    },
    "qr-code": {
        keys: [],
        notes: [
            'It is read as one image with the name in "label", so say what the code opens and offer the link as text too.',
        ],
    },
    questionnaire: {
        keys: [
            {
                keys: ["Enter"],
                does: "Goes to the next question or sends the answers, from a text field, radio or checkbox.",
            },
            {
                keys: ["Mod+Enter"],
                does: "Does the same from a long text field.",
            },
            {
                keys: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
                does: "Picks the option at that place, while focus is in the question and not in a text field.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Moves between single-choice options and picks one.",
            },
            {
                keys: ["Space"],
                does: "Picks an option or turns a checkbox on or off.",
            },
        ],
        notes: [
            "Each question is a fieldset with a legend, and an error is announced as an alert.",
            'A required question shows a red star, and a screen reader hears its "requiredMessage" in place of the star.',
        ],
    },
    radio: {
        keys: [
            {
                keys: ["Space"],
                does: "Selects the focused radio.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: 'Moves to another radio with the same "name" and selects it.',
            },
        ],
        notes: [
            'It is a native radio input, so give it a "label" or "aria-label".',
        ],
    },
    "radio-group": {
        keys: [
            {
                keys: ["Space"],
                does: "Selects the focused option.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Moves to another option and selects it.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves into and out of the group.",
            },
        ],
        notes: [
            "A screen reader hears a radio group of native radios, so name it with its label prop.",
            "The danger state marks the group as invalid.",
        ],
    },
    rating: {
        keys: [
            {
                keys: ["Tab"],
                does: "Moves to the chosen star, or into the stars when none is chosen.",
            },
            {
                keys: ["ArrowRight", "ArrowDown"],
                does: "Moves to and chooses the next value.",
            },
            {
                keys: ["ArrowLeft", "ArrowUp"],
                does: "Moves to and chooses the previous value.",
            },
            {
                keys: ["Space"],
                does: "Chooses the focused value.",
            },
        ],
        notes: [
            'A screen reader hears a radio group named by "label", with each value read as, for example, 3 of 5; "valueLabel" changes these words.',
            'With "readOnly" it is one image named by the label and the value, and takes no focus.',
        ],
    },
    "relative-time": {
        keys: [
            {
                keys: ["Escape"],
                does: 'Hides the tooltip while it shows, with the "tooltip" prop.',
            },
        ],
        notes: [
            'It renders a time element with the exact date in its "dateTime" attribute, and the words change without being announced.',
            'With "tooltip" the time takes focus, so the full date also shows for keyboard users. Turn "tooltip" off inside a link or a button.',
        ],
    },
    resizable: {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Resizes the first panel by one percent when the panels are side by side.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Resizes the first panel by one percent when the panels are stacked.",
            },
            {
                keys: ["PageUp", "PageDown"],
                does: "Shrinks or grows the first panel by ten percent.",
            },
            {
                keys: ["Home", "End"],
                does: "Sets the first panel to its smallest or largest size.",
            },
        ],
        notes: [
            'The handle is a focusable separator that reports the size of the first panel, so give it an "aria-label".',
            "While the handle has focus, two buttons resize by ten percent for people who cannot drag; they are not Tab stops.",
        ],
    },
    reveal: {
        keys: [],
        notes: [
            "The content is in the page and readable from the start.",
            "Under reduced motion nothing moves or fades.",
        ],
    },
    "scroll-area": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Scrolls the focused area.",
            },
            {
                keys: ["PageUp", "PageDown", "Space", "Home", "End"],
                does: "Scrolls the focused area by a page or to an end.",
            },
        ],
        notes: [
            'The area is a region that takes focus, so give it a "label".',
            "The hint arrows are hidden from screen readers and are not Tab stops, and under reduced motion they jump instead of gliding.",
        ],
    },
    "scroll-hint": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Scrolls the focused area.",
            },
            {
                keys: ["PageUp", "PageDown", "Space", "Home", "End"],
                does: "Scrolls the focused area by a page or to an end.",
            },
        ],
        notes: [
            'The area is a region that takes focus, so give it a "label".',
            "The hint arrows are hidden from screen readers and are not Tab stops.",
        ],
    },
    select: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: 'Opens the list, or chooses the current option when it is open; with "multiple" the list stays open.',
            },
            {
                keys: ["ArrowDown", "ArrowUp"],
                does: "Opens the list, or moves to the next or the previous option.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last option while the list is open.",
            },
            {
                keys: ["A–Z"],
                does: "Opens the list and moves to the option that starts with the typed letters.",
            },
            {
                keys: ["Escape"],
                does: "Closes the list.",
            },
            {
                keys: ["Tab"],
                does: "Closes the list and moves on.",
            },
        ],
        notes: [
            "The trigger is a combobox and focus stays on it while the keys move through the list, so give it a label.",
            "A disabled option is skipped.",
        ],
    },
    "selection-area": {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
                does: "Moves to the item beside, above or below.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last item.",
            },
            {
                keys: ["Space", "Enter"],
                does: "Selects or clears the current item.",
            },
            {
                keys: ["Shift+Space", "Shift+Enter"],
                does: "Selects the range up to the current item.",
            },
            {
                keys: ["Mod+A"],
                does: "Selects every item.",
            },
            {
                keys: ["Escape"],
                does: "Cancels a drag and restores the previous selection.",
            },
        ],
        notes: [
            'It is a multi-select listbox whose items are options, so give it a "label".',
            "Focus stays on the area while the keys move the current item, and a control inside it keeps its own keys.",
        ],
    },
    separator: {
        keys: [],
        notes: [
            'A screen reader hears a separator, or nothing when "decorative" is set.',
        ],
    },
    sheet: {
        keys: [
            {
                keys: ["Escape"],
                does: "Closes the sheet.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves between the controls, and stays inside a modal sheet.",
            },
        ],
        notes: [
            'It is a dialog, so give it a title or an "aria-label".',
            "Focus returns to the trigger on close, and the slide is turned off under reduced motion.",
        ],
    },
    sidebar: {
        keys: [
            {
                keys: ["Mod+B"],
                does: 'Shows or hides the sidebar; the "shortcut" prop changes or removes it.',
            },
            {
                keys: ["Enter", "Space"],
                does: "Presses the focused sidebar button.",
            },
            {
                keys: ["Escape"],
                does: "Closes the sidebar sheet on a small screen.",
            },
        ],
        notes: [
            'Give the sidebar a "label"; the trigger reports whether it is open, and an active link is marked as the current page.',
            "The rail is hidden from screen readers and is not a Tab stop, and the width change stops under reduced motion.",
        ],
    },
    "signature-pad": {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Puts the pen down or lifts it in the drawing area, or presses the focused clear or undo button.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Moves the pen, and draws while it is down. With Shift it moves by less.",
            },
            {
                keys: ["Escape"],
                does: "Drops the line you are drawing.",
            },
        ],
        notes: [
            'The drawing area is named by "label" and the state, tells how to draw with the keys, and a status says when the pen goes down or up.',
            "A person who cannot see the line needs another way to sign, such as a typed name.",
        ],
    },
    skeleton: {
        keys: [],
        notes: [
            "The placeholder shapes are hidden from screen readers, and the box that holds loading content is marked busy.",
            "The pulse and the wave stop under reduced motion.",
            "In high contrast a thin outline shows each shape.",
        ],
    },
    slider: {
        keys: [
            {
                keys: ["ArrowRight", "ArrowUp"],
                does: "Raises the value by one step.",
            },
            {
                keys: ["ArrowLeft", "ArrowDown"],
                does: "Lowers the value by one step.",
            },
            {
                keys: ["PageUp", "PageDown"],
                does: "Raises or lowers the value by a larger step.",
            },
            {
                keys: ["Home", "End"],
                does: "Sets the lowest or the highest value.",
            },
        ],
        notes: [
            'Each thumb is a native range input named by "label", and in a range also by "thumbLabels".',
            'Use "valueText" when the number alone does not say what the value means.',
        ],
    },
    slot: {
        keys: [],
        notes: [
            "It passes its props to its child, so the role and keys are those of the child element.",
        ],
    },
    "smooth-scroll": {
        keys: [],
        notes: [
            "It only smooths the mouse wheel, so keyboard scrolling stays native.",
            "Under reduced motion the wheel scrolls as usual.",
        ],
    },
    sortable: {
        keys: [
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves between the items, or between their handles.",
            },
            {
                keys: ["Space", "Enter"],
                does: "Lifts the focused item, or drops it.",
            },
            {
                keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"],
                does: "Moves the lifted item along the list, across the grid or to the list beside.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves the lifted item to the start or the end.",
            },
            {
                keys: ["Escape"],
                does: "Cancels the move or the drag.",
            },
        ],
        notes: [
            "Hidden instructions describe each item or handle, and a status announces every lift, move, drop and cancel.",
            'Give each list a "label"; the drag animations stop under reduced motion.',
        ],
    },
    stack: {
        keys: [],
        notes: [
            "It only lays out its children, so their order on the page is the order a screen reader reads.",
        ],
    },
    stats: {
        keys: [],
        notes: [
            'A trend arrow comes with hidden words that say the direction, and the "label" prop of the trend changes them.',
        ],
    },
    stepper: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: 'Goes to the focused step, when the stepper is "interactive".',
            },
        ],
        notes: [
            "The current step is marked for screen readers, and the number or check marker is hidden from them.",
            'A step button is named Go to step with its number, unless you pass an "aria-label".',
        ],
    },
    "sticky-box": {
        keys: [],
        notes: [
            "It only keeps its content in view, and its helper line is hidden from screen readers.",
        ],
    },
    switch: {
        keys: [
            {
                keys: ["Space", "Enter"],
                does: "Turns the switch on or off.",
            },
        ],
        notes: [
            "A screen reader hears a switch that is on or off, so give it a label.",
            'The words set by "onText" and "offText" are hidden from screen readers.',
        ],
    },
    table: {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
                does: "Scrolls the table when it overflows and its box has focus.",
            },
        ],
        notes: [
            'It is a native table, so give it a caption or an "aria-label".',
            'The box takes focus only when the table overflows, and is then a region with that name. Without a name of yours it is a group named "Table".',
        ],
    },
    "table-of-contents": {
        keys: [
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves between the links.",
            },
            {
                keys: ["Enter"],
                does: "Scrolls to the heading and moves focus to it.",
            },
        ],
        notes: [
            "It is a navigation named On this page, and the link of the current section is marked as the current location.",
            "Under reduced motion it jumps to the heading instead of scrolling smoothly.",
        ],
    },
    tabs: {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves to and selects the previous or the next tab in a horizontal list.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to and selects the previous or the next tab in a vertical list.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to and selects the first or the last tab.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Selects the focused tab.",
            },
            {
                keys: ["Tab"],
                does: "Leaves the tab list for the panel.",
            },
        ],
        notes: [
            'Name the tab list with its "label" prop.',
            "Only one tab is a Tab stop, and the panel takes focus too.",
        ],
    },
    "tags-input": {
        keys: [
            {
                keys: ["Enter"],
                does: 'Adds the typed words as a tag, or takes the highlighted suggestion; the "delimiters" prop sets which keys add.',
            },
            {
                keys: ["Backspace"],
                does: "Moves to the last tag when the field is empty.",
            },
            {
                keys: ["ArrowLeft"],
                does: "Moves to the last tag when the caret is at the start of the field; in right to left text it is the right arrow.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves between the tags and back to the field.",
            },
            {
                keys: ["Delete", "Backspace"],
                does: "Removes the focused tag.",
            },
            {
                keys: ["ArrowDown", "ArrowUp"],
                does: 'Moves through the suggestions, when "options" are given.',
            },
            {
                keys: ["Escape"],
                does: "Returns from a tag to the field, or hides the suggestions.",
            },
        ],
        notes: [
            'Give it a "label"; a status announces changes to the tags.',
            "Each remove button is named after its tag and is reached with the arrow keys, not with Tab.",
        ],
    },
    text: {
        keys: [],
        notes: [
            "It renders text only, so choose the element that matches the meaning, such as a heading or a paragraph.",
        ],
    },
    "text-animate": {
        keys: [
            {
                keys: ["Space"],
                does: 'Stops the focused text, or lets it run again, when several texts follow each other with "loop".',
            },
        ],
        notes: [
            'Set "paused" to stop it from a button of your own. The space bar does nothing while it is set.',
            "A screen reader reads all the texts once as hidden words, and the animated letters are hidden from it.",
            "Under reduced motion the letters do not animate.",
        ],
    },
    "text-format": {
        keys: [],
        notes: ["It only formats text, so there is nothing to operate."],
    },
    textarea: {
        keys: [],
        notes: [
            'It is a native text area with the usual editing keys, so give it a label or an "aria-label".',
            'The danger "state" also marks the field as invalid.',
        ],
    },
    "time-picker": {
        keys: [
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Raises or lowers the focused part of the time, or moves through a column of the list.",
            },
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves between the parts of the time field.",
            },
            {
                keys: ["A–Z"],
                does: "Chooses AM or PM by its first letter.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Switches between AM and PM when that part has focus.",
            },
            {
                keys: ["Enter"],
                does: "Commits the typed number.",
            },
            {
                keys: ["Backspace", "Delete"],
                does: "Removes the time.",
            },
            {
                keys: ["Home", "End"],
                does: "Chooses the first or the last value of a column.",
            },
            {
                keys: ["Alt+ArrowDown"],
                does: "Opens the picker from the time field.",
            },
            {
                keys: ["Escape"],
                does: "Closes the picker.",
            },
        ],
        notes: [
            "The field is a group of spin buttons, one for each part, so give it a label.",
            "Digits can be typed, and focus moves to the next part when the number is complete.",
            "With no time chosen, the columns open at the first time that is allowed.",
        ],
    },
    timeline: {
        keys: [],
        notes: [
            "It is a list, the active step is marked as the current step, and completed or failed steps say so in hidden words.",
            "Custom marker content is hidden from screen readers, and the spinner stops under reduced motion.",
        ],
    },
    timer: {
        keys: [],
        notes: [
            'A screen reader hears a timer named by "label" with the remaining time, and hears "endLabel" when it ends.',
            "The ticking digits are hidden from screen readers.",
        ],
    },
    toast: {
        keys: [
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves to the action and close buttons of the messages.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Presses the focused button.",
            },
        ],
        notes: [
            "New messages are announced, and warn and danger messages are alerts.",
            "The timers pause while the pointer or focus is on the messages, and motion is reduced when the user asks for it.",
            "A finger drags a message away to the left, to the right, or to the edge of the window it is at: down at the bottom and up at the top. The close button does the same for the keys and a screen reader.",
        ],
    },
    toggle: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Turns the toggle on or off.",
            },
        ],
        notes: [
            'It is a button that reports whether it is pressed, so give an icon-only one an "aria-label".',
        ],
    },
    "toggle-group": {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves to the previous or the next item in a horizontal group.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to the previous or the next item in a vertical group.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last item.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Turns the focused item on or off.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves through the items one by one.",
            },
        ],
        notes: [
            'Name the group with its "label" prop, and give each icon item an "aria-label".',
        ],
    },
    toolbar: {
        keys: [
            {
                keys: ["ArrowLeft", "ArrowRight"],
                does: "Moves to the previous or the next control in a horizontal toolbar.",
            },
            {
                keys: ["ArrowUp", "ArrowDown"],
                does: "Moves to the previous or the next control in a vertical toolbar.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last control.",
            },
            {
                keys: ["Tab"],
                does: "Leaves the toolbar.",
            },
        ],
        notes: [
            'Name the toolbar with its "label" prop.',
            "It has one Tab stop, the last used control, and a text field keeps the keys it needs for its caret.",
            "A slider or a number field needs every arrow key, so it is a Tab stop of its own.",
            'A control that its own press disables keeps the focus with "focusableWhenDisabled", and the arrows go on from it.',
        ],
    },
    tooltip: {
        keys: [
            {
                keys: ["Tab"],
                does: "Shows the tooltip when focus reaches its control.",
            },
            {
                keys: ["Escape"],
                does: "Hides the tooltip.",
            },
        ],
        notes: [
            'The words describe the control for screen readers, so an icon control still needs its own "aria-label".',
            "The control must be able to take focus, and the fade stops under reduced motion.",
        ],
    },
    tour: {
        keys: [
            {
                keys: ["Escape"],
                does: "Closes the tour.",
            },
            {
                keys: ["Tab", "Shift+Tab"],
                does: "Moves between the controls.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Presses the focused button.",
            },
        ],
        notes: [
            'Each stop is a dialog named by its title or by "aria-label", and focus moves into it when it opens.',
            "The body of a stop is announced when it changes, and focus is not trapped in the card.",
        ],
    },
    trace: {
        keys: [
            {
                keys: ["Enter", "Space"],
                does: "Opens or closes the focused line.",
            },
            {
                keys: ["Enter"],
                does: "Follows a focused link line.",
            },
        ],
        notes: [
            "It is a list, a line that opens reports whether it is open, and its icons are hidden from screen readers.",
        ],
    },
    "tree-view": {
        keys: [
            {
                keys: ["ArrowDown", "ArrowUp"],
                does: "Moves to the next or the previous visible item.",
            },
            {
                keys: ["ArrowRight"],
                does: "Opens the item, or moves to its first child; it swaps with the left arrow in right-to-left pages.",
            },
            {
                keys: ["ArrowLeft"],
                does: "Closes the item, or moves to its parent.",
            },
            {
                keys: ["Home", "End"],
                does: "Moves to the first or the last visible item.",
            },
            {
                keys: ["Enter", "Space"],
                does: "Does the same as a press on the row.",
            },
            {
                keys: ["A–Z"],
                does: "Moves to the item that starts with the typed letters.",
            },
        ],
        notes: [
            'It is a tree that reports open and selected items, so give it a "label".',
            "The tree is one Tab stop, and disabled items are skipped.",
        ],
    },
    typeset: {
        keys: [],
        notes: [
            "It only styles the content inside it, so use real headings, lists and alt text there.",
        ],
    },
    virtualizer: {
        keys: [
            {
                keys: [
                    "ArrowUp",
                    "ArrowDown",
                    "PageUp",
                    "PageDown",
                    "Home",
                    "End",
                ],
                does: "Scrolls the focused list.",
            },
        ],
        notes: [
            'The box takes focus, and is a region only when it has an "aria-label" or "aria-labelledby".',
            'Only the items near the view are in the page, so each one tells its position and the total count. Set your own "role" when the content is not a list.',
        ],
    },
    "visually-hidden": {
        keys: [],
        notes: [
            "The content is read by screen readers but not seen, and shows while something inside it has focus.",
        ],
    },
};
