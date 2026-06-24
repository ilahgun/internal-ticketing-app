import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { TicketCategory, TicketPriority } from '@prisma/client';

export class CreateTicketDto {
  @IsString({
    message: 'Judul tiket harus berupa teks',
  })
  @IsNotEmpty({
    message: 'Judul tiket wajib diisi',
  })
  title!: string;

  @IsEnum(TicketCategory, {
    message:
      'Kategori harus salah satu dari: HARDWARE, SOFTWARE, NETWORK, ACCOUNT, OTHER',
  })
  category!: TicketCategory;

  @IsEnum(TicketPriority, {
    message: 'Prioritas harus salah satu dari: LOW, MEDIUM, HIGH',
  })
  priority!: TicketPriority;

  @IsString({
    message: 'Deskripsi harus berupa teks',
  })
  @IsNotEmpty({
    message: 'Deskripsi wajib diisi',
  })
  description!: string;
}
