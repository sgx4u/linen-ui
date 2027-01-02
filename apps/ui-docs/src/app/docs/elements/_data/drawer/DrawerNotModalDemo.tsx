"use client";

import { type JSX, useState } from "react";
import { ArrowRightIcon, CopyIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    DialogClose,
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
import { toasts } from "@/components/ui/toast";
import { URLS } from "@/constants/url.constant";

const STEPS = [
    {
        name: "Set up your project",
        text: "It adds the theme and the settings file.",
        command: "npx linen-ui@latest init",
    },
    {
        name: "Add your first component",
        text: "Its files go into your components folder.",
        command: "npx linen-ui@latest add button",
    },
    {
        name: "Make the colors yours",
        text: "Change the variables in your globals.css.",
        href: "/docs/styling",
        link: "How styling works",
    },
    {
        name: "Choose what to add next",
        text: "Every component comes with examples to copy.",
        href: "/docs/components",
        link: "See the components",
    },
];

export function DrawerNotModalDemo(): JSX.Element {
    const [done, setDone] = useState([STEPS[0]!.name]);

    return (
        <Drawer modal={false}>
            <div className="flex w-full max-w-md items-center gap-2 rounded-xl border p-3">
                <Image
                    src={`${URLS.IMAGE_URLS.NATURE}/97.webp`}
                    alt=""
                    className="size-14 shrink-0 rounded-md object-cover"
                />
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">Setup guide</p>
                    <p className="truncate text-xs text-muted-foreground">
                        {done.length} of {STEPS.length} done
                    </p>
                </div>
                <DialogTrigger variant="outline" size="sm">
                    Open the guide
                </DialogTrigger>
            </div>
            <DrawerContent side="right">
                <DrawerHeader className="relative pe-10">
                    <DialogTitle>Setup guide</DialogTitle>
                    <DialogDescription>
                        The page behind still scrolls.
                    </DialogDescription>
                    <DialogClose
                        variant="ghost"
                        size="icon-sm"
                        className="absolute inset-e-0 top-0"
                    />
                </DrawerHeader>
                <DrawerBody>
                    <div className="relative overflow-hidden rounded-xl">
                        <Image
                            src={`${URLS.IMAGE_URLS.NATURE}/97.webp`}
                            alt=""
                            className="h-36 w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 pbs-12 text-light">
                            <p className="text-sm font-semibold">
                                {done.length === STEPS.length
                                    ? "You are ready to build"
                                    : "From nothing to your first page"}
                            </p>
                        </div>
                    </div>
                    <Progress
                        className="mbs-3"
                        size="sm"
                        label="Steps done"
                        value={done.length}
                        max={STEPS.length}
                    />
                    <ol className="mbs-3 divide-y">
                        {STEPS.map(({ name, text, command, href, link }) => (
                            <li key={name} className="py-3">
                                <Checkbox
                                    label={name}
                                    checked={done.includes(name)}
                                    onCheckedChange={(checked) =>
                                        setDone(
                                            checked
                                                ? [...done, name]
                                                : done.filter(
                                                      (item) => item !== name,
                                                  ),
                                        )
                                    }
                                />
                                <div className="ps-7">
                                    <p className="text-xs text-muted-foreground">
                                        {text}
                                    </p>
                                    {command && (
                                        <div className="mbs-3 flex items-center gap-2 rounded-md bg-muted-accent ps-3">
                                            <code className="min-w-0 flex-1 py-2 font-mono text-xs wrap-break-word">
                                                {command}
                                            </code>
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                aria-label={`Copy: ${command}`}
                                                onClick={() => {
                                                    void navigator.clipboard
                                                        .writeText(command)
                                                        .then(() => {
                                                            toasts.add({
                                                                title: "Command copied",
                                                                status: "success",
                                                            });
                                                        });
                                                }}
                                            >
                                                <CopyIcon aria-hidden="true" />
                                            </Button>
                                        </div>
                                    )}
                                    {href && (
                                        <Link
                                            href={href}
                                            className="mbs-2 inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                                        >
                                            {link}
                                            <ArrowRightIcon
                                                className="size-3.5 rtl:-scale-x-100"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ol>
                </DrawerBody>
            </DrawerContent>
        </Drawer>
    );
}
