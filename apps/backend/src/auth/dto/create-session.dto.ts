import { IsString, MaxLength } from 'class-validator';

export class CreateSessionDto {
  /** Firebase ID token (JWT) obtained from the client SDK's Google sign-in. */
  @IsString()
  @MaxLength(8192)
  idToken: string;
}
