import { DIALOG_IDS } from "@/app/_constants/dialog.constant";

/** The changes to the address that go with what is open on the page. */
export const URL_STATES = {
    SEARCH: {
        close: { delete: ["action"] },
        open: { add: { action: DIALOG_IDS.SEARCH.OPEN } },
    },
};
