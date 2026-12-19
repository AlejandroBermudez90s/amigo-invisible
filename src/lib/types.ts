export interface Participant {
  id: string;
  name: string;
  email: string;
  familyId?: string | null;
}

export type FamilyColorKey =
  | "emerald"
  | "crimson"
  | "amber"
  | "indigo"
  | "teal"
  | "plum";

export interface FamilyGroup {
  id: string;
  name: string;
  color: FamilyColorKey;
  blockInternal: boolean;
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

export interface EmailTemplate {
  subject: string;
  subtitle: string;
  greeting: string;
  intro: string;
  buttonText: string;
  footer: string;
}

export interface DrawRequest {
  participants: Participant[];
  exclusions: Exclusion[];
  families?: FamilyGroup[];
  event: EventDetails;
  mode: DeliveryMode;
  emailTemplate?: Partial<EmailTemplate>;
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
