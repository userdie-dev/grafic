import { useFriendsStore } from "./friends.store";
import { getFriendsSelector, friendsActionsSelector } from "./selectors";
import type { FriendsStore } from "./types";

export const useGetFriends = (): FriendsStore["friends"] =>
  useFriendsStore(getFriendsSelector);

export const useFriendsActions = (): FriendsStore["actions"] =>
  useFriendsStore(friendsActionsSelector);
