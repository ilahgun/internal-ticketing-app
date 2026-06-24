import { IsNotEmpty, IsString } from 'class-validator';

export class AssignTicketDto {
  @IsString({
    message: 'Assigned user harus berupa string',
  })
  @IsNotEmpty({
    message: 'Assigned user wajib diisi',
  })
  assignedTo!: string;
}
