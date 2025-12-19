import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class ResponseFormatInterceptor implements NestInterceptor<
  unknown,
  unknown
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    const now = Date.now();

    const req = context.switchToHttp().getRequest<Request>(); // ✅ 타입 지정

    return next.handle().pipe(
      map((data: unknown) => ({
        // ✅ data 타입 명시
        success: true,
        message: 'ok',
        data,
        meta: {
          path: req.url, // ✅ 안전
          timestamp: new Date().toISOString(),
          responseTime: `${Date.now() - now}ms`,
        },
      })),
    );
  }
}
