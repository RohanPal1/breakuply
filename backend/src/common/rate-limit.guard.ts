import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly redis: RedisService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<{
      ip?: string;
      user?: { userId?: string };
      route?: { path?: string };
    }>();

    const identifier = req.user?.userId ?? req.ip ?? 'anon';
    const route = req.route?.path ?? 'global';
    const key = `rl:${route}:${identifier}`;

    try {
      const client = this.redis.getClient();
      const count = await client.incr(key);
      if (count === 1) {
        await client.expire(key, 60);
      }
      if (count > 20) {
        throw new HttpException('Too many requests. Please slow down.', HttpStatus.TOO_MANY_REQUESTS);
      }
    } catch (err) {
      if (err instanceof HttpException) throw err;
      // Fail open if Redis is temporarily unavailable
    }

    return true;
  }
}
