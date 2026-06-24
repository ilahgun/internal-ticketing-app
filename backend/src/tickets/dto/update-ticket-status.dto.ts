import { IsEnum, IsNotEmpty } from 'class-validator';
import { TicketStatus } from '@prisma/client';

export class UpdateTicketStatusDto {
  @IsNotEmpty()
  @IsEnum(TicketStatus, {
    message: 'Status harus salah satu dari: OPEN, IN_PROGRESS, DONE, REJECTED',
  })
  status!: TicketStatus;
}
