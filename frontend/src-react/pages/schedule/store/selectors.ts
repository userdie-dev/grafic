import type { FriendsStore } from "./types";

export const getFriendsSelector = (state: FriendsStore) => state.friends;

export const friendsActionsSelector = (state: FriendsStore) => state.actions;
