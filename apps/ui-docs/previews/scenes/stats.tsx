import type { JSX } from "react";
import {
    CircleCheckIcon,
    FileTextIcon,
    GitPullRequestIcon,
    MinusIcon,
    TrendingDownIcon,
    TrendingUpIcon,
} from "lucide-react";

import {
    Stats,
    StatsHelper,
    StatsLabel,
    StatsTrend,
    StatsValue,
} from "@/components/ui/stats";

import { Panel, Plane, Scene } from "../frame";

type CardPropsType = {
    label: string;
    value: string;
    helper: string;
    trend: "up" | "down" | "neutral";
    change: string;
    icon: typeof FileTextIcon;
};

function Card({
    label,
    value,
    helper,
    trend,
    change,
    icon: Icon,
}: CardPropsType): JSX.Element {
    const Mark = {
        up: TrendingUpIcon,
        down: TrendingDownIcon,
        neutral: MinusIcon,
    }[trend];

    return (
        <Panel className="w-60">
            <Stats>
                <div className="flex items-center justify-between">
                    <StatsLabel>{label}</StatsLabel>
                    <Icon className="size-4.5 text-muted-foreground" />
                </div>
                <div className="flex items-baseline gap-3">
                    <StatsValue className="text-5xl tabular-nums">
                        {value}
                    </StatsValue>
                    <StatsTrend
                        trend={trend}
                        className="text-base font-semibold"
                    >
                        <Mark className="size-5" />
                        {change}
                    </StatsTrend>
                </div>
                <StatsHelper className="text-muted-foreground">
                    {helper}
                </StatsHelper>
            </Stats>
        </Panel>
    );
}

export default function StatsScene(): JSX.Element {
    return (
        <Scene tone={4} toneEnd={10} pattern="dots">
            <Plane x={295} y={180} scale={1.65} rotate={-7}>
                <Card
                    label="Pages drafted"
                    value="12"
                    helper="Since Monday"
                    trend="up"
                    change="+4"
                    icon={FileTextIcon}
                />
            </Plane>
            <Plane x={900} y={205} scale={1.65} rotate={-7}>
                <Card
                    label="Open reviews"
                    value="3"
                    helper="Waiting for you"
                    trend="down"
                    change="-2"
                    icon={GitPullRequestIcon}
                />
            </Plane>
            <Plane x={580} y={495} scale={1.95} rotate={-7}>
                <Card
                    label="Tasks done"
                    value="18"
                    helper="Of 24 in this release"
                    trend="up"
                    change="+6"
                    icon={CircleCheckIcon}
                />
            </Plane>
        </Scene>
    );
}
