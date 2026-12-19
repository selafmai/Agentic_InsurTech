export class ToolError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly retryable = false,
  ) {
    super(message);
    this.name = "ToolError";
  }
}

export class ConsentError extends ToolError {
  constructor(message: string) {
    super("CONSENT_DENIED", message, false);
    this.name = "ConsentError";
  }
}

export class OracleStaleError extends ToolError {
  constructor(message: string) {
    super("ORACLE_STALE", message, false);
    this.name = "OracleStaleError";
  }
}

export class OracleTimeoutError extends ToolError {
  constructor(message: string) {
    super("ORACLE_TIMEOUT", message, true);
    this.name = "OracleTimeoutError";
  }
}