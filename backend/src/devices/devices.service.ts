import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'crypto';
import { IsNull, LessThanOrEqual, MoreThan, Repository } from 'typeorm';
import { DeviceCredential } from '../entities/device-credential.entity.js';
import { User } from '../entities/user.entity.js';

// no 0/O/1/I/L to keep codes readable when typed by hand
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 6;
const LINK_CODE_TTL_MS = 10 * 60_000;

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(DeviceCredential) private readonly credentials: Repository<DeviceCredential>,
  ) {}

  async register() {
    const token = randomBytes(32).toString('base64url');
    const user = await this.users.save(
      this.users.create({ tokenHash: hashToken(token), shareCode: await this.uniqueCode() }),
    );
    return { userId: user.id, token, shareCode: user.shareCode };
  }

  async findByToken(token: string) {
    const tokenHash = hashToken(token);
    const original = await this.users.findOneBy({ tokenHash });
    if (original) return original;
    const linked = await this.credentials.findOne({
      where: { tokenHash, expiresAt: IsNull() },
      relations: { user: true },
    });
    return linked?.user ?? null;
  }

  async createLinkCode(user: User) {
    const now = new Date();
    const code = randomBytes(8).toString('hex').toUpperCase();
    const expiresAt = new Date(now.getTime() + LINK_CODE_TTL_MS);
    await this.credentials.delete({ expiresAt: LessThanOrEqual(now) });
    await this.credentials.insert({ tokenHash: hashToken(code), user: { id: user.id }, expiresAt });
    return { code, expiresAt };
  }

  async linkDevice(code: string) {
    const tokenHash = hashToken(code.toUpperCase());
    const pending = await this.credentials.findOne({
      where: { tokenHash, expiresAt: MoreThan(new Date()) },
      relations: { user: true },
    });
    if (!pending) throw new NotFoundException('Invalid or expired device link code');

    const token = randomBytes(32).toString('base64url');
    // Redeeming and issuing the new token are one conditional write, so only one request can win.
    const result = await this.credentials.update(
      { tokenHash, expiresAt: MoreThan(new Date()) },
      { tokenHash: hashToken(token), expiresAt: null },
    );
    if (result.affected !== 1) throw new NotFoundException('Invalid or expired device link code');
    return { userId: pending.user.id, token, shareCode: pending.user.shareCode };
  }

  async updateSocialLinks(user: User, links: Record<string, string>) {
    user.socialLinks = links;
    await this.users.save(user);
    return { socialLinks: user.socialLinks };
  }

  async regenerateCode(user: User) {
    user.shareCode = await this.uniqueCode();
    await this.users.save(user);
    return { shareCode: user.shareCode };
  }

  private async uniqueCode(): Promise<string> {
    for (;;) {
      const bytes = randomBytes(CODE_LENGTH);
      const code = Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
      if (!(await this.users.exists({ where: { shareCode: code } }))) return code;
    }
  }
}
