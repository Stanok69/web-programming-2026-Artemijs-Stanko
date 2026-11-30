import { useEffect, useState } from "react";
import { describeError } from "../api.ts";
import type { LoadState } from "../types.ts";

export interface FetchResult<T> {
  state: LoadState<T>;
  retry: () => void;
}

const errorMessage = (error: unknown): string => describeError(error);

export function useFetch<T>(fetcher: (signal: AbortSignal) => Promise<T>): FetchResult<T> {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load(): Promise<void> {
      try {
        const data = await fetcher(controller.signal);
        if (!controller.signal.aborted) {
          setState({ status: "success", data });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setState({ status: "error", message: errorMessage(error) });
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [fetcher, attempt]);

  function retry(): void {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return { state, retry };
}
