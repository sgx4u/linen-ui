"use client";

import { useState, type JSX } from "react";

import { Radio } from "@/components/ui/radio";
import { RadioGroup, RadioGroupCard } from "@/components/ui/radio-group";

export function RadioVariantsDemo(): JSX.Element {
    const [circle, setCircle] = useState(true);
    const [card, setCard] = useState("");

    return (
        <div className="flex flex-wrap items-center justify-center gap-4">
            <Radio
                name="radio-circle-demo"
                value="circle"
                aria-label="Circle"
                checked={circle}
                readOnly
                onClick={() => {
                    setCircle(!circle);
                }}
            />
            <RadioGroup label="Card" labelHidden variant="card" value={card}>
                <RadioGroupCard
                    value="card"
                    onClick={(event) => {
                        // A press on the label also clicks its input: count one.
                        if (event.target instanceof HTMLInputElement) {
                            setCard(card === "" ? "card" : "");
                        }
                    }}
                >
                    Card
                </RadioGroupCard>
            </RadioGroup>
        </div>
    );
}
