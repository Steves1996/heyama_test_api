import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateObjectDto {
  @ApiProperty({
    description: 'Titre de l\'objet',
    example: 'Mon bel objet',
    required: false,
  })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({
    description: 'Description de l\'objet',
    example: 'Ceci est la description de mon objet',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;
}
