import { Drawer, ToggleButton } from "@heroui/react";
import { barY, defineChart } from "@tanstack/charts";
import { Chart } from "@tanstack/charts/react";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { format, parseISO } from "date-fns";
import { useMemo, useState } from "react";
import { shiftSegments } from "../../../../src/lib/dayTimeline";
import type { ScheduleEntry } from "../store/calendar.hooks";

type DayChartProps = {
  date: string;
  entries: ScheduleEntry[];
  onClose: () => void;
};

export default function DayChart({ date, entries, onClose }: DayChartProps) {
  const [hidden, setHidden] = useState<string[]>([]);
  const people = useMemo(
    () => Array.from(new Map(entries.map((entry) => [entry.personId, entry])).values()),
    [entries],
  );
  const rows = useMemo(
    () => entries
      .filter((entry) => !hidden.includes(entry.personId))
      .flatMap((entry) => (shiftSegments(entry.shift.start, entry.shift.end) ?? []).map((segment) => ({
        person: entry.personId,
        name: entry.name,
        start: entry.shift.start,
        end: entry.shift.end,
        from: segment.from,
        to: segment.to,
        color: entry.color,
      }))),
    [entries, hidden],
  );
  const definition = useMemo(() => defineChart({
    marks: [barY(rows, {
      x: "person",
      y1: "from",
      y2: "to",
      fill: (row) => row.color,
      inset: 8,
      radius: 10,
    })],
    scales: {
      x: {
        scale: () => scaleBand<string>().padding(0.25),
        axis: {
          ticks: {
            format: (value) => people.find((person) => person.personId === value)?.name ?? String(value),
          },
        },
      },
      y: {
        scale: scaleLinear().domain([0, 24]),
        reverse: true,
        side: "right",
        grid: true,
        axis: {
          ticks: {
            values: [0, 4, 8, 12, 16, 20, 24],
            format: (value) => `${String(value).padStart(2, "0")}:00`,
          },
        },
      },
    },
    focusRing: false,
    tooltip: {
      use: tooltip,
      format: (point) => `${point.datum.name}\n${point.datum.start}–${point.datum.end}`,
    },
  }), [rows, people]);

  return (
    <Drawer isOpen onOpenChange={(open) => { if (!open) onClose(); }}>
      <Drawer.Backdrop>
        <Drawer.Content placement="bottom" className="day-chart-drawer">
          <Drawer.Dialog className="day-chart-dialog">
            <Drawer.Header>
              <Drawer.Heading>{format(parseISO(date), "dd.MM.yyyy")}</Drawer.Heading>
            </Drawer.Header>
            <Drawer.Body className="day-chart-body">
              <div className="flex flex-wrap gap-2" aria-label="Люди на диаграмме">
                {people.map((person) => (
                  <ToggleButton
                    key={person.personId}
                    isSelected={!hidden.includes(person.personId)}
                    className="rounded-full"
                    onChange={(selected) => setHidden((current) =>
                      selected
                        ? current.filter((id) => id !== person.personId)
                        : [...current, person.personId],
                    )}
                  >
                    <span style={{ color: person.color }}>●</span> {person.name}
                  </ToggleButton>
                ))}
              </div>
              {rows.length > 0 ? (
                <div className="day-chart-plot">
                  <Chart
                    className="day-chart-surface"
                    definition={definition}
                    style={{ height: "100%" }}
                    ariaLabel="Диаграмма смен за день"
                  />
                </div>
              ) : (
                <p>{people.length ? "Все люди скрыты" : "В этот день смен нет"}</p>
              )}
            </Drawer.Body>
            <Drawer.Footer />
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
