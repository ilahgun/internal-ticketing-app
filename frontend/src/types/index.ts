export type Role = "ADMIN" | "USER";

export type TicketStatus = "OPEN" | "IN_PROGRESS" | "DONE" | "REJECTED";

export type TicketCategory =
  | "HARDWARE"
  | "SOFTWARE"
  | "NETWORK"
  | "ACCOUNT"
  | "OTHER";

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Ticket {
  id: string;
  title: string;
  category: TicketCategory;
  priority: TicketPriority;
  description: string;
  status: TicketStatus;
  attachmentUrl?: string | null;
  createdBy: string;
  assignedTo?: string | null;
  creator?: User;
  assignee?: User | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  role: Role;
  total: number;
  open?: number;
  inProgress?: number;
  done: number;
  rejected?: number;
  running?: number;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  userId: string;
  comment: string;
  createdAt: string;
  user?: User;
}

export interface TicketActivity {
  id: string;
  ticketId: string;
  userId: string;
  activity: string;
  oldStatus?: TicketStatus | null;
  newStatus?: TicketStatus | null;
  createdAt: string;
  user?: User;
}

export interface TicketDetail extends Ticket {
  comments: TicketComment[];
  activities: TicketActivity[];
}
