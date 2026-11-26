import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeLesson } from "../api/enrollmentApi";

const useCompleteLesson = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ enrollmentId, lessonId }) =>
      completeLesson(enrollmentId, lessonId),
    // The completion response includes derived progress, but the sidebar and
    // dashboard read the enrollment list, so refetch it rather than patching
    // two different caches by hand.
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["my-enrollments"],
      }),
  });
};

export default useCompleteLesson;
