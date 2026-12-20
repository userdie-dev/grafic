import { Surface, Typography } from "@heroui/react";
import { ChevronDown, Copy, Plus } from "lucide-react";

const week: { label: string; date: number; marker?: string; selected?: boolean }[] = [
  { label: "Пн", date: 8, marker: "bg-focus" },
  { label: "Вт", date: 9 },
  { label: "Ср", date: 10, marker: "bg-focus", selected: true },
  { label: "Чт", date: 11, marker: "bg-success" },
  { label: "Пт", date: 12 },
  { label: "Сб", date: 13, marker: "bg-focus" },
  { label: "Вс", date: 14 },
];

const calendar = (
  <div className="flex flex-col items-center gap-3">
    <Typography className="self-start text-base font-bold">Июнь</Typography>
    <div className="grid w-full grid-cols-7 gap-1 text-center">
      {week.map(({ label, date, marker, selected }) => (
        <div key={date} className="flex min-w-0 flex-col gap-1">
          <Typography type="body-sm" className="text-muted">{label}</Typography>
          <div className={`flex h-11 flex-col items-center justify-center gap-1 rounded-xl border ${
            selected ? "border-focus bg-accent/15" : "border-border bg-surface"
          }`}>
            <Typography className="text-sm font-bold tabular-nums">{date}</Typography>
            <span className={`size-1.5 rounded-full ${marker ?? "invisible"}`} />
          </div>
        </div>
      ))}
    </div>
    <div className="flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-accent-foreground">
      <Plus className="size-4" />
      <Typography className="text-sm font-bold">Добавить смену</Typography>
    </div>
  </div>
);

const shift = (
  <div className="flex flex-col gap-3">
    <div className="flex flex-col gap-1.5">
      <Typography className="text-sm font-bold">Тип графика</Typography>
      <div className="flex items-center justify-between rounded-xl border border-focus bg-accent/15 px-3 py-2">
        <Typography className="text-sm font-bold">Пресет</Typography>
        <ChevronDown className="size-4 text-muted" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      {[["Начало", "09:00"], ["Конец", "18:00"]].map(([label, time]) => (
        <div key={label} className="flex flex-col gap-1">
          <Typography type="body-sm" className="text-muted">{label}</Typography>
          <Typography className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xl font-bold tabular-nums">
            {time}
          </Typography>
        </div>
      ))}
    </div>
  </div>
);

const share = (
  <div className="flex flex-col gap-3">
    <Typography className="text-base font-bold">Поделиться графиком</Typography>
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-focus bg-accent/15 px-3 py-4">
      <Typography className="font-mono text-2xl font-bold tracking-wide">K7M4RX</Typography>
      <div className="rounded-xl bg-accent p-2 text-accent-foreground">
        <Copy className="size-5" />
      </div>
    </div>
  </div>
);

const friends = (
  <div className="flex flex-col gap-3">
    <Typography className="text-base font-bold">Введите код друга</Typography>
    <div className="grid grid-cols-6 gap-1">
      {["P", "4", "N", "7", "", ""].map((character, index) => (
        <div key={index} className={`grid h-12 min-w-0 place-items-center rounded-xl border ${
          index === 4 ? "border-focus bg-accent/15" : "border-border bg-surface"
        }`}>
          {index === 4
            ? <span className="h-5 w-0.5 rounded-full bg-focus" />
            : <Typography className="font-mono text-lg font-bold">{character}</Typography>}
        </div>
      ))}
    </div>
  </div>
);

const illustrations = { calendar, shift, share, friends };

export default function GuideIllustration({ kind }: { kind: keyof typeof illustrations }) {
  return (
    <Surface
      aria-hidden="true"
      data-guide-illustration={kind}
      className="grid min-h-48 w-full shrink-0 items-center rounded-3xl border border-border bg-accent/5 px-3 py-4"
    >
      <div className="mx-auto w-full max-w-72">{illustrations[kind]}</div>
    </Surface>
  );
}
