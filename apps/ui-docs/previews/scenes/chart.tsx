import type { JSX } from "react";

import { AreaChart, BarChart, PieChart } from "@/components/ui/chart";

import { Panel, Plane, Scene } from "../frame";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

export default function ChartScene(): JSX.Element {
    return (
        <Scene tone={2} toneEnd={9} pattern="grid">
            <Plane x={410} y={338} width={480} scale={1.5}>
                <Panel>
                    <AreaChart
                        label="Pages built this year and last year"
                        labels={MONTHS}
                        height={230}
                        series={[
                            {
                                name: "This year",
                                values: [
                                    420, 510, 640, 590, 720, 860, 810, 940,
                                ],
                            },
                            {
                                name: "Last year",
                                values: [
                                    180, 220, 260, 340, 310, 390, 450, 430,
                                ],
                            },
                        ]}
                    />
                </Panel>
            </Plane>
            <Plane x={985} y={205} width={250} scale={1.4}>
                <Panel>
                    <PieChart
                        hole={0.68}
                        label="Work by kind"
                        height={170}
                        items={[
                            { name: "Elements", value: 46 },
                            { name: "Modules", value: 28 },
                            { name: "Guides", value: 18 },
                        ]}
                    />
                </Panel>
            </Plane>
            <Plane x={985} y={550} width={259} scale={1.35}>
                <Panel>
                    <BarChart
                        label="Reviews by day"
                        labels={["Mo", "Tu", "We", "Th", "Fr"]}
                        height={120}
                        series={[{ name: "Reviews", values: [4, 7, 5, 9, 6] }]}
                    />
                </Panel>
            </Plane>
        </Scene>
    );
}
