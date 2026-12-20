import { act, type FormEvent, type PropsWithChildren } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import ShiftModal from "@/pages/schedule/components/ShiftModal";

vi.mock("@heroui/react", () => {
  const Container = ({ children }: PropsWithChildren) => <div>{children}</div>;
  return { Drawer: Object.assign(
    ({ children, onOpenChange }: PropsWithChildren<{ onOpenChange: (open: boolean) => void }>) =>
      <div><button onClick={() => onOpenChange(false)}>Dismiss</button><button onClick={() => onOpenChange(true)}>Open</button>{children}</div>,
    { Backdrop: Container, Content: Container, Dialog: Container, Header: Container, Heading: Container },
  ) };
});
vi.mock("@/pages/schedule/components/ShiftForm", () => ({
  default: ({ onSubmit }: { onSubmit: (event: FormEvent<HTMLFormElement>) => void }) =>
    <form onSubmit={onSubmit}>
      <button type="submit">Save</button>
    </form>,
}));
vi.mock("@/shared/api/queries", () => ({
  useSaveMyShifts: () => ({ mutateAsync: saveShift, isError: false, isPending: false }),
}));

const saveShift = vi.fn();
let container: HTMLDivElement;
let root: Root;
const onClose = vi.fn();
beforeEach(async () => {
  onClose.mockReset();
  saveShift.mockReset();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<ShiftModal date="2026-03-10" onClose={onClose} />));
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});
async function click(label: string) {
  const button = Array.from(container.querySelectorAll("button")).find((item) => item.textContent === label)!;
  await act(async () => button.click());
}
it("displays the selected date", () => {
  expect(container.textContent).toContain("Добавить смену — 10.03.2026");
});
it("closes on dismissal, but not an open event", async () => {
  await click("Open");
  expect(onClose).not.toHaveBeenCalled();
  await click("Dismiss");
  expect(onClose).toHaveBeenCalledTimes(1);
});
it("blocks dismissal while saving and allows it after saving ends", async () => {
  let failSave!: (error: Error) => void;
  saveShift.mockReturnValue(new Promise<void>((_, reject) => { failSave = reject; }));
  await click("Save");
  await click("Dismiss");
  expect(onClose).not.toHaveBeenCalled();
  await act(async () => failSave(new Error("Save failed")));
  await click("Dismiss");
  expect(onClose).toHaveBeenCalledTimes(1);
});
it("saves a shift on the selected date and closes after success", async () => {
  saveShift.mockResolvedValue(undefined);
  await click("Save");
  expect(saveShift).toHaveBeenCalledWith([{ date: "2026-03-10", start: "09:00", end: "18:00", note: undefined }]);
  expect(onClose).toHaveBeenCalledTimes(1);
});
