import { BadRequestException, Injectable } from '@nestjs/common';

export interface SessionResult {
  verified: false;
  uid: string | null;
  claims: Record<string, unknown> | null;
  note: string;
}

const NOT_CONFIGURED_NOTE =
  'Server-side token verification needs the Firebase Admin SDK service-account key — not configured; token is NOT verified';

/**
 * Auth is deliberately NOT verified server-side in this build: only the
 * Firebase web config was provided, never a service-account private key, so
 * the Firebase Admin SDK cannot be initialised. The ID token's payload is
 * decoded (base64url) for inspection only — its contents are untrusted and
 * must never be treated as an authenticated identity. See
 * src/firebase/README.md for how to enable real verification.
 */
@Injectable()
export class AuthService {
  status() {
    return {
      firebaseProjectIdConfigured: Boolean(process.env.FIREBASE_PROJECT_ID),
      adminSdk: false,
    };
  }

  createSession(idToken: string): SessionResult {
    const claims = this.decodePayload(idToken);
    return {
      verified: false,
      uid:
        claims && typeof claims.sub === 'string' ? claims.sub : null,
      claims,
      note: NOT_CONFIGURED_NOTE,
    };
  }

  private decodePayload(
    idToken: string,
  ): Record<string, unknown> | null {
    const parts = idToken.split('.');
    if (parts.length !== 3) {
      throw new BadRequestException('idToken is not a well-formed JWT');
    }
    try {
      const json = Buffer.from(parts[1], 'base64url').toString('utf8');
      const parsed: unknown = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return null;
      }
      return parsed as Record<string, unknown>;
    } catch {
      throw new BadRequestException('idToken payload could not be decoded');
    }
  }
}
