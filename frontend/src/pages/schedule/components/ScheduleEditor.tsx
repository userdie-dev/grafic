import { Button, Calendar, DateField, DatePicker, Drawer, Label, Typography } from "@heroui/react";
import { getLocalTimeZone, parseDate, type CalendarDate } from "@internationalized/date";
import axios from "axios";
import { format, parseISO } from "date-fns";
import { CalendarArrowUp, CalendarDays, Clock, Pencil, Repeat2, Trash } from "lucide-react";
import { useState } from "react";
import { useDeleteMySchedule, useMoveMySchedule, useMySchedules } from "@/shared/api/queries";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import { DeleteButton } from "@/shared/components/DeleteButton/DeleteButton";
import { BasicSurface } from "@/shared/components/Surface/Surface";
import { useMediaQuery } from "@/shared/lib/mediaQuery";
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
  const { isMobile } = useMediaQuery();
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
      const schedule = schedules.data?.find(({ id }) => id === edit.id);
      if (!schedule) return;
      move.mutate({
        id: edit.id,
        date: edit.date.toString(),
        start: schedule.start,
        end: schedule.end,
        timeZone: schedule.timing?.timeZone,
      }, { onSuccess: () => setEdit(null) });
    } else if (edit?.type === "delete") {
      remove.mutate(edit.id, { onSuccess: () => setEdit(null) });
    }
  }

  return (
    <Drawer isOpen onOpenChange={(open) => { if (!open && !pending) onClose(); }}>
      <Drawer.Backdrop isDismissable={!pending} isKeyboardDismissDisabled={pending}>
        <AdaptiveDrawerContent>
          <Drawer.Dialog className="panel-drawer">
            {isMobile && <Drawer.Handle className="pt-3 pb-0" />}
            <Drawer.Header className="panel-drawer-header">
              <Drawer.Heading className="panel-drawer-title">Мои графики</Drawer.Heading>
              <Drawer.CloseTrigger
                aria-label="Закрыть"
                isDisabled={pending}
                className="panel-drawer-close"
              />
            </Drawer.Header>
            <Drawer.Body className="panel-drawer-body">
              {schedules.isPending && <Typography role="status">Загрузка графиков…</Typography>}
              {schedules.isError && (
                <div className="flex flex-wrap items-center gap-2">
                  <Typography role="alert">Не удалось загрузить графики.</Typography>
                  <Button variant="secondary" onPress={() => void schedules.refetch()}>Повторить</Button>
                </div>
              )}
              {schedules.data?.length === 0 && (
                <BasicSurface className="flex flex-col items-center gap-3 border border-border py-8 text-center">
                  <CalendarDays aria-hidden="true" size={24} className="text-accent" />
                  <Typography>У вас пока нет графиков.</Typography>
                </BasicSurface>
              )}
              {Boolean(schedules.data?.length) && (
                <ul className="flex flex-col gap-3">
                  {schedules.data?.map((schedule) => {
                    const active = edit?.id === schedule.id ? edit : null;
                    const rule = schedule.rule;
                    const timeZone = schedule.timing?.timeZone;
                    const period = schedule.throughDate
                      ? `${displayDate(schedule.date)} — ${displayDate(schedule.throughDate)}`
                      : displayDate(schedule.date);
                    const recurrence = rule && (describeRule(rule) || "Раз в неделю");
                    const fallbackName = rule?.type === "cycle" ? `Пресет ${rule.work}/${rule.off}` : "Повторяющийся пресет";
                    const title = rule ? schedule.presetName || fallbackName : period;

                    return (
                      <li key={schedule.id}>
                        <BasicSurface className="schedule-editor-card flex flex-col gap-4 border border-border">
                          <div className="flex items-start gap-3">
                            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-soft-foreground">
                              {rule ? <Repeat2 aria-hidden="true" size={20} /> : <CalendarDays aria-hidden="true" size={20} />}
                            </div>
                            <div className="flex min-w-0 flex-col gap-0.5">
                              <Typography type="h3" className="text-lg wrap-break-word">{title}</Typography>
                              <Typography type="body-sm" color="muted">{recurrence || "Одна смена"}</Typography>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <Typography type="body-sm" className="flex items-center gap-2 font-semibold tabular-nums">
                              <Clock aria-hidden="true" size={16} className="shrink-0 text-muted" />
                              {schedule.start}–{schedule.end}
                              {timeZone && timeZone !== getLocalTimeZone() && ` (${timeZone})`}
                            </Typography>
                            {rule && (
                              <Typography type="body-sm" color="muted" className="flex items-center gap-2 tabular-nums">
                                <CalendarDays aria-hidden="true" size={16} className="shrink-0" />
                                {period}
                              </Typography>
                            )}
                          </div>
                          {schedule.note && (
                            <Typography type="body-sm" color="muted" className="rounded-xl bg-surface-secondary px-3 py-2 wrap-break-word whitespace-pre-wrap">
                              {schedule.note}
                            </Typography>
                          )}
                          {!active && (
                            <div className="schedule-editor-actions border-t border-separator pt-3">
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
                            <div className="schedule-editor-edit">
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
                              {rule && <Typography type="body-sm" color="muted">Все смены серии сдвинутся на одинаковое число дней.</Typography>}
                              {move.isError && (
                                <Typography role="alert" className="text-danger">
                                  {moveConflict ? "На эту дату уже есть смена с таким временем начала." : "Не удалось перенести график. Попробуйте ещё раз."}
                                </Typography>
                              )}
                              <div className="schedule-editor-actions">
                                <Button variant="secondary" isDisabled={pending} onPress={() => selectEdit(null)}>Отмена</Button>
                                <Button
                                  isDisabled={pending || !active.date || active.date.toString() === schedule.date}
                                  onPress={applyEdit}
                                >
                                  {pending ? "Перенос…" : "Сохранить дату"}
                                </Button>
                              </div>
                            </div>
                          )}
                          {active?.type === "delete" && (
                            <div className="schedule-editor-edit schedule-editor-edit--danger">
                              <Typography type="body-sm" className="font-semibold">{rule ? "Удалить всю серию смен?" : "Удалить эту смену?"}</Typography>
                              {remove.isError && <Typography role="alert" className="text-danger">Не удалось удалить график. Попробуйте ещё раз.</Typography>}
                              <div className="schedule-editor-actions">
                                <Button variant="secondary" isDisabled={pending} onPress={() => selectEdit(null)}>Отмена</Button>
                                <DeleteButton isPending={pending} onPress={applyEdit} />
                              </div>
                            </div>
                          )}
                        </BasicSurface>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Drawer.Body>
          </Drawer.Dialog>
        </AdaptiveDrawerContent>
      </Drawer.Backdrop>
    </Drawer>
  );
}
