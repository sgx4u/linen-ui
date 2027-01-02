import { create } from "zustand";

import type { DialogIdType } from "@/app/_constants/dialog.constant";

type DialogStoreType = {
    closeDialog: () => void;
    isDialogOpen: (dialogId: DialogIdType) => boolean;
    openDialog: (dialogId: DialogIdType) => void;

    dialogId?: DialogIdType;
};

/** The dialog that is open, if there is one. */
export const useDialogStore = create<DialogStoreType>((set, get) => ({
    closeDialog: (): void => set({ dialogId: undefined }),
    isDialogOpen: (dialogId: DialogIdType): boolean =>
        get().dialogId === dialogId,
    openDialog: (dialogId: DialogIdType): void => set({ dialogId }),

    dialogId: undefined,
}));
