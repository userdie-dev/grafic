export type Device = {
  userId: string;
  token: string;
  shareCode: string;
};

export type Shift = {
  id: string;
  userId: string;
  date: string;
  start: string;
  end: string;
  note: string | null;
};

export type ShiftInput = Omit<Shift, "id" | "userId" | "note"> & {
  note?: string;
};

export type Subscription = {
  id: string;
  subscriberId: string;
  ownerId: string;
};

export type FriendSchedule = Subscription & {
  shifts: Shift[];
};

export type ShareCode = {
  shareCode: string;
};

export type DeleteResult = {
  deleted: boolean;
};
