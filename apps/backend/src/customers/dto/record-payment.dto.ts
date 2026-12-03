import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class RecordPaymentDto {
  /** Amount in taka. Must be > 0 and no more than the outstanding due. */
  @IsInt()
  @Min(1)
  amount: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  method?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;
}
