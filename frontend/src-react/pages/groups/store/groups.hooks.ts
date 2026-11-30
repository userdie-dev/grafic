import { useGroupsStore } from "./groups.store";
import { getGroupsSelector, groupsActionsSelector } from "./selectors";
import { GroupsStore } from "./types";

export const useGetGroups = (): GroupsStore["groups"] =>
  useGroupsStore(getGroupsSelector);

export const useGroupsActions = (): GroupsStore["actions"] =>
  useGroupsStore(groupsActionsSelector);
