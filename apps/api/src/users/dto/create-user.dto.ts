import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsIn } from 'class-validator';
import type { Role } from '@qa/types';

export class CreateUserDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty()
  @IsEmail()
  email!: string;

  @ApiProperty({ description: 'Minimum 8 characters' })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty({ enum: ['Admin', 'QALead', 'User'] })
  @IsIn(['Admin', 'QALead', 'User'])
  role!: Role;
}
