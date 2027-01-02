"use client";

import { type JSX, useState } from "react";
import { CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react";

import { Button, type ButtonPropsType } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

const CONFIRMATIONS = [
    {
        trigger: "Info",
        variant: "secondary",
        icon: (
            <Info className="size-5 text-secondary-dark" aria-hidden="true" />
        ),
        title: "New project ready",
        description: "Your app is set up. You can add components at any time.",
        confirm: "Confirm",
    },
    {
        trigger: "Success",
        variant: "success",
        icon: (
            <CircleCheck
                className="size-5 text-success-dark"
                aria-hidden="true"
            />
        ),
        title: "Components added",
        description: "Button, Card and Dialog are now in your app.",
        confirm: "Confirm",
    },
    {
        trigger: "Warn",
        variant: "warn",
        icon: (
            <TriangleAlert
                className="size-5 text-warn-dark"
                aria-hidden="true"
            />
        ),
        title: "Unsaved theme",
        description: "Your colors are not saved. Continue without saving?",
        confirm: "Confirm",
    },
    {
        trigger: "Danger",
        variant: "danger",
        icon: (
            <OctagonAlert
                className="size-5 text-danger-dark"
                aria-hidden="true"
            />
        ),
        title: "Remove this component?",
        description: "Its files will be permanently deleted from your app, with your changes to them.",
        confirm: "Remove",
    },
] as const;

type ConfirmationPropsType = (typeof CONFIRMATIONS)[number];

function Confirmation({
    trigger,
    variant,
    icon,
    title,
    description,
    confirm,
}: ConfirmationPropsType): JSX.Element {
    const [open, setOpen] = useState(false);
    const look: ButtonPropsType["variant"] = variant;
    const close = (): void => setOpen(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger variant={look}>{trigger}</DialogTrigger>
            {/* Only the buttons of an alert dialog close it: Escape and a press outside do not. */}
            <DialogContent role="alertdialog" size="sm">
                <div className="flex items-center gap-1.5">
                    {icon}
                    <DialogTitle>{title}</DialogTitle>
                </div>
                <DialogDescription>{description}</DialogDescription>
                <div className="mbs-3 flex flex-wrap items-center justify-end gap-2">
                    <Button variant="ghost" onClick={close}>
                        Cancel
                    </Button>
                    <Button variant={look} onClick={close}>
                        {confirm}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export function DialogConfirmationDemo(): JSX.Element {
    return (
        <div className="flex flex-wrap items-center justify-center gap-2">
            {CONFIRMATIONS.map((confirmation) => (
                <Confirmation key={confirmation.trigger} {...confirmation} />
            ))}
        </div>
    );
}
