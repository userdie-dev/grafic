import { GroupsStore } from "./types";

export const getGroupsSelector = (state: GroupsStore) => state.groups;

export const groupsActionsSelector = (state: GroupsStore) => state.actions;
