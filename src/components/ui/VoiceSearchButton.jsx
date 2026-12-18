import { Mic, Square } from "lucide-react";

import { cn } from "@/lib/cn";

/**
 * Microphone toggle for search inputs. Disabled with a clear tooltip when the
 * browser does not support speech recognition.
 */
export const VoiceSearchButton = ({
  listening = false,
  supported = true,
  onClick,
  className,
}) => {
  const label = !supported
    ? "Voice search is not supported in this browser"
    : listening
      ? "Stop voice search"
      : "Search by voice";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!supported}
      aria-pressed={listening}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-40",
        listening
          ? "animate-pulse bg-primary text-on-primary ring-2 ring-primary/25"
          : "text-text-muted hover:bg-sage hover:text-text-primary",
        className,
      )}
    >
      {listening ? (
        <Square size={12} fill="currentColor" aria-hidden="true" />
      ) : (
        <Mic size={15} strokeWidth={1.9} aria-hidden="true" />
      )}
    </button>
  );
};

export default VoiceSearchButton;
