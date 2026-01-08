import { create } from "zustand";
import { GuestTestStore, useGuestTestStore } from "./guestTestStore";


export type GuestTestMainStore = GuestTestStore

export const useGuestTestMainStore = create<GuestTestMainStore>()((...a) => ({
    ...useGuestTestStore(...a)
}))