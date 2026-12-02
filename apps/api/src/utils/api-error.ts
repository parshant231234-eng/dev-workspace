import type { ApiError, ApiErrorField } from '@vastrakart/shared';

export class AppError extends Error implements ApiError {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly fields?: ApiErrorField[];

  constructor(
    code: string,
    message: string,
    statusCode = 400,
    fields?: ApiErrorField[],
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
    this.fields = fields;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
