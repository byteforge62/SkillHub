import { useMutation } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";

import Button from "@/components/ui/Button";

import { generateStudyPack } from "../api/studyPackApi";

const errorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "The study pack could not be generated.";

/**
 * Turns one lesson resource into a summary and a set of flashcards. The model
 * works from the resource URL, so nothing is invented from the lesson body.
 */
export const StudyPackPanel = ({ resource }) => {
  const mutation = useMutation({ mutationFn: generateStudyPack });
  const pack = mutation.data?.data;
  const canGenerate = Boolean(resource?.url);

  return (
    <div className="mt-5 rounded-2xl border border-[color:var(--color-line)] bg-sage/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-primary-strong">
            <Sparkles size={13} aria-hidden="true" />
            Study pack
          </p>
          <p className="mt-1 text-[12.5px] leading-5 text-text-muted">
            {canGenerate
              ? "Three summary points and five flashcards from this resource."
              : "This resource needs a link before a study pack can be generated."}
          </p>
        </div>

        <Button
          size="sm"
          variant="secondary"
          loading={mutation.isPending}
          disabled={!canGenerate}
          onClick={() =>
            mutation.mutate({ url: resource.url, title: resource.title })
          }
        >
          Generate study pack
        </Button>
      </div>

      {mutation.isError && (
        <p className="mt-3 text-[12.5px] leading-5 text-error" role="alert">
          {errorMessage(mutation.error)}
        </p>
      )}

      {pack && (
        <div className="mt-4 space-y-4 border-t border-[color:var(--color-line)] pt-4">
          <div>
            <h4 className="text-[12.5px] font-semibold text-text-primary">
              Summary
            </h4>
            <ul className="mt-2 space-y-1.5">
              {(pack.summary || []).map((point) => (
                <li
                  key={point}
                  className="flex gap-2 text-[13px] leading-6 text-text-secondary"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[12.5px] font-semibold text-text-primary">
              Flashcards
            </h4>
            <div className="mt-2 space-y-1.5">
              {(pack.flashcards || []).map((card, index) => (
                <details
                  key={`${card.question}-${index}`}
                  className="rounded-[10px] border border-[color:var(--color-line)] bg-surface px-3 py-2"
                >
                  <summary className="cursor-pointer text-[13px] font-medium leading-6 text-text-primary">
                    {card.question}
                  </summary>
                  <p className="mt-2 text-[13px] leading-6 text-text-secondary">
                    {card.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>

          {pack.model && (
            <p className="text-[11.5px] text-text-muted">
              Generated with {pack.model} from{" "}
              {pack.source?.kind === "url" ? "the resource page" : "the supplied notes"}.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default StudyPackPanel;
