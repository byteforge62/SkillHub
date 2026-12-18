import { useCallback, useEffect, useRef, useState } from "react";

const getRecognition = () => {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

const ERROR_MESSAGES = {
  "not-allowed": "Microphone access is blocked. Allow it in your browser settings.",
  "service-not-allowed": "Voice search is blocked in this browser.",
  "no-speech": "No speech was heard. Try again and speak clearly.",
  "audio-capture": "No microphone was found on this device.",
  network: "Voice search needs a network connection.",
};

/**
 * Wraps the browser Speech Recognition API. The hook stays safe when the
 * browser has no support: `supported` is false and `start` does nothing.
 */
const useVoiceSearch = ({ onResult, lang } = {}) => {
  const [supported] = useState(() => Boolean(getRecognition()));
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef(null);
  const onResultRef = useRef(onResult);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // The engine may already be stopped.
    }
  }, []);

  const start = useCallback(() => {
    const Recognition = getRecognition();

    if (!Recognition) {
      setError("Voice search is not supported in this browser.");
      return;
    }

    setError("");

    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore a stale session.
    }

    const recognition = new Recognition();
    recognition.lang = lang || navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();

      if (transcript) onResultRef.current?.(transcript);
    };

    recognition.onerror = (event) => {
      setError(
        ERROR_MESSAGES[event.error] || "Voice search stopped. Try again.",
      );
      setListening(false);
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setError("Voice search could not start.");
      setListening(false);
    }
  }, [lang]);

  const toggle = useCallback(() => {
    if (listening) {
      stop();
    } else {
      start();
    }
  }, [listening, start, stop]);

  const clearError = useCallback(() => setError(""), []);

  useEffect(
    () => () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Nothing to clean up.
      }
    },
    [],
  );

  return { supported, listening, error, start, stop, toggle, clearError };
};

export default useVoiceSearch;
