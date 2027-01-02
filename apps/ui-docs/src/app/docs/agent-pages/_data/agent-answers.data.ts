/** What a reader asks for, and the lines a model answers. */
export const ANSWERS = [
    {
        request: "Add a green badge that says New",
        script: "add into Card:first\n Badge label=New variant=success-light",
    },
    {
        request: "Change the title",
        script: 'set Card:first title="What is new in linen-ui"',
    },
    {
        request: "Add a button to the docs",
        script: 'add into Card:first\n Button label="Read the docs"',
    },
    {
        request: "A wrong answer",
        script: "add into Card:first\n Banner text=Hello",
    },
];
