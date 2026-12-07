import { Column, Entity, Index, ManyToOne, PrimaryColumn } from 'typeorm';
import { User } from './user.entity.js';

@Entity()
export class DeviceCredential {
  @PrimaryColumn()
  tokenHash: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  user: User;

  /** Only pending, single-use codes have an expiry. */
  @Index()
  @Column({ type: Date, nullable: true })
  expiresAt: Date | null;
}
