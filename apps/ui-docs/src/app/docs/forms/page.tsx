import type { JSX } from "react";

import { createMetadata } from "@/app/seo";
import { loadCode } from "@/app/docs/_utils/load-code.util";
import { getLibraryCommands } from "@/app/docs/_utils/package-commands.util";

import { PageHeader } from "../_components/PageHeader";
import { CommandTabs } from "@/app/_components/site/CommandTabs";
import { SiteLink } from "@/app/_components/site/SiteLink";
import { SiteText } from "@/app/_components/site/SiteText";
import { List, ListItem } from "@/components/ui/list";
import { Example } from "../elements/[name]/_components/Example";
import { Demo } from "../elements/_data/Demo";
import { SectionPattern } from "../_components/PagePattern";

const FOLDER = "src/app/docs/elements/_data";

export const metadata = createMetadata(
    "Forms",
    "Pick the right way to build a form, check what is typed, and show mistakes that people can fix.",
);

/** Renders the page about building a form. */
export default function FormsPage(): JSX.Element {
    return (
        <div>
            <PageHeader page={{ path: "/docs/forms", title: 'guide "Forms"' }}>
                <SiteText id="forms" as="heading" data-quick-link="true">
                    Forms
                </SiteText>
                <SiteText className="mbs-2 text-muted-foreground">
                    Three pieces make a form: a{" "}
                    <SiteLink href="/docs/elements/form">Form</SiteLink> that
                    sends it, a{" "}
                    <SiteLink href="/docs/elements/field">Field</SiteLink>{" "}
                    around each question, and the control that takes the answer.
                </SiteText>
            </PageHeader>
            <CommandTabs
                label="Command that adds the components of a form"
                commands={getLibraryCommands("add form field input")}
            />

            <div
                id="simple-form"
                data-quick-link="true"
                className="mbs-12 laptop:mbs-16"
            >
                <Example
                    title="A simple form"
                    level={2}
                    code={loadCode(`${FOLDER}/form/FormPlainDemo.tsx`)}
                    demo={{ element: "form", file: "FormPlainDemo.tsx" }}
                >
                    <Demo element="form" file="FormPlainDemo.tsx" />
                </Example>
            </div>
            <SiteText className="mbs-3 text-muted-foreground">
                For one or two questions, use the Form alone and read the
                answers when it is sent. Every control has a &quot;name&quot;,
                so nothing else is needed.
            </SiteText>

            <div
                id="a-field"
                data-quick-link="true"
                className="mbs-12 laptop:mbs-16"
            >
                <Example
                    title="A field"
                    level={2}
                    code={loadCode(`${FOLDER}/field/FieldDefaultDemo.tsx`)}
                    demo={{ element: "field", file: "FieldDefaultDemo.tsx" }}
                >
                    <Demo element="field" file="FieldDefaultDemo.tsx" />
                </Example>
            </div>
            <SiteText className="mbs-3 text-muted-foreground">
                A Field ties the label, the hint and the error to the control,
                so a screen reader says them together. An error marks the
                control by itself.
            </SiteText>

            <SectionPattern place={1} />
            <div
                id="form-with-state"
                data-quick-link="true"
                className="mbs-12 laptop:mbs-16"
            >
                <Example
                    title="A form that keeps its state"
                    level={2}
                    code={loadCode(`${FOLDER}/form/FormDefaultDemo.tsx`)}
                    demo={{ element: "form", file: "FormDefaultDemo.tsx" }}
                >
                    <Demo element="form" file="FormDefaultDemo.tsx" />
                </Example>
            </div>
            <SiteText className="mbs-3 text-muted-foreground">
                When answers depend on each other, or the form is long, use
                &quot;useAppForm&quot;. It keeps the values, runs the checks and
                blocks the button while it sends. It is made with TanStack Form,
                and the command installs that for you.
            </SiteText>

            <div
                id="checks"
                data-quick-link="true"
                className="mbs-12 laptop:mbs-16"
            >
                <Example
                    title="Checks"
                    level={2}
                    code={loadCode(`${FOLDER}/form/FormValidationDemo.tsx`)}
                    demo={{ element: "form", file: "FormValidationDemo.tsx" }}
                >
                    <Demo element="form" file="FormValidationDemo.tsx" />
                </Example>
            </div>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    Check when the form is sent, then again on every change, so
                    a mistake goes away as soon as it is fixed.
                </ListItem>
                <ListItem>
                    Say how to fix it. &quot;Type a full address, such as
                    docs@example.com&quot; helps more than &quot;Invalid
                    email&quot;.
                </ListItem>
                <ListItem>
                    Leave the send button on. A button that is off does not say
                    what is missing.
                </ListItem>
                <ListItem>
                    Check again on your server. What runs in a browser can be
                    skipped.
                </ListItem>
            </List>

            <SiteText
                id="controls"
                as="title"
                className="mbs-12 laptop:mbs-16"
                data-quick-link="true"
            >
                Which control
            </SiteText>
            <List className="ms-4 mbs-3 space-y-2">
                <ListItem>
                    One of a few, all in view:{" "}
                    <SiteLink href="/docs/elements/radio-group">
                        Radio Group
                    </SiteLink>
                    .
                </ListItem>
                <ListItem>
                    One of many:{" "}
                    <SiteLink href="/docs/elements/select">Select</SiteLink>, or{" "}
                    <SiteLink href="/docs/elements/auto-complete">
                        Auto Complete
                    </SiteLink>{" "}
                    when typing is faster.
                </ListItem>
                <ListItem>
                    Yes or no that waits for the send button:{" "}
                    <SiteLink href="/docs/elements/checkbox">Checkbox</SiteLink>
                    . One that works right away:{" "}
                    <SiteLink href="/docs/elements/switch">Switch</SiteLink>.
                </ListItem>
                <ListItem>
                    A day, a range of days or a day with a time:{" "}
                    <span className="whitespace-nowrap">
                        <SiteLink href="/docs/elements/date-time-picker">
                            Date Time Picker
                        </SiteLink>
                        .
                    </span>{" "}
                    A time alone:{" "}
                    <span className="whitespace-nowrap">
                        <SiteLink href="/docs/elements/time-picker">
                            Time Picker
                        </SiteLink>
                        .
                    </span>
                </ListItem>
                <ListItem>
                    Files:{" "}
                    <span className="whitespace-nowrap">
                        <SiteLink href="/docs/elements/file-input">
                            File Input
                        </SiteLink>
                        .
                    </span>
                </ListItem>
            </List>
        </div>
    );
}
