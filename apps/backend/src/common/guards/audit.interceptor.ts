import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AuditService } from '../../modules/audit/audit.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly audit: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const method = req.method as string;
    const writable = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    return next.handle().pipe(
      tap(async () => {
        if (!writable) return;
        const actor = req.user?.email ?? 'system@heri.mg';
        await this.audit.log(actor, 'http', `${method} ${req.originalUrl}`, {
          params: req.params,
          query: req.query,
          body: req.body
        });
      })
    );
  }
}
