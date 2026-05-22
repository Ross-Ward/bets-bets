import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function to merge Tailwind CSS classes.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format odds to 2 decimal places.
 */
export function formatOdds(odds: number): string {
  return odds.toFixed(2);
}

/**
 * Format date to readable string.
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/**
 * Format date to time only.
 */
export function formatTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/**
 * Check if event is starting soon (within 1 hour).
 */
export function isStartingSoon(startTime: string): boolean {
  const eventTime = new Date(startTime);
  const now = new Date();
  const diff = eventTime.getTime() - now.getTime();
  return diff > 0 && diff <= 60 * 60 * 1000; // Within 1 hour
}

