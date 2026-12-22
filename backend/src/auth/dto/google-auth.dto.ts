import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GoogleAuthDto {
  @ApiProperty({ description: 'ID token emitido pelo Google Identity Services' })
  @IsString()
  @IsNotEmpty({ message: 'O token do Google é obrigatório' })
  credential: string;
}
