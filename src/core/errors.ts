export enum ExitCode {
  Success = 0,
  GeneralError = 1,
  InvalidArguments = 2,
  ValidationError = 3,
  NetworkError = 4,
  FileSystemError = 5,
  ConfigError = 6,
}

interface GhProfileErrorOptions extends ErrorOptions {
  status?: number;
}

/** An expected failure with a user-readable message and a CLI exit code. */
export class GhProfileError extends Error {
  /** 404 for an unknown user, 429 for a rate limit; otherwise unset. */
  readonly status?: number;

  constructor(
    message: string,
    public readonly code: ExitCode = ExitCode.GeneralError,
    options: GhProfileErrorOptions = {},
  ) {
    super(message, options);
    this.status = options.status;
    this.name = 'GhProfileError';
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
