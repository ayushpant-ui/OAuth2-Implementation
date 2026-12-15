import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {createHash, randomBytes} from 'crypto'

interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope: string;
  token_type: string;
  id_token?: string;
}

interface GoogleUserInfo {
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  nonce?: string;
}

@Injectable()
export class AuthService {
    constructor(private readonly configservice:ConfigService){}

    // Temperary storage for OAuth Transaction 
    // Can replace later with redis 
    
    private oauthTransactions = new Map<
    string,
    {
        codeVerifier:string ;
        nonce: string  ; 
        expiresAt : number ; 
    }>();

    async generateGoogleAuthURL(){
        // This generates State 
        const state = randomBytes(32).toString('hex');

        //Generating PKCE Code verifier 
        const codeVerifier = randomBytes(32).toString('base64url');

        //Generating PKCE Code Challenger 
        const codeChallenger = createHash('sha256').update(codeVerifier).digest('base64url');

        // Generating OICD nounce 
        const nonce = randomBytes(32).toString('hex');

        this.oauthTransactions.set(state,{
            codeVerifier,
            nonce,
            expiresAt: Date.now() + 5*60*1000,
        });

        //constructing Google authorisation URL 
        const googleAuthURL = new URL ( 
           'https://accounts.google.com/o/oauth2/v2/auth',
        );

        googleAuthURL.searchParams.set(
            'client_id',
            this.configservice.getOrThrow<string>('GOOGLE_CLIENT_ID')
        )

        googleAuthURL.searchParams.set(
            'redirect_uri',
            this.configservice.getOrThrow<string>('GOOGLE_CALLBACK_URL')
        )

        googleAuthURL.searchParams.set(
            'response_type',
            'code'
        ) 

        googleAuthURL.searchParams.set(
            'scope',
            'openid email profile'
        )

        googleAuthURL.searchParams.set(
            'state',state
        )

        googleAuthURL.searchParams.set(
            'code_challenge',
            codeChallenger
        )

        googleAuthURL.searchParams.set(
            'code_challenge_method',
            'S256'
        )

        googleAuthURL.searchParams.set('nonce',nonce)
    
    return{
        url:googleAuthURL.toString(),
        state
    }
}

async handleGoogleCallback(code: string, state: string) {
    
    const tx = this.oauthTransactions.get(state);
    this.oauthTransactions.delete(state);

    if (!tx) {
      throw new UnauthorizedException('Invalid or already-used OAuth state');
    }

    if (Date.now() > tx.expiresAt) {
      throw new UnauthorizedException('OAuth transaction has expired');
    }

    // 2. Exchange authorization code + PKCE code_verifier for tokens
    const tokenBody = new URLSearchParams({
      client_id: this.configservice.getOrThrow<string>('GOOGLE_CLIENT_ID'),
      client_secret: this.configservice.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),
      code,
      code_verifier: tx.codeVerifier,
      grant_type: 'authorization_code',
      redirect_uri: this.configservice.getOrThrow<string>('GOOGLE_CALLBACK_URL'),
    });

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: tokenBody.toString(),
    });

    if (!tokenRes.ok) {
      const errorText = await tokenRes.text();
      throw new UnauthorizedException(`Token exchange failed: ${errorText}`);
    }

    const tokens = (await tokenRes.json()) as GoogleTokenResponse;

    // 3. Optional: Verify ID token payload & nonce
    if (tokens.id_token) {
      const payload = this.decodeJwtPayload(tokens.id_token);
      if (payload.nonce && payload.nonce !== tx.nonce) {
        throw new UnauthorizedException('OIDC nonce mismatch');
      }
    }

    // 4. Fetch user profile using the Google access_token
    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userRes.ok) {
      throw new UnauthorizedException('Failed to fetch Google user profile');
    }

    const user = (await userRes.json()) as GoogleUserInfo;

    const appAccessToken = this.createDemoSessionToken({
      sub: user.sub,
      email: user.email,
      provider: 'google',
    });

    return {
      user,
      tokens, // Handy if your playground UI wants to inspect raw OAuth tokens
      appAccessToken,
    };
  }

  private decodeJwtPayload(jwt: string): Record<string, unknown> {
    const parts = jwt.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Malformed ID token');
    }
    const json = Buffer.from(parts[1], 'base64url').toString('utf8');
    return JSON.parse(json) as Record<string, unknown>;
  }

  private createDemoSessionToken(payload: Record<string, unknown>): string {
    return Buffer.from(JSON.stringify(payload)).toString('base64url');
  }
}

