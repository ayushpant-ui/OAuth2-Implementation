
import { Controller, Get, Res,Query } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service.js';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService, private configService: ConfigService) {}

  @Get('google')
  async googleLogin(@Res() res: Response) {
    const { url, state } =
      await this.authService.generateGoogleAuthURL();

    // Store state in a short-lived browser cookie.
    res.cookie('oauth_state', state, {
      httpOnly: true,
      secure: false, // true in production with HTTPS
      sameSite: 'lax',
      path: '/auth/google/callback',
      maxAge: 5 * 60 * 1000,
    });

    // Redirect the browser to Google.
    return res.redirect(url);
  }
}
//   @Get('google/callback')
//   async googleCallback(
//     @Query('code') code: string | undefined,
//     @Query('state') state: string | undefined,
//     @Query('error') error: string | undefined,
//     @Res() res: Response,
//   ) {
//     if (error) {
//       throw new BadRequestException(`OAuth provider error: ${error}`);
//     }

//     if (!code || !state) {
//       throw new BadRequestException('Missing code or state query parameter');
//     }

//     const result = await this.authService.handleGoogleCallback(code, state);

//     const frontendUrl =
//       this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3000';

//     const redirectUrl = new URL('/callback', frontendUrl);
//     redirectUrl.searchParams.set('provider', 'google');
//     redirectUrl.searchParams.set('email', result.user.email ?? '');
//     redirectUrl.searchParams.set('name', result.user.name ?? '');
//     redirectUrl.searchParams.set('accessToken', result.appAccessToken);

//     return res.redirect(redirectUrl.toString());
//   }
// }

