import { act, type PropsWithChildren } from "react";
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
  default: ({ date, onClose, onSavingChange }: { date: string; onClose: () => void; onSavingChange: (saving: boolean) => void }) =>
    <div data-date={date}>
      <button onClick={() => onSavingChange(true)}>Start saving</button>
      <button onClick={() => onSavingChange(false)}>Finish saving</button>
      <button onClick={onClose}>Saved</button>
    </div>,
}));
let container: HTMLDivElement;
let root: Root;
const onClose = vi.fn();
beforeEach(async () => {
  onClose.mockReset();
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
it("displays the selected date and passes it to the form", () => {
  expect(container.textContent).toContain("Добавить смену — 10.03.2026");
  expect(container.querySelector("[data-date]")?.getAttribute("data-date")).toBe("2026-03-10");
});
it("closes on dismissal, but not an open event", async () => {
  await click("Open");
  expect(onClose).not.toHaveBeenCalled();
  await click("Dismiss");
  expect(onClose).toHaveBeenCalledTimes(1);
});
it("blocks dismissal while saving and allows it after saving ends", async () => {
  await click("Start saving");
  await click("Dismiss");
  expect(onClose).not.toHaveBeenCalled();
  await click("Finish saving");
  await click("Dismiss");
  expect(onClose).toHaveBeenCalledTimes(1);
});
it("allows the form to close after a successful save", async () => {
  await click("Start saving");
  await click("Saved");
  expect(onClose).toHaveBeenCalledTimes(1);
});
