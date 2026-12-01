import { GroupSchemaValues } from "../models/group.schema";

export type Group = GroupSchemaValues;

export interface GroupsState {
  groups: Group[];
}

export interface GroupsActions {
  addGroup: (group: Pick<Group, "title" | "color" | "users">) => void;

  editGroup: (group: Group) => void;

  deleteGroup: (id: Group["id"]) => void;

  getGroupById: (id: Group["id"]) => Group;
}

export interface GroupsStore extends GroupsState {
  actions: GroupsActions;
}
