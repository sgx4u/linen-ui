import type { JSX } from "react";
import {
    ArrowRightIcon,
    CheckIcon,
    ClockIcon,
    ListChecksIcon,
    LoaderIcon,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Drawer,
    DrawerBody,
    DrawerContent,
    DrawerHeader,
} from "@/components/ui/drawer";
import { Image } from "@/components/ui/image";
import { Progress } from "@/components/ui/progress";
import { URLS } from "@/constants/url.constant";

const STEPS = [
    { name: "Install", note: "Dependencies from the lockfile", time: "14:02" },
    { name: "Lint", note: "ESLint and Prettier", time: "14:04" },
    { name: "Type check", note: "Every workspace", time: "14:07" },
    { name: "Unit tests", note: "Vitest in Node and Chromium", time: "14:10" },
    { name: "Build", note: "The library and the website", time: "14:15" },
    { name: "Preview", note: "A private address to look at", time: "14:19" },
    { name: "Review", note: "One approval is needed", time: "14:22" },
    { name: "Go live", note: "The website is updated", time: "14:30" },
];
const CURRENT = 3;

const SUMMARY = [
    { icon: LoaderIcon, name: "Running now", value: STEPS[CURRENT]!.name },
    {
        icon: ListChecksIcon,
        name: "Steps passed",
        value: `${CURRENT} of ${STEPS.length}`,
    },
    { icon: ClockIcon, name: "Goes live at", value: "14:30" },
];

const CHANGES = [
    { name: "Drawer", detail: "New examples" },
    { name: "Dialog", detail: "Opens in a section" },
    { name: "Calendar", detail: "Can start on Monday" },
];

export function DrawerSnapPointsDemo(): JSX.Element {
    return (
        <Drawer snapPoints={["244px", 0.6, 1]}>
            <div className="w-full max-w-md rounded-xl border p-6">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">
                        Publishing the website
                    </p>
                    <Badge variant="success-light">On track</Badge>
                </div>
                <Progress
                    label="Steps passed"
                    className="mbs-3"
                    size="sm"
                    value={CURRENT}
                    max={STEPS.length}
                />
                <div className="mbs-3 flex items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">
                        {STEPS[CURRENT]!.name} are running
                    </p>
                    <DialogTrigger variant="outline" size="sm">
                        Show the steps
                    </DialogTrigger>
                </div>
            </div>
            <DrawerContent>
                <DrawerHeader className="mx-auto w-full max-w-5xl flex-row items-start justify-between gap-2">
                    <div>
                        <DialogTitle>Publishing the website</DialogTitle>
                        <DialogDescription>
                            Drag the handle up for every step.
                        </DialogDescription>
                    </div>
                    <Badge variant="success-light">On track</Badge>
                </DrawerHeader>
                <DrawerBody>
                    <div className="mx-auto max-w-5xl">
                        <dl className="grid grid-cols-3 gap-2 mobile:gap-4">
                            {SUMMARY.map(({ icon: Icon, name, value }) => (
                                <div
                                    key={name}
                                    className="rounded-xl bg-muted-accent p-3"
                                >
                                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Icon
                                            className="size-4 max-mobile:hidden"
                                            aria-hidden="true"
                                        />
                                        {name}
                                    </dt>
                                    <dd className="mbs-1.5 text-sm font-semibold mobile:text-lg">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>

                        <div className="mbs-6 grid grid-cols-1 gap-6 tablet:grid-cols-[3fr_2fr]">
                            <ol>
                                {STEPS.map(({ name, note, time }, index) => (
                                    <li
                                        key={name}
                                        aria-current={
                                            index === CURRENT
                                                ? "step"
                                                : undefined
                                        }
                                        className="group relative flex gap-2 pb-4 last:pb-2"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={`absolute inset-s-3.5 top-7 bottom-0 w-px group-last:hidden ${index < CURRENT ? "bg-success" : "bg-border"}`}
                                        />
                                        <span
                                            aria-hidden="true"
                                            className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-medium ${index < CURRENT ? "bg-success text-success-foreground" : ""} ${index === CURRENT ? "bg-primary text-primary-foreground" : ""} ${index > CURRENT ? "border text-muted-foreground" : ""}`}
                                        >
                                            {index < CURRENT ? (
                                                <CheckIcon className="size-4" />
                                            ) : (
                                                index + 1
                                            )}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-medium">
                                                {name}
                                            </span>
                                            <span className="block text-xs text-muted-foreground">
                                                {note}
                                            </span>
                                        </span>
                                        <span className="text-sm text-muted-foreground tabular-nums">
                                            {time}
                                        </span>
                                    </li>
                                ))}
                            </ol>

                            <aside className="space-y-6">
                                <Link
                                    href="/"
                                    className="relative block overflow-hidden rounded-xl"
                                >
                                    <Image
                                        src={`${URLS.IMAGE_URLS.NATURE}/124.webp`}
                                        alt=""
                                        className="aspect-video w-full object-cover"
                                    />
                                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-linear-to-t from-dark to-transparent p-3 pbs-10 text-sm font-medium text-light">
                                        See the website as it is now
                                        <ArrowRightIcon
                                            className="size-4 rtl:-scale-x-100"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </Link>
                                <section>
                                    <h3 className="text-xs font-medium">
                                        What changes
                                    </h3>
                                    <ul className="mbs-1.5 space-y-2 text-sm">
                                        {CHANGES.map(({ name, detail }) => (
                                            <li
                                                key={name}
                                                className="flex justify-between gap-2"
                                            >
                                                {name}
                                                <span className="text-muted-foreground">
                                                    {detail}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            </aside>
                        </div>
                    </div>
                </DrawerBody>
            </DrawerContent>
        </Drawer>
    );
}
