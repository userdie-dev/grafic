import { Button, Calendar, DateField, DatePicker, Drawer, Label, Typography } from "@heroui/react";
import { parseDate, type CalendarDate } from "@internationalized/date";
import axios from "axios";
import { format, parseISO } from "date-fns";
import { CalendarArrowUp, Pencil, Trash } from "lucide-react";
import { useState } from "react";
import { useDeleteMySchedule, useMoveMySchedule, useMySchedules } from "@/shared/api/queries";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { DeleteButton } from "@/shared/components/DeleteButton/DeleteButton";
import { BasicSurface } from "@/shared/components/Surface/Surface";
import { describeRule } from "@/shared/lib/presets";

type Edit = { id: string; type: "move"; date: CalendarDate | null } | { id: string; type: "delete" };

const displayDate = (date: string) => format(parseISO(date), "dd.MM.yyyy");

export default function ScheduleEditor() {
  const [isOpen, setIsOpen] = useState(false);
  const schedules = useMySchedules();

  return (
    <>
      {!!schedules.data?.length && (
        <Button size="lg" variant="secondary" className="min-h-12 w-full" onPress={() => setIsOpen(true)}>
          <Pencil aria-hidden="true" />
          Редактировать
        </Button>
      )}
      {isOpen && <ScheduleDrawer schedules={schedules} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function ScheduleDrawer({ schedules, onClose }: { schedules: ReturnType<typeof useMySchedules>; onClose: () => void }) {
  const move = useMoveMySchedule();
  const remove = useDeleteMySchedule();
  const [edit, setEdit] = useState<Edit | null>(null);
  const pending = move.isPending || remove.isPending;
  const moveConflict = axios.isAxiosError(move.error) && move.error.response?.status === 409;

  function selectEdit(next: Edit | null) {
    move.reset();
    remove.reset();
    setEdit(next);
  }

  function applyEdit() {
    if (edit?.type === "move" && edit.date) {
      move.mutate({ id: edit.id, date: edit.date.toString() }, { onSuccess: () => setEdit(null) });
    } else if (edit?.type === "delete") {
      remove.mutate(edit.id, { onSuccess: () => setEdit(null) });
    }
  }

  return (
    <Drawer isOpen onOpenChange={(open) => { if (!open && !pending) onClose(); }}>
      <Drawer.Backdrop isDismissable={!pending} isKeyboardDismissDisabled={pending}>
        <AdaptiveDrawerContent>
          <Drawer.Dialog>
            <Drawer.Header>
              <Drawer.Heading>Мои графики</Drawer.Heading>
            </Drawer.Header>
            <Drawer.Body className="space-y-3 py-4">
              {schedules.isPending && <Typography role="status">Загрузка графиков…</Typography>}
              {schedules.isError && (
                <div className="flex flex-wrap items-center gap-2">
                  <Typography role="alert">Не удалось загрузить графики.</Typography>
                  <Button variant="secondary" onPress={() => void schedules.refetch()}>Повторить</Button>
                </div>
              )}
              {schedules.data?.length === 0 && <Typography>У вас пока нет графиков.</Typography>}
              {Boolean(schedules.data?.length) && (
                <ul className="flex flex-col gap-3">
                  {schedules.data?.map((schedule) => {
                    const active = edit?.id === schedule.id ? edit : null;
                    const rule = schedule.rule;
                    const period = schedule.throughDate
                      ? `${displayDate(schedule.date)} — ${displayDate(schedule.throughDate)}`
                      : displayDate(schedule.date);
                    const recurrence = rule && (describeRule(rule) || "Раз в неделю");
                    const fallbackName = rule?.type === "cycle" ? `Пресет ${rule.work}/${rule.off}` : "Повторяющийся пресет";
                    const title = rule ? schedule.presetName || fallbackName : period;

                    return (
                      <li key={schedule.id}>
                        <BasicSurface>
                          <div className="flex flex-col gap-2">
                            <Typography className="font-semibold wrap-break-word">{title}</Typography>
                            <Typography type="body-sm">
                              {schedule.start}–{schedule.end} · {recurrence || "Одна смена"}
                            </Typography>
                            {rule && <Typography type="body-sm">{period}</Typography>}
                            {schedule.note && <Typography type="body-sm" className="wrap-break-word">{schedule.note}</Typography>}
                            {!active && (
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  variant="secondary"
                                  isDisabled={pending}
                                  onPress={() => selectEdit({ id: schedule.id, type: "move", date: parseDate(schedule.date) })}
                                >
                                  <CalendarArrowUp aria-hidden="true" />
                                  Перенести
                                </Button>
                                <Button variant="danger-soft" isDisabled={pending} onPress={() => selectEdit({ id: schedule.id, type: "delete" })}>
                                  <Trash aria-hidden="true" />
                                  Удалить
                                </Button>
                              </div>
                            )}
                            {active?.type === "move" && (
                              <>
                                <DatePicker
                                  minValue={parseDate("0001-01-01")}
                                  maxValue={parseDate("9999-12-31")}
                                  value={active.date}
                                  isDisabled={pending}
                                  onChange={(date) => selectEdit({ ...active, date })}
                                >
                                  <Label>{rule ? "Новая дата начала" : "Новая дата"}</Label>
                                  <DateField.Group variant="secondary" fullWidth>
                                    <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
                                    <DateField.Suffix>
                                      <DatePicker.Trigger aria-label="Открыть календарь переноса">
                                        <DatePicker.TriggerIndicator />
                                      </DatePicker.Trigger>
                                    </DateField.Suffix>
                                  </DateField.Group>
                                  <DatePicker.Popover>
                                    <Calendar aria-label="Календарь переноса" firstDayOfWeek="mon">
                                      <Calendar.Header>
                                        <Calendar.NavButton slot="previous" aria-label="Предыдущий месяц" />
                                        <Calendar.YearPickerTrigger>
                                          <Calendar.YearPickerTriggerHeading />
                                          <Calendar.YearPickerTriggerIndicator />
                                        </Calendar.YearPickerTrigger>
                                        <Calendar.NavButton slot="next" aria-label="Следующий месяц" />
                                      </Calendar.Header>
                                      <Calendar.Grid>
                                        <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
                                        <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
                                      </Calendar.Grid>
                                      <Calendar.YearPickerGrid>
                                        <Calendar.YearPickerGridBody>{({ year }) => <Calendar.YearPickerCell year={year} />}</Calendar.YearPickerGridBody>
                                      </Calendar.YearPickerGrid>
                                    </Calendar>
                                  </DatePicker.Popover>
                                </DatePicker>
                                {rule && <Typography type="body-sm">Все смены серии сдвинутся на одинаковое число дней.</Typography>}
                                {move.isError && (
                                  <Typography role="alert" className="text-danger">
                                    {moveConflict ? "На эту дату уже есть смена с таким временем начала." : "Не удалось перенести график. Попробуйте ещё раз."}
                                  </Typography>
                                )}
                                <div className="flex flex-wrap gap-2">
                                  <Button variant="secondary" isDisabled={pending} onPress={() => selectEdit(null)}>Отмена</Button>
                                  <Button
                                    isDisabled={pending || !active.date || active.date.toString() === schedule.date}
                                    onPress={applyEdit}
                                  >
                                    {pending ? "Перенос…" : "Сохранить дату"}
                                  </Button>
                                </div>
                              </>
                            )}
                            {active?.type === "delete" && (
                              <>
                                <Typography type="body-sm">{rule ? "Удалить всю серию смен?" : "Удалить эту смену?"}</Typography>
                                {remove.isError && <Typography role="alert" className="text-danger">Не удалось удалить график. Попробуйте ещё раз.</Typography>}
                                <div className="flex flex-wrap gap-2">
                                  <Button variant="secondary" isDisabled={pending} onPress={() => selectEdit(null)}>Отмена</Button>
                                  <DeleteButton isPending={pending} onPress={applyEdit} />
                                </div>
                              </>
                            )}
                          </div>
                        </BasicSurface>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Drawer.Body>
            <Drawer.Footer>
              <Button variant="secondary" isDisabled={pending} onPress={onClose}>Закрыть</Button>
            </Drawer.Footer>
          </Drawer.Dialog>
        </AdaptiveDrawerContent>
      </Drawer.Backdrop>
    </Drawer>
  );
}
