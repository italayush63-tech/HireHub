"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import {
  getSavedJobs,
  JobApiError,
  removeSavedJob as removeSavedJobRequest,
  saveJob,
} from "@/lib/jobs-api";
import type { SavedJobResponse } from "@/types/job-api";

type SavedJobsContextValue = {
  savedJobs: SavedJobResponse[];
  savedJobIds: number[];
  isLoading: boolean;
  error: string;
  toggleSavedJob: (id: number) => Promise<void>;
  removeSavedJob: (id: number) => Promise<void>;
  forgetSavedJob: (id: number) => void;
  retry: () => void;
};

const SavedJobsContext = createContext<SavedJobsContextValue | null>(null);

export function SavedJobsProvider({ children }: { children: ReactNode }) {
  const {
    user,
    accessToken,
    isLoading: isAuthLoading,
    refreshAccessToken,
  } = useAuth();
  const [savedJobState, setSavedJobState] = useState<{
    userId: number;
    accessToken: string | null;
    attempt: number;
    savedJobs: SavedJobResponse[];
    error: string;
  } | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const withAccessToken = useCallback(
    async <Result,>(
      request: (token: string) => Promise<Result>,
    ): Promise<Result> => {
      let token = accessToken;
      if (!token) {
        token = await refreshAccessToken();
      }

      try {
        return await request(token);
      } catch (requestError) {
        if (!(requestError instanceof JobApiError) || requestError.status !== 401) {
          throw requestError;
        }
        token = await refreshAccessToken();
        return request(token);
      }
    },
    [accessToken, refreshAccessToken],
  );

  useEffect(() => {
    let isCurrent = true;

    if (isAuthLoading || !user) return;

    const userId = user.id;
    const requestToken = accessToken;
    void withAccessToken(getSavedJobs)
      .then((results) => {
        if (isCurrent) {
          setSavedJobState({
            userId,
            accessToken: requestToken,
            attempt: loadAttempt,
            savedJobs: results,
            error: "",
          });
        }
      })
      .catch((requestError: unknown) => {
        if (isCurrent) {
          setSavedJobState({
            userId,
            accessToken: requestToken,
            attempt: loadAttempt,
            savedJobs: [],
            error:
              requestError instanceof Error
                ? requestError.message
                : "Unable to load your saved jobs.",
          });
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [accessToken, isAuthLoading, loadAttempt, user, withAccessToken]);

  const isStateCurrent =
    user !== null &&
    savedJobState?.userId === user.id &&
    savedJobState.accessToken === accessToken &&
    savedJobState.attempt === loadAttempt;
  const savedJobs = useMemo(
    () => (isStateCurrent ? savedJobState?.savedJobs ?? [] : []),
    [isStateCurrent, savedJobState],
  );
  const error = isStateCurrent ? savedJobState?.error ?? "" : "";
  const isLoading = isAuthLoading || (user !== null && !isStateCurrent);

  const removeSavedJob = useCallback(
    async (id: number) => {
      await withAccessToken((token) => removeSavedJobRequest(id, token));
      const currentUserId = user?.id;
      setSavedJobState((current) => {
        if (!current || current.userId !== currentUserId) return current;
        return {
          ...current,
          savedJobs: current.savedJobs.filter(
            (savedJob) => savedJob.jobId !== id,
          ),
        };
      });
    },
    [user?.id, withAccessToken],
  );

  const toggleSavedJob = useCallback(
    async (id: number) => {
      if (savedJobs.some((savedJob) => savedJob.jobId === id)) {
        await removeSavedJob(id);
        return;
      }

      const savedJob = await withAccessToken((token) => saveJob(id, token));
      const currentUserId = user?.id;
      setSavedJobState((current) => {
        if (!current || current.userId !== currentUserId) return current;
        return {
          ...current,
          savedJobs: current.savedJobs.some(
            (existing) => existing.jobId === id,
          )
            ? current.savedJobs
            : [savedJob, ...current.savedJobs],
        };
      });
    },
    [removeSavedJob, savedJobs, user?.id, withAccessToken],
  );

  const forgetSavedJob = useCallback((id: number) => {
    setSavedJobState((current) =>
      current
        ? {
            ...current,
            savedJobs: current.savedJobs.filter(
              (savedJob) => savedJob.jobId !== id,
            ),
          }
        : current,
    );
  }, []);

  const retry = useCallback(() => {
    setLoadAttempt((current) => current + 1);
  }, []);

  const savedJobIds = savedJobs.map((savedJob) => savedJob.jobId);

  return (
    <SavedJobsContext.Provider
      value={{
        savedJobs,
        savedJobIds,
        isLoading,
        error,
        toggleSavedJob,
        removeSavedJob,
        forgetSavedJob,
        retry,
      }}
    >
      {children}
    </SavedJobsContext.Provider>
  );
}

export function useSavedJobs() {
  const context = useContext(SavedJobsContext);

  if (!context) {
    throw new Error("useSavedJobs must be used within SavedJobsProvider.");
  }

  return context;
}
