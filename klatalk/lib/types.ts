export type ContactType = "ai" | "human";

export type Contact = {
  id: string;
  name: string;
  type: ContactType;
  avatar: string; // emoji
  statusMessage: string;
};

export type ChatMessage = {
  id: string;
  roomId: string;
  from: "me" | "them";
  text: string;
  ts: number;
};
