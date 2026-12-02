import { beforeEach, expect, it } from "vitest";
import { useGroupsStore } from "@/pages/groups/store/groups.store";
import { usePresetsStore } from "@/pages/presets/store/presets.store";
import { useFriendsStore } from "@/pages/schedule/store/friends.store";
import { useSettingsStore } from "@/pages/settings/store/settings/settings.store";
import { useDeviceStore } from "@/app/store/device.store";

beforeEach(() => {
  useGroupsStore.setState({ groups: [] });
  usePresetsStore.setState({ presets: [] });
  useFriendsStore.setState({ friends: [] });
  useSettingsStore.setState({ theme: "dark", freeDays: true, freeHours: true });
  useDeviceStore.setState({ device: null });
});
it("creates, edits, restores and deletes groups independently", async () => {
  const actions = useGroupsStore.getState().actions;
  actions.addGroup({ title: "Работа", color: "#F43F5E", users: ["anna"] });
  actions.addGroup({ title: "Дом", color: "#3B82F6", users: [] });
  const [first, second] = useGroupsStore.getState().groups;
  expect(first!.id).not.toBe(second!.id);
  actions.editGroup({ ...first!, title: "Коллеги" });
  await useGroupsStore.persist.rehydrate();
  expect(useGroupsStore.getState().actions.getGroupById(first!.id).title).toBe("Коллеги");
  expect(actions.getGroupById(second!.id)).toEqual(second);
  actions.deleteGroup(first!.id);
  expect(useGroupsStore.getState().groups).toEqual([second]);
  expect(() => actions.getGroupById(first!.id)).toThrow("Группа не найдена");
});
it("persists preset edits and deletion", async () => {
  const actions = usePresetsStore.getState().actions;
  const data = { label: "Смена", hint: "", rule: { type: "once" as const }, day: ["09:00", "18:00"] as [string, string], night: ["22:00", "06:00"] as [string, string] };
  actions.addPreset(data);
  actions.addPreset({ ...data, label: "Другой" });
  const [first, second] = usePresetsStore.getState().presets;
  actions.editPreset({ ...first!, label: "Новый" });
  await usePresetsStore.persist.rehydrate();
  expect(actions.getPresetById(first!.id).label).toBe("Новый");
  expect(actions.getPresetById(second!.id)).toEqual(second);
  actions.deletePreset(first!.id);
  expect(usePresetsStore.getState().presets).toEqual([second]);
  expect(() => actions.getPresetById(first!.id)).toThrow("Пресет не найден");
});
it("updates friend metadata and preserves other friends", async () => {
  const actions = useFriendsStore.getState().actions;
  const friend = { id: "anna", name: "Анна", color: "#F43F5E" };
  actions.addFriend(friend);
  actions.addFriend({ ...friend, id: "ivan" });
  actions.editFriend({ ...friend, name: "Аня", socialLinks: [{ id: "tg", platform: "telegram", url: "https://t.me/anna" }] });
  await useFriendsStore.persist.rehydrate();
  expect(actions.getFriendById("anna").name).toBe("Аня");
  expect(actions.getFriendById("anna").socialLinks).toHaveLength(1);
  actions.deleteFriend("anna");
  expect(useFriendsStore.getState().friends.map((item) => item.id)).toEqual(["ivan"]);
  expect(() => actions.getFriendById("anna")).toThrow("Друг не найден");
});
it("restores settings and device without serializing actions", async () => {
  const actions = useSettingsStore.getState().actions;
  actions.setTheme("light");
  actions.setFreeDays(false);
  actions.setFreeHours(false);
  const device = { userId: "me", token: "token", shareCode: "ABC123" };
  useDeviceStore.getState().actions.setDevice(device);
  await useSettingsStore.persist.rehydrate();
  await useDeviceStore.persist.rehydrate();
  expect(useSettingsStore.getState()).toMatchObject({ theme: "light", freeDays: false, freeHours: false });
  expect(useDeviceStore.getState().device).toEqual(device);
  expect(JSON.parse(localStorage.getItem("settings-store")!).state.actions).toBeUndefined();
});
