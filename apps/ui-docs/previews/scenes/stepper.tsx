import type { JSX } from "react";
import { CheckIcon, PaletteIcon, RocketIcon, SearchIcon } from "lucide-react";

import {
    Step,
    StepContent,
    StepDescription,
    Stepper,
    StepRail,
    StepSeparator,
    StepTitle,
    StepTrigger,
} from "@/components/ui/stepper";

import { Cursor, Panel, Plane, Scene } from "../frame";

const STEPS = [
    { title: "Find", text: "Pick one", icon: SearchIcon },
    { title: "Style", text: "Add colors", icon: PaletteIcon },
    { title: "Ship", text: "Go live", icon: RocketIcon },
];

export default function StepperScene(): JSX.Element {
    return (
        <Scene tone={5} toneEnd={2} pattern="rings">
            <Plane x={600} y={338} width={430} scale={2.35}>
                <Panel className="px-4 pbs-7 pbe-3">
                    <Stepper interactive value={1}>
                        {STEPS.map(({ title, text, icon: Icon }, index) => (
                            <Step key={title}>
                                <StepRail>
                                    <StepTrigger
                                        aria-label={title}
                                        className="size-12"
                                    >
                                        {index === 0 ? (
                                            <CheckIcon className="size-6" />
                                        ) : (
                                            <Icon className="size-6" />
                                        )}
                                    </StepTrigger>
                                    <StepSeparator />
                                </StepRail>
                                <StepContent>
                                    <StepTitle className="text-base">
                                        {title}
                                    </StepTitle>
                                    <StepDescription>{text}</StepDescription>
                                </StepContent>
                            </Step>
                        ))}
                    </Stepper>
                </Panel>
            </Plane>
            <Cursor x={1048} y={302} />
        </Scene>
    );
}
