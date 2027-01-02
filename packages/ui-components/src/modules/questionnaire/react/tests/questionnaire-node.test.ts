import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Input } from "../../../../elements/input/react/input.js";
import {
    Questionnaire,
    QuestionnaireItem,
    QuestionnaireProgress,
} from "../questionnaire.js";
import {
    QuestionnaireItemModule,
    QuestionnaireModule,
} from "../questionnaire-module.js";

/** Which of the questions are hidden in this markup. */
function hiddenIn(html: string): boolean[] {
    return (html.match(/<fieldset[^>]*>/g) as RegExpMatchArray).map((tag) =>
        tag.includes('hidden=""'),
    );
}

/** Which of the two questions are hidden in the server markup, at `step`. */
function hidden(step: string | undefined, wrapped: boolean): boolean[] {
    const questions = ["one", "two"].map((name) =>
        createElement(QuestionnaireItem, { key: name, name }),
    );
    const html = renderToStaticMarkup(
        createElement(
            Questionnaire,
            { defaultStep: step },
            createElement(QuestionnaireProgress),
            ...(wrapped ? [createElement("div", null, questions)] : questions),
        ),
    );

    return hiddenIn(html);
}

test("the server HTML shows the question of the step", () => {
    expect(hidden("two", false)).toEqual([true, false]);
    expect(hidden(undefined, false)).toEqual([false, true]);
    // Inside another element, the first one is not known before the page runs.
    expect(hidden(undefined, true)).toEqual([true, true]);
});

test("the server HTML shows the first question that a Server Component sent", () => {
    // What React gives the browser in place of the type.
    const sent = {
        $$typeof: Symbol.for("react.lazy"),
        _payload: Promise.resolve(QuestionnaireItem),
        _init: () => QuestionnaireItem,
    } as unknown as typeof QuestionnaireItem;
    const html = renderToStaticMarkup(
        createElement(
            Questionnaire,
            null,
            ...["one", "two"].map((name) =>
                createElement(sent, { key: name, name }),
            ),
        ),
    );

    expect(hiddenIn(html)).toEqual([false, true]);
});

test("the server HTML of a QuestionnaireModule shows its first question", () => {
    const html = renderToStaticMarkup(
        createElement(
            QuestionnaireModule,
            null,
            // A field of the app has a name too, and is no question.
            createElement("input", { type: "hidden", name: "token" }),
            createElement(Input, { type: "hidden", name: "from" }),
            ...["one", "two"].map((name) =>
                createElement(QuestionnaireItemModule, {
                    key: name,
                    name,
                    title: name,
                }),
            ),
        ),
    );

    expect(hiddenIn(html)).toEqual([false, true]);
});
