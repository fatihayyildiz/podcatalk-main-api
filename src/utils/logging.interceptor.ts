import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const startTime = Date.now();

    // Extract relevant request information
    const { method, originalUrl, ip, headers } = request;
    const userAgent = headers['user-agent'] || '';
    const userId = (request as any).user?.id || 'anonymous';

    // Log incoming request
    this.logger.log(
      `🔵 ${method} ${originalUrl} - ${ip} - User: ${userId} - ${userAgent}`,
    );

    // Log request body for POST/PUT/PATCH (exclude sensitive data)
    if (['POST', 'PUT', 'PATCH'].includes(method) && request.body) {
      const sanitizedBody = this.sanitizeRequestBody(request.body);
      this.logger.debug(`Request Body: ${JSON.stringify(sanitizedBody)}`);
    }

    // Log query parameters if present
    if (Object.keys(request.query).length > 0) {
      this.logger.debug(`Query Params: ${JSON.stringify(request.query)}`);
    }

    return next.handle().pipe(
      tap((data) => {
        const duration = Date.now() - startTime;
        const { statusCode } = response;

        // Determine log level based on status code
        const logLevel = this.getLogLevel(statusCode);
        const emoji = this.getStatusEmoji(statusCode);

        // Log successful response
        this.logger[logLevel](
          `${emoji} ${method} ${originalUrl} - ${statusCode} - ${duration}ms - User: ${userId}`,
        );

        // Log response body for development/debugging (only for errors or when explicitly needed)
        if (statusCode >= 400 && data) {
          const sanitizedResponse = this.sanitizeResponseBody(data);
          this.logger.debug(
            `Response Body: ${JSON.stringify(sanitizedResponse)}`,
          );
        }
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;
        const statusCode = error.status || 500;

        // Log error response
        this.logger.error(
          `❌ ${method} ${originalUrl} - ${statusCode} - ${duration}ms - User: ${userId} - Error: ${error.message}`,
        );

        // Log error details
        if (error.response) {
          const sanitizedError = this.sanitizeResponseBody(error.response);
          this.logger.debug(
            `Error Response: ${JSON.stringify(sanitizedError)}`,
          );
        }

        // Log stack trace for development
        if (process.env.NODE_ENV !== 'production' && error.stack) {
          this.logger.debug(`Stack Trace: ${error.stack}`);
        }

        throw error;
      }),
    );
  }

  private sanitizeRequestBody(body: any): any {
    if (!body || typeof body !== 'object') {
      return body;
    }

    const sensitiveFields = [
      'password',
      'token',
      'accessToken',
      'refreshToken',
      'secret',
      'key',
      'apiKey',
      'authorization',
      'auth',
      'credential',
      'pass',
      'pwd',
    ];

    const sanitized = { ...body };

    for (const field of sensitiveFields) {
      if (field in sanitized) {
        sanitized[field] = '***REDACTED***';
      }
    }

    // Handle nested objects
    for (const key in sanitized) {
      if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
        sanitized[key] = this.sanitizeRequestBody(sanitized[key]);
      }
    }

    return sanitized;
  }

  private sanitizeResponseBody(body: any): any {
    if (!body || typeof body !== 'object') {
      return body;
    }

    const sensitiveFields = [
      'password',
      'token',
      'accessToken',
      'refreshToken',
      'secret',
      'key',
      'apiKey',
    ];

    const sanitized = { ...body };

    for (const field of sensitiveFields) {
      if (field in sanitized) {
        sanitized[field] = '***REDACTED***';
      }
    }

    // Handle nested objects
    for (const key in sanitized) {
      if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
        sanitized[key] = this.sanitizeResponseBody(sanitized[key]);
      }
    }

    return sanitized;
  }

  private getLogLevel(statusCode: number): 'log' | 'warn' | 'error' {
    if (statusCode >= 500) {
      return 'error';
    } else if (statusCode >= 400) {
      return 'warn';
    }
    return 'log';
  }

  private getStatusEmoji(statusCode: number): string {
    if (statusCode >= 200 && statusCode < 300) {
      return '✅'; // Success
    } else if (statusCode >= 300 && statusCode < 400) {
      return '🔄'; // Redirect
    } else if (statusCode >= 400 && statusCode < 500) {
      return '⚠️'; // Client Error
    } else if (statusCode >= 500) {
      return '❌'; // Server Error
    }
    return '🔵'; // Default
  }
}
