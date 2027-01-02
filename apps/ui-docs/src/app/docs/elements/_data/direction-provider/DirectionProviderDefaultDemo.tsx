"use client";

import { type JSX, useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { BreadcrumbModule } from "@/components/ui/breadcrumb-module";
import { Button } from "@/components/ui/button";
import { DirectionProvider } from "@/components/ui/direction-provider";
import { Image } from "@/components/ui/image";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { URLS } from "@/constants/url.constant";

const LANGUAGES = {
    en: {
        name: "English",
        direction: "ltr",
        path: ["Home", "Guides", "Colors"],
        title: "Colors that suit you",
        text: "Change the colors in one file, and every component follows them.",
        read: "60% read",
        remember: "Remember my place",
        next: "Next guide",
    },
    ar: {
        name: "العربية",
        direction: "rtl",
        path: ["الرئيسية", "الأدلة", "الألوان"],
        title: "ألوان تناسبك",
        text: "غيّر الألوان في ملف واحد، وستتبعها كل المكوّنات.",
        read: "قرأت ٦٠٪",
        remember: "تذكّر موضعي",
        next: "الدليل التالي",
    },
    he: {
        name: "עברית",
        direction: "rtl",
        path: ["בית", "מדריכים", "צבעים"],
        title: "צבעים שמתאימים לך",
        text: "משנים את הצבעים בקובץ אחד, וכל הרכיבים משתנים איתם.",
        read: "נקראו 60%",
        remember: "לזכור איפה עצרתי",
        next: "למדריך הבא",
    },
} as const;

type LanguageType = keyof typeof LANGUAGES;

export function DirectionProviderDefaultDemo(): JSX.Element {
    const [language, setLanguage] = useState<LanguageType>("ar");
    const words = LANGUAGES[language];

    return (
        <div className="flex w-full max-w-lg flex-col items-center gap-3">
            <ToggleGroup
                label="Language"
                size="md"
                value={[language]}
                onValueChange={([next]) => {
                    if (next !== undefined) setLanguage(next as LanguageType);
                }}
            >
                {Object.entries(LANGUAGES).map(([value, { name }]) => (
                    <ToggleGroupItem key={value} value={value} lang={value}>
                        {name}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <DirectionProvider dir={words.direction}>
                <div
                    lang={language}
                    className="grid w-full gap-6 rounded-xl border p-6 mobile:grid-cols-[8rem_1fr]"
                >
                    <Image
                        src={`${URLS.IMAGE_URLS.NATURE}/80.webp`}
                        alt=""
                        className="h-40 w-full rounded-md object-cover mobile:h-full"
                        loading="eager"
                    />
                    <div className="flex flex-col gap-3">
                        <BreadcrumbModule
                            items={[
                                { label: words.path[0], href: "/docs" },
                                {
                                    label: words.path[1],
                                    href: "/docs/styling",
                                },
                                { label: words.path[2], current: true },
                            ]}
                        />
                        <div className="grid">
                            <p className="text-lg leading-6 font-semibold">
                                {words.title}
                            </p>
                            <Text variant="small">{words.text}</Text>
                        </div>
                        <div className="grid gap-1.5">
                            <Progress label={words.read} value={60} size="sm" />
                            <Text variant="small">{words.read}</Text>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <Switch
                                label={words.remember}
                                size="sm"
                                defaultChecked
                            />
                            <Button size="sm">
                                {words.next}
                                <ArrowRightIcon
                                    aria-hidden="true"
                                    className="rtl:-scale-x-100"
                                />
                            </Button>
                        </div>
                    </div>
                </div>
            </DirectionProvider>
        </div>
    );
}
