import type { JSX } from "react";
import { ArrowRightIcon, MoonIcon, SearchIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DirectionProvider } from "@/components/ui/direction-provider";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

import { Panel, Plane, Scene } from "../frame";

const PANELS = [
    {
        direction: "ltr",
        language: "en",
        search: "Search settings",
        dark: "Dark theme",
        radius: "Corner radius",
        next: "Continue",
        x: 320,
        tilt: 14,
    },
    {
        direction: "rtl",
        language: "ar",
        search: "ابحث في الإعدادات",
        dark: "المظهر الداكن",
        radius: "استدارة الزوايا",
        next: "متابعة",
        x: 880,
        tilt: -14,
    },
] as const;

export default function DirectionProviderScene(): JSX.Element {
    return (
        <Scene tone={6} toneEnd={2} pattern="dots">
            {PANELS.map((panel) => (
                <Plane
                    key={panel.direction}
                    x={panel.x}
                    y={355}
                    width={260}
                    scale={1.9}
                    tiltY={panel.tilt}
                >
                    <DirectionProvider dir={panel.direction}>
                        <Panel>
                            <div lang={panel.language} className="grid gap-4">
                                <Badge variant="secondary-light">
                                    <bdi dir="ltr">dir="{panel.direction}"</bdi>
                                </Badge>
                                <InputGroup>
                                    <InputGroupAddon>
                                        <SearchIcon aria-hidden="true" />
                                    </InputGroupAddon>
                                    <InputGroupInput
                                        aria-label={panel.search}
                                        placeholder={panel.search}
                                    />
                                </InputGroup>
                                <div className="flex items-center gap-2 text-sm">
                                    <MoonIcon className="size-4" />
                                    <span className="flex-1">{panel.dark}</span>
                                    <Switch
                                        aria-label={panel.dark}
                                        defaultChecked
                                    />
                                </div>
                                <Slider
                                    label={panel.radius}
                                    defaultValue={35}
                                />
                                <Button>
                                    {panel.next}
                                    <ArrowRightIcon className="rtl:-scale-x-100" />
                                </Button>
                            </div>
                        </Panel>
                    </DirectionProvider>
                </Plane>
            ))}
        </Scene>
    );
}
