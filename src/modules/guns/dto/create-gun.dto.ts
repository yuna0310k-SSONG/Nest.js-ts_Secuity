import { IsNotEmpty, IsString } from 'class-validator';

export class CreateGunDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}
