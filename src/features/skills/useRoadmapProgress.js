import { useEffect, useMemo } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import useCurrentUser from "@/features/auth/hooks/useCurrentUser";

import { getRoadmapProgress, saveRoadmapProgress } from "./api/skillTreeApi";
import { readProgress, writeProgress } from "./roadmapProgressStorage";

/**
 * Loads roadmap marks for one key. Guests read browser marks only and send no
 * account request. A signed-in learner gets the union of account and browser
 * marks. Browser marks that are not on the account are copied to the account
 * on this first load, so a guest's work is never hidden after sign-in.
 */
const useRoadmapProgress = (key) => {
  const { data: user, isLoading: authLoading } = useCurrentUser();
  const signedIn = Boolean(user);

  const progressQuery = useQuery({
    queryKey: ["roadmaps", "external", "progress", key],
    queryFn: () => getRoadmapProgress(key),
    enabled: signedIn,
    retry: false,
  });

  const accountIds = progressQuery.data?.data?.stepIds;
  const accountLoaded = signedIn && progressQuery.isSuccess;
  const remote = useMemo(
    () => (Array.isArray(accountIds) ? accountIds : []),
    [accountIds],
  );

  const merged = useMemo(() => {
    if (!accountLoaded) return null;
    return [...new Set([...readProgress(key), ...remote])];
  }, [accountLoaded, key, remote]);

  const { mutate: pushProgress } = useMutation({
    mutationFn: (stepIds) => saveRoadmapProgress(key, stepIds),
  });

  useEffect(() => {
    if (!merged) return;

    const guestMarks = merged.filter((id) => !remote.includes(id));
    if (guestMarks.length === 0) return;

    writeProgress(key, new Set(merged));
    pushProgress(merged);
  }, [merged, remote, key, pushProgress]);

  const ready = !authLoading && !(signedIn && progressQuery.isLoading);
  const initialDone = merged ?? [...readProgress(key)];

  return { ready, signedIn, initialDone };
};

export default useRoadmapProgress;
