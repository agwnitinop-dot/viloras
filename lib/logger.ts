/**
 * Vilora's Logger Utility
 *
 * Provides consistent, structured logging across the entire application.
 * All levels output in every environment so that Vercel Function Logs
 * capture diagnostic information in production.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

function formatMessage(level: LogLevel, args: unknown[]): string {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  return `${prefix} ${args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")}`;
}

export const logger = {
  debug: (...args: unknown[]) => {
    console.debug(formatMessage("debug", args));
  },
  info: (...args: unknown[]) => {
    console.log(formatMessage("info", args));
  },
  warn: (...args: unknown[]) => {
    console.warn(formatMessage("warn", args));
  },
  error: (...args: unknown[]) => {
    console.error(formatMessage("error", args));
  },
};
