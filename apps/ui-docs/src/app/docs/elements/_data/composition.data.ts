/** How the parts of an element go inside each other. */
type CompositionType = {
    /**
     * One part on each line, set four spaces further in than the one it is in.
     * A name in small letters is not a component, but what an app puts there.
     */
    tree: string;
    /** What the tree alone does not say. */
    note?: string;
};

/** The trees of the elements, by the end of the address of their page. */
export const COMPOSITION: Record<string, CompositionType> = {
    accordion: {
        tree: `
Accordion
    AccordionItem
        AccordionTrigger
        AccordionContent
`,
    },
    "action-dial": {
        tree: `
ActionDial
    ActionDialTrigger
    ActionDialContent
        ActionDialItem
`,
    },
    agent: {
        note: "Every part of an Agent is a line of its own. Use the ones your reply needs, in any order.",
        tree: `
Agent
    AgentReasoning
    AgentPlan
    AgentSteps
    AgentTask
        AgentTool
    AgentSubagent
        AgentTool
    AgentTool
    AgentConfirmation
    AgentTerminal
    AgentStackTrace
    AgentTestResults
    AgentQueue
    AgentSources
`,
    },
    alert: {
        tree: `
Alert
    AlertIcon
    AlertContent
        AlertTitle
        AlertDescription
        AlertActions
            Button
    AlertClose
`,
    },
    "aspect-ratio": {
        tree: `
AspectRatio
    Image
`,
    },
    attachment: {
        tree: `
Attachment
    AttachmentMedia
        Image
    AttachmentContent
        AttachmentTitle
        AttachmentDescription
    AttachmentActions
        Button
`,
    },
    "auto-complete": {
        tree: `
AutoComplete
    AutoCompleteInput
    AutoCompleteContent
        AutoCompleteItem
        AutoCompleteGroup
            AutoCompleteGroupLabel
            AutoCompleteItem
`,
    },
    "auto-scroller": {
        tree: `
AutoScroller
    Message
`,
    },
    avatar: {
        tree: `
Avatar
    AvatarImage
    AvatarFallback
`,
    },
    backdrop: {
        note: "It covers what is behind it. Put what stays bright after it.",
        tree: `
FocusTrap
    Backdrop
    your content
`,
    },
    background: {
        note: 'Give the section the classes "relative isolate", and the Background "absolute inset-0 -z-10 min-h-0".',
        tree: `
your section
    Background
    your content
`,
    },
    badge: {
        tree: `
Badge
    icon
    words

Button
    Badge
`,
    },
    breadcrumb: {
        tree: `
Breadcrumb
    BreadcrumbItem
        BreadcrumbSeparator
        Link
`,
    },
    button: {
        tree: `
Button
    icon
    words
    Badge
    KeyboardShortcut
`,
    },
    "button-group": {
        tree: `
ButtonGroup
    Button
    ButtonGroupSeparator
    DropdownMenu
        DropdownMenuTrigger
        DropdownMenuContent
`,
    },
    calendar: {
        tree: `
Calendar
    CalendarMonth
        CalendarHeader
            CalendarPrevious
            CalendarMonthSelect
            CalendarYearSelect
            CalendarNext
        CalendarGrid
            CalendarDay

RangeCalendar
    CalendarMonths
`,
    },
    card: {
        tree: `
Card
    CardTitle
    CardDescription
    CardContent
    CardFooter
        Button
`,
    },
    carousel: {
        tree: `
Carousel
    CarouselContent
        CarouselItem
    CarouselArrows
    CarouselPrevious
    CarouselNext
    CarouselDots
    CarouselPlay
    CarouselThumbnails
`,
    },
    chart: {
        note: "Each chart draws its own axis, legend and tooltip. What you put in a round chart is in its middle.",
        tree: `
BarChart
LineChart
AreaChart
RadarChart
PieChart
    Text
RadialChart
    Text
Heatmap
CalendarHeatmap
Sparkline
`,
    },
    chat: {
        tree: `
Chat
    ChatHeader
    ChatMessages
        ChatEmpty
        ChatTurn
            Message
            Agent
            Checkpoint
        ConversationMarker
    ChatFooter
        PromptInput
`,
    },
    checkbox: {
        note: "It has a label of its own.",
        tree: `
Checkbox
`,
    },
    checkpoint: {
        tree: `
Chat
    ChatMessages
        ChatTurn
            Message
            Checkpoint
`,
    },
    "click-away-listener": {
        tree: `
ClickAwayListener
    your element
`,
    },
    "code-block": {
        note: "CodeBlock has both parts in it. Use them alone to build a block of your own.",
        tree: `
CodeBlock

your block
    CodeBlockControls
    CodeBlockArea
`,
    },
    "code-diff": {
        tree: `
CodeDiff
    Button
`,
    },
    collapsible: {
        tree: `
Collapsible
    CollapsibleTrigger
    CollapsibleContent
`,
    },
    "color-picker": {
        note: "ColorPickerFields has every field in it. Give it children to choose which ones show.",
        tree: `
ColorPicker
    ColorPickerTrigger
        ColorSwatch
    ColorPickerContent
        ColorPickerFields
            ColorPickerMode
            ColorPickerGradientBar
            ColorPickerArea
            ColorPickerHue
            ColorPickerAlpha
            ColorPickerFormat
            ColorPickerSwatches
            ColorPickerGradientFields

GradientPicker
    GradientPickerPreview
    GradientPickerType
    GradientPickerAngle
    GradientPickerStops
    GradientPickerAdd
`,
    },
    command: {
        tree: `
Command
    CommandInput
    CommandList
        CommandEmpty
        CommandGroup
            CommandGroupLabel
            CommandItem
                KeyboardShortcut
        CommandSeparator
        CommandItem
`,
    },
    "compare-slider": {
        tree: `
CompareSlider
    Image
    Image
`,
    },
    container: {
        tree: `
Container
    your page
`,
    },
    "context-menu": {
        note: "The items are those of the Dropdown Menu.",
        tree: `
ContextMenu
    ContextMenuTrigger
    ContextMenuContent
        DropdownMenuLabel
        DropdownMenuItem
        DropdownMenuCheckboxItem
        DropdownMenuRadioGroup
            DropdownMenuRadioItem
        DropdownMenuSeparator
        DropdownMenuSub
            DropdownMenuItem
`,
    },
    "conversation-marker": {
        tree: `
ConversationMarker
    ConversationMarkerIcon
    ConversationMarkerContent
`,
    },
    "data-table": {
        note: 'The parts are not inside each other. They share one "table", so you can put each where you like.',
        tree: `
DataTableSearch
DataTableFilter
DataTableFilters
DataTableColumns
DataTable
DataTablePages
`,
    },
    "date-time-picker": {
        note: "DatePicker and DateRangePicker have the same parts.",
        tree: `
DateTimePicker
    DatePickerTrigger
    DatePickerContent
        DatePickerInput
        DatePickerCalendar
        DatePickerTime
        DatePickerClear
        DatePickerClose
`,
    },
    "description-list": {
        tree: `
DescriptionList
    DescriptionListItem
        DescriptionListTerm
        DescriptionListDetails
`,
    },
    dialog: {
        tree: `
Dialog
    DialogTrigger
    DialogContent
        DialogTitle
        DialogDescription
        your content
        DialogClose
`,
    },
    "direction-provider": {
        tree: `
DirectionProvider
    your page
`,
    },
    drawer: {
        note: "The button, the title and the close button are those of the Dialog.",
        tree: `
Drawer
    DialogTrigger
    DrawerContent
        DrawerHeader
            DialogTitle
            DialogDescription
        DrawerBody
        DrawerFooter
            DialogClose
`,
    },
    "dropdown-menu": {
        tree: `
DropdownMenu
    DropdownMenuTrigger
    DropdownMenuContent
        DropdownMenuGroup
            DropdownMenuLabel
            DropdownMenuItem
                DropdownMenuShortcut
        DropdownMenuSeparator
        DropdownMenuCheckboxItem
        DropdownMenuRadioGroup
            DropdownMenuRadioItem
        DropdownMenuSub
            DropdownMenuItem
`,
    },
    "dual-listbox": {
        tree: `
DualListbox
    DualListboxPanel
        DualListboxHeading
        DualListboxList
    DualListboxActions
        DualListboxMoveAllToDestination
        DualListboxMoveToDestination
        DualListboxMoveToSource
        DualListboxMoveAllToSource
    DualListboxPanel
        DualListboxHeading
        DualListboxList
`,
    },
    "emoji-picker": {
        tree: `
EmojiPicker
    EmojiPickerSearch
    EmojiPickerGroups
    EmojiPickerList
    EmojiPickerPreview
`,
    },
    empty: {
        tree: `
Empty
    EmptyIcon
    EmptyTitle
    EmptyDescription
    EmptyActions
        Button
`,
    },
    "event-calendar": {
        note: "EventCalendarView draws the events. Use EventCalendarEvent to show one in another place inside the EventCalendar.",
        tree: `
EventCalendar
    EventCalendarHeader
        EventCalendarPrevious
        EventCalendarTitle
        EventCalendarNext
        EventCalendarToday
        EventCalendarViews
    EventCalendarView
`,
    },
    field: {
        tree: `
Field
    FieldLabel
    FieldControl
        Input
    FieldHint
    FieldError
`,
    },
    "file-input": {
        note: "The list is beside the field, so you can put it where you like.",
        tree: `
FileInput
    FileInputIcon
    FileInputTitle
    FileInputDescription

FileInputList
    FileInputItem
        FileInputRemove

ImageInput
    ImageInputDropzone
        ImageInputPreview
    ImageInputRemove
`,
    },
    "file-tree": {
        note: 'It draws the folders and the files from its "files".',
        tree: `
FileTree
`,
    },
    "floating-action-button": {
        tree: `
FloatingActionButton
    icon
    words
`,
    },
    "floating-window": {
        tree: `
FloatingWindow
    FloatingWindowTrigger
    FloatingWindowContent
        FloatingWindowHeader
            FloatingWindowTitle
            FloatingWindowMinimize
            FloatingWindowMaximize
            FloatingWindowClose
        FloatingWindowBody
`,
    },
    "focus-trap": {
        tree: `
FocusTrap
    your content
`,
    },
    form: {
        note: 'The names start with "form" and "field", because "useAppForm" gives them to you.',
        tree: `
form.AppForm
    form.Form
        form.AppField
            field.FormField
                Input
        form.FormSubmit
`,
    },
    gallery: {
        tree: `
Gallery
    GalleryItem

Lightbox
    LightboxContent
        LightboxHeader
            LightboxCounter
            LightboxClose
        LightboxFigure
            LightboxImage
            LightboxControls
                LightboxPrevious
                LightboxNext
            LightboxCaption
        LightboxThumbnails
`,
    },
    grid: {
        tree: `
Grid
    your items
`,
    },
    highlight: {
        note: 'Its words are in "text".',
        tree: `
Highlight
`,
    },
    "hover-card": {
        tree: `
HoverCard
    HoverCardTrigger
    HoverCardContent
`,
    },
    icon: {
        tree: `
Button
    Icon
    words
`,
    },
    image: {
        tree: `
AspectRatio
    Image
`,
    },
    "image-cropper": {
        tree: `
ImageCropper
    ImageCropperArea
    ImageCropperZoom
    ImageCropperRotation
    ImageCropperPreview
    ImageCropperReset
`,
    },
    indicators: {
        tree: `
Label
    words
    Indicators
`,
    },
    "inline-citation": {
        tree: `
Message
    MessageBody
        MessageContent
            words
            InlineCitation
`,
    },
    input: {
        tree: `
Field
    FieldLabel
    FieldControl
        Input
    FieldHint
    FieldError
`,
    },
    "input-group": {
        tree: `
InputGroup
    InputGroupAddon
        icon
        Button
    InputGroupInput

InputGroup
    InputGroupTextarea
    InputGroupAddon
`,
    },
    "input-otp": {
        note: 'It draws one box for each character, from its "maxLength".',
        tree: `
Field
    FieldLabel
    FieldControl
        InputOtp
`,
    },
    "json-viewer": {
        note: 'It draws the tree from its "value".',
        tree: `
JsonViewer
`,
    },
    kanban: {
        tree: `
Kanban
    KanbanColumn
        KanbanColumnHeader
        KanbanCards
            KanbanCard
`,
    },
    "keyboard-shortcut": {
        tree: `
Button
    words
    KeyboardShortcut
`,
    },
    label: {
        tree: `
Label
    words
    Indicators
`,
    },
    link: {
        tree: `
Link
    words
    icon
`,
    },
    list: {
        tree: `
List
    ListItem
        List
            ListItem
`,
    },
    loader: {
        tree: `
Button
    Loader
    words
`,
    },
    marquee: {
        tree: `
Marquee
    your items
`,
    },
    "media-player": {
        note: "MediaPlayer has every control in it. Give it MediaPlayerControls to choose which ones show.",
        tree: `
MediaPlayer
    MediaPlayerControls
        MediaPlayerPlay
        MediaPlayerSeek
        MediaPlayerTime
        MediaPlayerVolume
        MediaPlayerSpeed
        MediaPlayerCaptions
        MediaPlayerPictureInPicture
        MediaPlayerFullscreen
`,
    },
    mention: {
        note: "It goes around the field you write in.",
        tree: `
Mention
    Textarea

PromptInput
    Mention
        PromptInputText
`,
    },
    menubar: {
        note: "The items are those of the Dropdown Menu.",
        tree: `
Menubar
    MenubarMenu
        MenubarTrigger
        MenubarContent
            DropdownMenuItem
            DropdownMenuSeparator
            DropdownMenuSub
                DropdownMenuItem
`,
    },
    message: {
        tree: `
Message
    MessageAvatar
        Avatar
    MessageBody
        MessageName
        MessageContent
        MessageFooter
            MessageCopy
            MessageAction
`,
    },
    "navigation-menu": {
        tree: `
NavigationMenu
    NavigationMenuList
        NavigationMenuItem
            NavigationMenuLink
        NavigationMenuItem
            NavigationMenuTrigger
            NavigationMenuContent
                NavigationMenuColumns
                    NavigationMenuGroup
                        NavigationMenuLink
                            NavigationMenuIcon
                            NavigationMenuTitle
                            NavigationMenuDescription
                    NavigationMenuCard
                        NavigationMenuCardMedia
                        NavigationMenuTitle
                        NavigationMenuDescription
                    NavigationMenuPreviews
                        NavigationMenuPreview
                NavigationMenuFooter
                    NavigationMenuLink
`,
    },
    "number-input": {
        tree: `
Field
    FieldLabel
    FieldControl
        NumberInput
`,
    },
    "number-ticker": {
        tree: `
Stats
    StatsLabel
    StatsValue
        NumberTicker
`,
    },
    "overflow-list": {
        tree: `
OverflowList
    your items
`,
    },
    pagination: {
        note: "PaginationPages draws the numbers for you. Use PaginationLink to write them yourself.",
        tree: `
Pagination
    PaginationContent
        PaginationItem
            PaginationPrevious
        PaginationPages
        PaginationItem
            PaginationLink
        PaginationItem
            PaginationEllipsis
        PaginationItem
            PaginationNext
        PaginationItem
            PaginationJump
`,
    },
    "phone-input": {
        tree: `
Field
    FieldLabel
    FieldControl
        PhoneInput
`,
    },
    popover: {
        tree: `
Popover
    PopoverTrigger
    PopoverContent
        PopoverTitle
        PopoverDescription
        your content
        PopoverClose
`,
    },
    portal: {
        tree: `
Portal
    your content
`,
    },
    progress: {
        tree: `
Progress
`,
    },
    "prompt-input": {
        tree: `
PromptInput
    PromptInputFiles
    PromptInputText
    PromptInputActions
        PromptInputAttach
        PromptInputSend
`,
    },
    "qr-code": {
        tree: `
QrCode
    Image
`,
    },
    questionnaire: {
        tree: `
Questionnaire
    QuestionnaireProgress
    QuestionnaireItem
        QuestionnaireTitle
        QuestionnaireDescription
        QuestionnaireOptions
            QuestionnaireOption
            QuestionnaireInput
    QuestionnaireNavigation
        QuestionnairePrevious
        QuestionnaireSkip
        QuestionnaireNext
`,
    },
    radio: {
        note: "For a group of choices, the Radio Group does this for you.",
        tree: `
Label
    Radio
    words
`,
    },
    "radio-group": {
        tree: `
RadioGroup
    RadioGroupItem

RadioGroup
    RadioGroupCard
`,
    },
    rating: {
        tree: `
Rating
`,
    },
    "relative-time": {
        tree: `
RelativeTime
`,
    },
    resizable: {
        tree: `
Resizable
    ResizablePanel
    ResizableHandle
    ResizablePanel
`,
    },
    reveal: {
        tree: `
Reveal
    your content
`,
    },
    "scroll-area": {
        tree: `
ScrollArea
    your content
`,
    },
    "scroll-hint": {
        tree: `
ScrollHint
    your content
`,
    },
    select: {
        tree: `
Select
    SelectTrigger
        SelectValue
    SelectContent
        SelectEmpty
        SelectGroup
            SelectGroupLabel
            SelectItem
        SelectItem
`,
    },
    "selection-area": {
        tree: `
SelectionArea
    SelectionAreaItem
`,
    },
    separator: {
        tree: `
Separator
`,
    },
    sheet: {
        note: "The button, the title and the close button are those of the Dialog.",
        tree: `
Sheet
    DialogTrigger
    SheetContent
        DialogTitle
        DialogDescription
        your content
        DialogClose
`,
    },
    sidebar: {
        tree: `
SidebarProvider
    Sidebar
        SidebarHeader
        SidebarContent
            SidebarGroup
                SidebarGroupLabel
                SidebarGroupAction
                SidebarMenu
                    SidebarMenuItem
                        SidebarMenuButton
                        SidebarMenuAction
                        SidebarMenuBadge
                    SidebarMenuItem
                        Collapsible
                            SidebarMenuButton
                                CollapsibleTrigger
                            CollapsibleContent
                                SidebarMenuSub
                                    SidebarMenuSubItem
                                        SidebarMenuSubButton
                    SidebarMenuItem
                        SidebarMenuSkeleton
        SidebarFooter
        SidebarRail
    SidebarInset
        SidebarTrigger
        your page
`,
    },
    "signature-pad": {
        tree: `
SignaturePad
    SignaturePadArea
    SignaturePadUndo
    SignaturePadClear
`,
    },
    skeleton: {
        note: 'Alone it is a gray box. Around your content it shows until "loading" is off.',
        tree: `
Skeleton

Skeleton
    your content
`,
    },
    slider: {
        tree: `
Slider
`,
    },
    slot: {
        tree: `
Slot
    your element
`,
    },
    "smooth-scroll": {
        tree: `
SmoothScroll
    your content
`,
    },
    sortable: {
        tree: `
Sortable
    SortableItem
        SortableHandle

SortableGroup
    Sortable
        SortableItem
`,
    },
    stack: {
        tree: `
Stack
    your items
`,
    },
    stats: {
        tree: `
Stats
    StatsLabel
    StatsValue
    StatsTrend
    StatsHelper
`,
    },
    stepper: {
        note: "Use a StepTrigger in place of the StepIndicator when a press goes to the step.",
        tree: `
Stepper
    Step
        StepRail
            StepIndicator
            StepSeparator
        StepContent
            StepTitle
            StepDescription
`,
    },
    "sticky-box": {
        tree: `
your scroll area
    StickyBox
        your content
`,
    },
    switch: {
        note: "It has a label of its own. In a Field, the label, the hint and the error are beside it.",
        tree: `
Switch

Field
    FieldLabel
    FieldControl
        Switch
`,
    },
    table: {
        tree: `
Table
    TableCaption
    TableHeader
        TableRow
            TableHead
    TableBody
        TableRow
            TableCell
    TableFooter
        TableRow
            TableCell
`,
    },
    "table-of-contents": {
        note: "It finds the headings of the page itself.",
        tree: `
TableOfContents
`,
    },
    tabs: {
        tree: `
Tabs
    TabList
        Tab
    TabPanel
`,
    },
    "tags-input": {
        tree: `
Field
    FieldLabel
    FieldControl
        TagsInput
`,
    },
    text: {
        tree: `
Text
    words
    TextFormat
`,
    },
    "text-animate": {
        tree: `
TextAnimate
`,
    },
    "text-format": {
        tree: `
Text
    words
    TextFormat
`,
    },
    textarea: {
        tree: `
Field
    FieldLabel
    FieldControl
        Textarea
    FieldHint
    FieldError
`,
    },
    "time-picker": {
        tree: `
TimePicker
    TimePickerInput
    TimePickerContent
        TimePickerColumns

TimePicker
    TimePickerTrigger
    TimePickerContent
        TimePickerStepper
`,
    },
    timeline: {
        tree: `
Timeline
    TimelineItem
        TimelineStep
        TimelineConnector
        TimelineContent
`,
    },
    timer: {
        tree: `
Timer
`,
    },
    toast: {
        note: 'Put one Toaster in the layout of your app. "toasts.add" then shows a message from anywhere.',
        tree: `
your layout
    Toaster

Toast
    ToastIcon
    ToastContent
        ToastTitle
        ToastDescription
        ToastAction
    ToastClose
`,
    },
    toggle: {
        tree: `
Toggle
    icon
    words
`,
    },
    "toggle-group": {
        tree: `
ToggleGroup
    ToggleGroupItem
`,
    },
    toolbar: {
        tree: `
Toolbar
    ToolbarGroup
        Button
    ToolbarSeparator
    ToggleGroup
        ToggleGroupItem

ActionBar
    ActionBarCount
    ToolbarSeparator
    Button
    ActionBarClose
`,
    },
    tooltip: {
        tree: `
Tooltip
    TooltipTrigger
    TooltipContent
`,
    },
    tour: {
        tree: `
Tour
    TourContent
        TourBody
            TourProgress
            TourTitle
            TourDescription
        TourActions
            TourSkip
            TourPrevious
            TourNext
`,
    },
    trace: {
        note: "A line that opens has a TraceTrigger, and one that does not has a TraceLine or a TraceLink.",
        tree: `
Trace
    TraceItem
        TraceLine
            TraceIcon
            TraceTitle
            TraceDescription
    TraceItem
        TraceTrigger
            TraceIcon
            TraceTitle
        TraceContent
    TraceItem
        TraceLink
            TraceTitle
`,
    },
    "tree-view": {
        tree: `
TreeView
    TreeItem
        TreeItemTrigger
        TreeItemContent
            TreeItem
                TreeItemTrigger
`,
    },
    typeset: {
        tree: `
Typeset
    your HTML
`,
    },
    virtualizer: {
        tree: `
Virtualizer
    your items
`,
    },
    "visually-hidden": {
        tree: `
Button
    icon
    VisuallyHidden
`,
    },
};
