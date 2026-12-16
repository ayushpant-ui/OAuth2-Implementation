import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {createHash, randomBytes} from 'crypto'

// interface GoogleTokenResponse {
//   access_token: string;
//   expires_in: number;
//   refresh_token?: string;
//   scope: string;
//   token_type: string;
//   id_token?: string;
// }

// interface GoogleUserInfo {
//   sub: string;
//   email?: string;
//   email_verified?: boolean;
//   name?: string;
//   picture?: string;
//   nonce?: string;
// }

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


}