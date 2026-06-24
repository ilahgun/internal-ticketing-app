import { TicketCategory, TicketStatus } from '@prisma/client';

export class QueryTicketDto {
  search?: string;
  status?: TicketStatus;
  category?: TicketCategory;
  page?: string;
  limit?: string;
}
