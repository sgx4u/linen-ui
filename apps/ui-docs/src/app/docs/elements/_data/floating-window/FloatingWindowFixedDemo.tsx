"use client";

import type { JSX } from "react";
import { Keyboard } from "lucide-react";

import {
    FloatingWindow,
    FloatingWindowBody,
    FloatingWindowClose,
    FloatingWindowContent,
    FloatingWindowHeader,
    FloatingWindowTitle,
    FloatingWindowTrigger,
} from "@/components/ui/floating-window";
import { KeyboardShortcut } from "@/components/ui/keyboard-shortcut";

const KEYS = [
    { action: "Move", keys: "arrowleft" },
    { action: "Close", keys: "escape" },
    { action: "Next control", keys: "tab" },
];

export function FloatingWindowFixedDemo(): JSX.Element {
    return (
        <FloatingWindow
            resizable={false}
            defaultPosition={{ x: 40, y: 120 }}
            defaultSize={{ width: 260, height: 190 }}
        >
            <FloatingWindowTrigger variant="outline">
                <Keyboard aria-hidden="true" />
                Show the keys
            </FloatingWindowTrigger>
            <FloatingWindowContent>
                <FloatingWindowHeader>
                    <FloatingWindowTitle>Window keys</FloatingWindowTitle>
                    <FloatingWindowClose />
                </FloatingWindowHeader>
                <FloatingWindowBody>
                    <dl className="grid gap-2">
                        {KEYS.map(({ action, keys }) => (
                            <div
                                key={action}
                                className="flex items-center justify-between"
                            >
                                <dt>{action}</dt>
                                <dd>
                                    <KeyboardShortcut keys={keys} />
                                </dd>
                            </div>
                        ))}
                    </dl>
                </FloatingWindowBody>
            </FloatingWindowContent>
        </FloatingWindow>
    );
}
