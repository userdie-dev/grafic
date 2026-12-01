export type SocialLink = {
  id: string;
  platform: "telegram" | "vk" | "discord" | "steam" | "whatsapp";
  url: string;
};

export type Friend = {
  id: string;
  name: string;
  color: string;
  socialLinks?: SocialLink[];
};

export interface FriendsState {
  friends: Friend[];
}

export interface FriendsActions {
  addFriend: (friend: Friend) => void;
  editFriend: (friend: Friend) => void;
  deleteFriend: (id: Friend["id"]) => void;
  getFriendById: (id: Friend["id"]) => Friend;
}

export interface FriendsStore extends FriendsState {
  actions: FriendsActions;
}
