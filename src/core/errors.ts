export enum ExitCode {
  Success = 0,
  GeneralError = 1,
  InvalidArguments = 2,
  ValidationError = 3,
  NetworkError = 4,
  FileSystemError = 5,
  ConfigError = 6,
}

/** An expected failure with a user-readable message and a CLI exit code. */
export class GhProfileError extends Error {
  constructor(
    message: string,
    public readonly code: ExitCode = ExitCode.GeneralError,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'GhProfileError';
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
