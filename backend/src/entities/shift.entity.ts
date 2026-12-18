import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type ShiftRule =
  | { type: 'weekly' }
  | { type: 'cycle'; work: number; off: number }
  | { type: 'weekdays'; days: number[] };

export type ShiftRecurrence = {
  rule: ShiftRule;
  presetName?: string;
  // Older series have no setting and keep including days off that match their rule.
  includeDaysOff?: boolean;
  // Missing dates use the series defaults; null cancels that occurrence.
  exceptions: Record<string, { end: string; note: string | null; timeZone?: string } | null>;
};

@Entity()
@Index(['userId', 'date', 'start', 'recordKey'], { unique: true })
@Index(['userId', 'revision'])
export class Shift {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  /** YYYY-MM-DD */
  @Column()
  date: string;

  /** HH:mm */
  @Column()
  start: string;

  /** HH:mm */
  @Column()
  end: string;

  // The wall-clock fields retain the schedule's calendar and recurrence rules.
  // Older records do not have a known time zone and keep their original behavior.
  @Column({ type: 'varchar', nullable: true })
  timeZone: string | null;

  @Column({ type: 'varchar', nullable: true })
  note: string | null;

  // Single shifts use the default key; a series uses the request ID for retries.
  @Column({ default: 'single' })
  recordKey: string;

  @Column({ type: 'varchar', nullable: true })
  throughDate: string | null;

  @Column({ type: 'simple-json', nullable: true })
  recurrence: ShiftRecurrence | null;

  // The most recently applied matching series wins when series overlap.
  @Column({ default: 0 })
  revision: number;
}
