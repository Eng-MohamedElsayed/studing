import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, Length } from 'class-validator';

export class CreateUserDto {
  @ApiPropertyOptional({ example:"mohamed elsayed" })
  @IsString()
  @Length(2, 100)
  name!: string;

  @ApiPropertyOptional({ example:"mohamed@gmail.com" })
  @IsEmail()
  email!: string;
}
