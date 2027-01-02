"use client";

import { type JSX, useState } from "react";

import { Button } from "@/components/ui/button";
import { Rating } from "@/components/ui/rating";
import { Textarea } from "@/components/ui/textarea";

export function RatingFeedbackDemo(): JSX.Element {
    const [stars, setStars] = useState(0);
    const [isSent, setIsSent] = useState(false);

    const question =
        stars < 4 ? "What can we do better?" : "What did you like most?";

    if (isSent) {
        return (
            <div className="flex flex-col items-center gap-3 text-sm">
                <Rating label="Your rating" value={stars} size="lg" readOnly />
                <p role="status">Thank you, this helps us a lot.</p>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        setStars(0);
                        setIsSent(false);
                    }}
                >
                    Rate again
                </Button>
            </div>
        );
    }

    return (
        <form
            className="flex w-full max-w-xs flex-col items-center gap-3"
            onSubmit={(event) => {
                event.preventDefault();
                setIsSent(true);
            }}
        >
            <p className="text-sm font-medium" aria-hidden="true">
                Was this page helpful?
            </p>
            <Rating
                label="Was this page helpful?"
                labelHidden
                name="stars"
                size="xl"
                value={stars}
                onValueChange={setStars}
            />
            {stars > 0 && (
                <>
                    <Textarea
                        name="words"
                        rows={3}
                        aria-label={question}
                        placeholder={question}
                    />
                    <Button type="submit" size="sm">
                        Send
                    </Button>
                </>
            )}
        </form>
    );
}
