"use client";

import { type JSX, useState } from "react";
import NextLink from "next/link";
import { HeartIcon, PlusIcon, TrashIcon } from "lucide-react";

import {
    Alert,
    AlertContent,
    AlertDescription,
    AlertIcon,
    AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarModule } from "@/components/ui/calendar-module";
import { CardModule } from "@/components/ui/card-module";
import { AreaChart } from "@/components/ui/chart";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldModule } from "@/components/ui/field-module";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { Progress } from "@/components/ui/progress";
import { SelectModule } from "@/components/ui/select-module";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { TabsModule } from "@/components/ui/tabs-module";
import { BrowserOnly } from "../../_components/BrowserOnly";

const TABS = [
    {
        value: "colors",
        label: "Colors",
        content: "Every component takes its colors from the same few names.",
    },
    {
        value: "corners",
        label: "Corners",
        content: "One value rounds the buttons, the fields and the cards.",
    },
    {
        value: "font",
        label: "Font",
        content: "Use the font of your project, or one that every device has.",
    },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

const PAGES = [
    {
        name: "Guides",
        values: [32, 41, 38, 52, 60, 71],
        color: "var(--primary)",
    },
    {
        name: "Examples",
        values: [18, 24, 31, 29, 40, 44],
        color: "var(--secondary)",
    },
];

/** Renders real components, which wear the theme the page has. */
export function ThemePreview(): JSX.Element {
    const [progress, setProgress] = useState(60);

    return (
        <div className="@container min-w-0">
            <div className="grid items-start gap-4 @lg:grid-cols-2">
                <CardModule
                    title="New project"
                    titleProps={{ level: 2 }}
                    description="You can change all of this later."
                    footer={
                        <div className="flex w-full flex-wrap justify-end gap-2">
                            <Button variant="ghost">Cancel</Button>
                            <Button>Create</Button>
                        </div>
                    }
                >
                    <div className="grid gap-4">
                        <FieldModule label="Name">
                            <Input defaultValue="Linen UI Docs" />
                        </FieldModule>
                        <SelectModule
                            label="Template"
                            defaultValue="docs"
                            options={[
                                { value: "docs", label: "Documentation" },
                                { value: "blog", label: "Blog" },
                                { value: "portfolio", label: "Portfolio" },
                            ]}
                        />
                        <Switch label="Publish right away" defaultChecked />
                    </div>
                </CardModule>

                <div className="grid gap-4">
                    <div className="flex flex-wrap gap-2">
                        <Button>
                            <PlusIcon aria-hidden="true" />
                            Add
                        </Button>
                        <Button variant="secondary">Preview</Button>
                        <Button variant="outline">Share</Button>
                        <Button variant="primary-light">Edit</Button>
                        <Button variant="secondary-light">
                            <HeartIcon aria-hidden="true" />
                            Save
                        </Button>
                        <Button variant="danger-ghost">
                            <TrashIcon aria-hidden="true" />
                            Delete
                        </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Badge>New</Badge>
                        <Badge variant="secondary">Popular</Badge>
                        <Badge variant="success">Live</Badge>
                        <Badge variant="warn">Draft</Badge>
                        <Badge variant="danger">Failed</Badge>
                    </div>
                    <Alert status="info">
                        <AlertIcon />
                        <AlertContent>
                            <AlertTitle>Try light and dark</AlertTitle>
                            <AlertDescription>
                                A theme has colors for both.
                            </AlertDescription>
                        </AlertContent>
                    </Alert>
                    <TabsModule label="Parts of a theme" items={TABS} />
                </div>

                <div className="flex min-h-80 justify-center rounded-xl border p-6">
                    <BrowserOnly>
                        <CalendarModule label="Release day" />
                    </BrowserOnly>
                </div>

                <div className="grid gap-4 rounded-xl border p-6">
                    <div className="grid gap-2">
                        <p className="flex justify-between text-sm">
                            Building your pages
                            <span className="text-muted-foreground">
                                {progress}%
                            </span>
                        </p>
                        <Progress
                            label="Building your pages"
                            value={progress}
                        />
                    </div>
                    <Slider
                        label="Move the bar"
                        value={progress}
                        onValueChange={(value) => setProgress(Number(value))}
                    />
                    <div className="grid gap-3">
                        <Checkbox label="Keep my changes" defaultChecked />
                        <Checkbox label="Ask before an update" />
                    </div>
                    <Link asChild variant="inline" className="w-fit text-sm">
                        <NextLink href="/docs/components">
                            See every component
                        </NextLink>
                    </Link>
                </div>

                <div className="rounded-xl border p-6 @lg:col-span-2">
                    <AreaChart
                        label="Pages built each month"
                        labels={MONTHS}
                        series={PAGES}
                        height={220}
                    />
                </div>
            </div>
        </div>
    );
}
