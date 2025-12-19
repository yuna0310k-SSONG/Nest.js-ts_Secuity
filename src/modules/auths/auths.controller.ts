import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthsService } from './auths.service';
import { LoginDto } from './dto/login.dto';
import type { Request } from 'express';

@Controller('auths')
export class AuthsController {
  constructor(private readonly authsService: AuthsService) {}

  @Post('/login')
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res) {
    const user = await this.authsService.login(loginDto);
    const accessToken = this.authsService.generateAccessToken(user);
    const refreshToken = await this.authsService.generateRefreshToken(user); //쿠키에다가
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
    });

    return accessToken;
  }
  @Post('/refresh')
  async refresh(@Req() request: Request) {
    const { refreshToken } = request.cookies;
    if (!refreshToken) throw new UnauthorizedException('리프레쉬 토큰 없음');
    this.authsService.generateAccessToken();
  }
}
