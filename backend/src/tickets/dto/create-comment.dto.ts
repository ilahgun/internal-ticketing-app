import { IsNotEmpty, IsString } from 'class-validator';

export class CreateCommentDto {
  @IsString({
    message: 'Komentar harus berupa teks',
  })
  @IsNotEmpty({
    message: 'Komentar wajib diisi',
  })
  comment!: string;
}
