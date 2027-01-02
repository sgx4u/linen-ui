"use client";

import { type JSX, useState } from "react";
import { KeyRoundIcon, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Empty,
    EmptyDescription,
    EmptyIcon,
    EmptyTitle,
} from "@/components/ui/empty";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

export function EmptyTableDemo(): JSX.Element {
    const [keys, setKeys] = useState<number[]>([]);

    return (
        <div className="w-full max-w-xl space-y-3">
            <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">Access keys</p>
                <Button
                    size="sm"
                    onClick={() => setKeys([...keys, (keys.at(-1) ?? 0) + 1])}
                >
                    <PlusIcon aria-hidden="true" />
                    New key
                </Button>
            </div>
            <Table aria-label="Access keys">
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Used for</TableHead>
                        <TableHead className="w-24">
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {keys.map((key) => (
                        <TableRow key={key}>
                            <TableCell>Key {key}</TableCell>
                            <TableCell>Docs website</TableCell>
                            <TableCell className="text-end">
                                <Button
                                    size="xs"
                                    variant="danger-ghost"
                                    aria-label={`Delete key ${key}`}
                                    onClick={() =>
                                        setKeys(
                                            keys.filter((item) => item !== key),
                                        )
                                    }
                                >
                                    Delete
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                    {keys.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3}>
                                <Empty className="p-3">
                                    <EmptyIcon className="text-muted-foreground">
                                        <KeyRoundIcon />
                                    </EmptyIcon>
                                    <EmptyTitle className="text-sm">
                                        No keys yet
                                    </EmptyTitle>
                                    <EmptyDescription>
                                        Make a key to let another app in.
                                    </EmptyDescription>
                                </Empty>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
