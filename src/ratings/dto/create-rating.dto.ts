import { IsInt, Min, Max, IsNumber, IsPositive } from 'class-validator';

export class CreateRatingDto {
  @IsNumber()
  @IsPositive()
  storeId: number;

  @IsInt()
  @Min(1)
  @Max(5)
  value: number;
}
