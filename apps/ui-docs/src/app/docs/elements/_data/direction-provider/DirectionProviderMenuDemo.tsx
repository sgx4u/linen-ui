"use client";

import type { JSX } from "react";
import {
    ChevronDownIcon,
    CopyIcon,
    LinkIcon,
    PencilIcon,
    Trash2Icon,
} from "lucide-react";

import { DirectionProvider } from "@/components/ui/direction-provider";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SelectModule } from "@/components/ui/select-module";

export function DirectionProviderMenuDemo(): JSX.Element {
    return (
        <DirectionProvider dir="rtl">
            <div
                lang="ar"
                className="flex flex-wrap items-center justify-center gap-2"
            >
                <DropdownMenu>
                    <DropdownMenuTrigger variant="outline">
                        خيارات الصفحة
                        <ChevronDownIcon aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48">
                        <DropdownMenuItem>
                            <PencilIcon aria-hidden="true" className="size-4" />
                            تعديل
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <CopyIcon aria-hidden="true" className="size-4" />
                            إنشاء نسخة
                        </DropdownMenuItem>
                        <DropdownMenuSub
                            label={
                                <span className="flex items-center gap-2">
                                    <LinkIcon
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    مشاركة
                                </span>
                            }
                        >
                            <DropdownMenuItem>نسخ الرابط</DropdownMenuItem>
                            <DropdownMenuItem>
                                إرسال إلى الفريق
                            </DropdownMenuItem>
                        </DropdownMenuSub>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem tone="danger">
                            <Trash2Icon aria-hidden="true" className="size-4" />
                            حذف
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <SelectModule
                    aria-label="المظهر"
                    className="w-40"
                    defaultValue="فاتح"
                    options={["فاتح", "داكن", "مثل الجهاز"]}
                />
            </div>
        </DirectionProvider>
    );
}
