"use client";

import { type JSX, useState } from "react";
import { CircleCheckIcon } from "lucide-react";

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
    DrawerFooter,
    DrawerHeader,
} from "@/components/ui/drawer";
import { Image } from "@/components/ui/image";
import { Progress } from "@/components/ui/progress";
import { URLS } from "@/constants/url.constant";

const PARTS = [
    {
        title: "Before you start",
        about: "Agree on the idea first, so no work is lost.",
        picture: 115,
        rules: [
            {
                name: "Open an issue",
                text: "Say what you want to change and why. A small fix can go straight to a pull request.",
            },
            {
                name: "Fork the repository",
                text: "Make a branch from develop. Use one branch for one change.",
            },
            {
                name: "Install it",
                text: "Run pnpm install. It also adds the commit hooks.",
            },
        ],
    },
    {
        title: "While you build",
        about: "Small code is easy to read and easy to change.",
        picture: 141,
        rules: [
            {
                name: "Keep it small",
                text: "The types are the contract, so skip runtime checks on them.",
            },
            {
                name: "Write the tests",
                text: "Test the behavior you changed. The coverage limits stay where they are.",
            },
            {
                name: "Use the keyboard",
                text: "Every component works without a mouse. Check the focus and right-to-left too.",
            },
            {
                name: "Describe it",
                text: "The JSDoc of a function is its documentation. Keep it short and give an example.",
            },
        ],
    },
    {
        title: "When you are done",
        about: "Make it easy for someone else to check.",
        picture: 131,
        rules: [
            {
                name: "Run the checks",
                text: "pnpm check must pass. The pull request runs the same checks.",
            },
            {
                name: "Write a clear commit",
                text: "Use Conventional Commits. The hooks check the message for you.",
            },
            {
                name: "Ask for a review",
                text: "Say what changed and how you tested it. It is merged as one commit.",
            },
        ],
    },
];

export function DrawerScrollableDemo(): JSX.Element {
    const [agreed, setAgreed] = useState(false);
    const [read, setRead] = useState(0);
    const [opening, setOpening] = useState(0);

    return (
        <Drawer
            onOpenChange={(open) => {
                if (!open) return;

                setRead(0);
                setOpening(opening + 1);
            }}
        >
            <div className="flex w-full max-w-md items-center gap-2 rounded-xl border p-3">
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">Contributing rules</p>
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {agreed && (
                            <CircleCheckIcon
                                className="size-3.5 text-success-dark"
                                aria-hidden="true"
                            />
                        )}
                        {agreed ? "You agreed" : "Read them before you start"}
                    </p>
                </div>
                <DialogTrigger variant="outline" size="sm">
                    {agreed ? "Read again" : "Read the rules"}
                </DialogTrigger>
            </div>
            <DrawerContent className="tablet:max-h-128">
                <DrawerHeader className="mx-auto w-full max-w-5xl">
                    <DialogTitle>Contributing rules</DialogTitle>
                    <DialogDescription>
                        For your first pull request to linen-ui
                    </DialogDescription>
                    <Progress
                        label="How far you have read"
                        className="mbs-3"
                        size="sm"
                        value={read}
                    />
                </DrawerHeader>
                <DrawerBody
                    // A new key, so it starts at the top each time it opens.
                    key={opening}
                    onScroll={({ currentTarget: body }) =>
                        setRead(
                            Math.round(
                                (body.scrollTop /
                                    (body.scrollHeight - body.clientHeight)) *
                                    100,
                            ),
                        )
                    }
                >
                    <div className="mx-auto max-w-5xl space-y-8 pbe-4">
                        {PARTS.map(({ title, about, picture, rules }) => (
                            <section
                                key={title}
                                className="grid grid-cols-1 gap-6 tablet:grid-cols-[2fr_3fr]"
                            >
                                <div className="relative self-start overflow-hidden rounded-xl tablet:sticky tablet:top-0">
                                    <Image
                                        src={`${URLS.IMAGE_URLS.NATURE}/${picture}.webp`}
                                        alt=""
                                        className="h-40 w-full object-cover tablet:h-56"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-dark to-transparent p-3 pbs-14 text-light">
                                        <h3 className="text-sm font-semibold">
                                            {title}
                                        </h3>
                                        <p className="text-sm">{about}</p>
                                    </div>
                                </div>
                                <ol className="space-y-4">
                                    {rules.map(({ name, text }, index) => (
                                        <li key={name} className="flex gap-2">
                                            <span
                                                aria-hidden="true"
                                                className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted-accent text-xs font-medium"
                                            >
                                                {index + 1}
                                            </span>
                                            <div>
                                                <h4 className="text-sm leading-7 font-medium">
                                                    {name}
                                                </h4>
                                                <p className="text-sm text-muted-foreground">
                                                    {text}
                                                </p>
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            </section>
                        ))}
                    </div>
                </DrawerBody>
                <DrawerFooter className="mx-auto w-full max-w-5xl mobile:flex-row mobile:justify-end">
                    <DialogClose
                        variant="outline"
                        className="max-mobile:order-last"
                    >
                        Read it later
                    </DialogClose>
                    <DialogClose onClick={() => setAgreed(true)}>
                        I agree
                    </DialogClose>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>
    );
}
