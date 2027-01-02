"use client";

import type { JSX } from "react";
import {
    BellIcon,
    ChartColumnIcon,
    FileTextIcon,
    HomeIcon,
    ImageIcon,
    PlusIcon,
    SettingsIcon,
    UsersIcon,
} from "lucide-react";

import { IMAGES } from "@/constants/image.constant";

import { AvatarModule } from "@/components/ui/avatar-module";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart, PieChart, Sparkline } from "@/components/ui/chart";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import {
    Stats,
    StatsLabel,
    StatsTrend,
    StatsValue,
} from "@/components/ui/stats";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const LINKS = [
    { name: "Overview", icon: HomeIcon },
    { name: "Pages", icon: FileTextIcon },
    { name: "Pictures", icon: ImageIcon },
    { name: "Reports", icon: ChartColumnIcon },
    { name: "Team", icon: UsersIcon },
    { name: "Settings", icon: SettingsIcon },
];

const NUMBERS = [
    {
        label: "Readers",
        value: "1,284",
        change: "12%",
        color: "var(--primary)",
        values: [820, 910, 870, 990, 1040, 980, 1130, 1190, 1150, 1284],
    },
    {
        label: "Pages",
        value: "120",
        change: "8",
        color: "var(--secondary)",
        values: [96, 98, 101, 104, 104, 109, 112, 112, 117, 120],
    },
    {
        label: "Searches",
        value: "342",
        change: "5%",
        color: "var(--primary)",
        values: [290, 310, 284, 301, 322, 315, 330, 318, 326, 342],
    },
];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const READERS = [
    {
        name: "Guides",
        values: [96, 118, 124, 109, 98, 52, 61],
        color: "var(--primary)",
    },
    {
        name: "Examples",
        values: [71, 84, 92, 88, 76, 40, 47],
        color: "var(--secondary)",
    },
];

const STATUSES = [
    { name: "Published", value: 76, color: "var(--primary)" },
    { name: "In review", value: 18, color: "var(--secondary)" },
    { name: "Draft", value: 26, color: "var(--muted-dark)" },
];

const PAGES = [
    {
        title: "Installation",
        writer: "Docs Writer",
        image: IMAGES.USER[4],
        status: "Published",
        variant: "success-light",
        readers: "412",
    },
    {
        title: "Styling your theme",
        writer: "Theme Designer",
        image: IMAGES.USER[1],
        status: "In review",
        variant: "secondary-light",
        readers: "268",
    },
    {
        title: "Page templates",
        writer: "Page Builder",
        image: IMAGES.USER[3],
        status: "Draft",
        variant: "warn-light",
        readers: "0",
    },
] as const;

/** Renders the first screen of an app that manages a website. */
export function DashboardScreen(): JSX.Element {
    return (
        <SidebarProvider
            shortcut=""
            breakpoint={768}
            width="11rem"
            className="min-h-0"
        >
            <Sidebar label="Linen UI Docs" collapsible="icon">
                <SidebarHeader>
                    <span className="flex items-center gap-2 overflow-hidden p-1 text-sm font-semibold whitespace-nowrap">
                        <span
                            aria-hidden="true"
                            className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs text-primary-foreground"
                        >
                            S
                        </span>
                        Linen UI Docs
                    </span>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup label="Website">
                        <SidebarMenu>
                            {LINKS.map(({ name, icon: Icon }, index) => (
                                <SidebarMenuItem key={name}>
                                    <SidebarMenuButton
                                        tooltip={name}
                                        active={index === 0}
                                    >
                                        <Icon aria-hidden="true" />
                                        <span>{name}</span>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter>
                    <span className="flex items-center gap-2 overflow-hidden text-sm whitespace-nowrap">
                        <AvatarModule
                            name="Docs Writer"
                            src={IMAGES.USER[4]}
                            size="sm"
                        />
                        Docs Writer
                    </span>
                </SidebarFooter>
            </Sidebar>

            <SidebarInset>
                <header className="flex items-center gap-2 border-b p-3">
                    <SidebarTrigger />
                    <h3 className="flex-1 text-sm font-semibold">Overview</h3>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Notifications"
                        className="hidden @md:inline-flex"
                    >
                        <BellIcon aria-hidden="true" />
                    </Button>
                    <Button size="sm">
                        <PlusIcon aria-hidden="true" />
                        New page
                    </Button>
                </header>

                <div className="@container p-4">
                    <div className="grid grid-cols-1 gap-4 @lg:grid-cols-3">
                        {NUMBERS.map(
                            ({ label, value, change, color, values }) => (
                                <Stats
                                    key={label}
                                    className="rounded-xl border p-4"
                                >
                                    <StatsLabel>{label}</StatsLabel>
                                    <div className="flex flex-wrap items-center gap-x-2">
                                        <StatsValue className="tabular-nums">
                                            {value}
                                        </StatsValue>
                                        <StatsTrend trend="up">
                                            +{change}
                                        </StatsTrend>
                                    </div>
                                    <Sparkline
                                        label={`${label} over the last ten days`}
                                        kind="area"
                                        color={color}
                                        values={values}
                                        className="mbs-3 h-8 w-full"
                                    />
                                </Stats>
                            ),
                        )}

                        <div className="rounded-xl border p-4 @lg:col-span-3 @xl:col-span-2">
                            <BarChart
                                label="Readers this week"
                                labels={DAYS}
                                series={READERS}
                                height={220}
                            />
                        </div>
                        <div className="rounded-xl border p-4 @lg:col-span-3 @xl:col-span-1">
                            <PieChart
                                label="Pages by status"
                                items={STATUSES}
                                hole={0.68}
                                height={220}
                            >
                                <span className="text-2xl font-semibold">
                                    120
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    Pages
                                </span>
                            </PieChart>
                        </div>
                    </div>

                    <Table aria-label="Latest pages" className="mbs-6">
                        <TableHeader>
                            <TableRow>
                                <TableHead>Page</TableHead>
                                <TableHead className="hidden @lg:table-cell">
                                    Writer
                                </TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-end">
                                    Readers
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {PAGES.map((page) => (
                                <TableRow key={page.title}>
                                    <TableCell className="font-medium whitespace-nowrap">
                                        {page.title}
                                    </TableCell>
                                    <TableCell className="hidden @lg:table-cell">
                                        <span className="flex items-center gap-2 whitespace-nowrap">
                                            <AvatarModule
                                                name={page.writer}
                                                src={page.image}
                                                size="xs"
                                            />
                                            {page.writer}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={page.variant}
                                            className="whitespace-nowrap"
                                        >
                                            {page.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-end tabular-nums">
                                        {page.readers}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
