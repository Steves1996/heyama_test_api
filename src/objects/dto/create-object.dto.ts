import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateObjectDto {
  @ApiProperty({
    description: 'Titre de l\'objet',
    example: 'Mon bel objet',
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({
    description: 'Description de l\'objet',
    example: 'Ceci est la description de mon objet',
  })
  @IsString()
  @IsNotEmpty()
  description: string;
}
