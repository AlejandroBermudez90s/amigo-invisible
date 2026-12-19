export interface Participant {
  id: string;
  name: string;
  email: string;
}

export interface Exclusion {
  id: string;
  fromId: string;
  toId: string;
  mutual: boolean;
}

export type DeliveryMode = "secret-link" | "direct";

export interface EventDetails {
  title: string;
  budget: string;
  eventDate: string;
  location: string;
  customMessage: string;
}

export interface DrawRequest {
  participants: Participant[];
  exclusions: Exclusion[];
  event: EventDetails;
  mode: DeliveryMode;
  organizerPassword?: string;
}

export interface RevealPayload {
  giverName: string;
  receiverName: string;
  eventTitle: string;
  budget: string;
  eventDate: string;
  location: string;
  customMessage: string;
  createdAt: string;
}
