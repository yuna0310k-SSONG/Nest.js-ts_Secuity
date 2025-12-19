import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

@Injectable()
export class JwsAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    const rawAuthHeader =
      request.headers['authorization'] ?? request.headers['Authorization'];

    // ✅ 배열 처리 (핵심 수정)
    const authHeader = Array.isArray(rawAuthHeader)
      ? rawAuthHeader[0]
      : rawAuthHeader;

    if (!authHeader) {
      throw new UnauthorizedException('토큰이 없습니다');
    }

    // 'Bearer <token>' 형식 체크
    const [type, token] = authHeader.split(' ');
    if (!token || type.toLowerCase() !== 'bearer') {
      throw new UnauthorizedException('토큰이 유효하지 않습니다');
    }

    try {
      await this.jwtService.verifyAsync(token);
      return true;
    } catch {
      throw new UnauthorizedException('토큰이 유효하지 않습니다');
    }
  }
}
