import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MessagesSquare, RefreshCw } from "lucide-react";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";

const MAX_ROOMS = 5;

/**
 * The community rooms, as a ruled index. Real records only: each row is a
 * link to a room that exists, and counts are omitted when the API leaves
 * them out.
 */
export const CommunitiesSection = ({
  communities = [],
  isLoading = false,
  isError = false,
  refetch,
}) => {
  const rooms = communities.slice(0, MAX_ROOMS);

  return (
    <section id="communities" className="landing-section">
      <div className="container-wide">
        <div className="landing-section__grid">
          <div className="landing-section__head">
            <h2 className="landing-h2">Rooms and study groups</h2>
            <p className="landing-section__desc">
              Some questions do not survive a search box. Each room keeps its own
              discussion feed, open to everyone who joined.
            </p>

            <Link to="/communities" className="landing-link">
              All {communities.length > 0 ? communities.length : ""} communities
              <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>

          <div className="landing-section__body">
            {isLoading && (
              <div className="rooms">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="room-row">
                    <div className="space-y-2">
                      <Skeleton className="h-3.5 w-40 rounded-[3px]" />
                      <Skeleton className="h-3 w-2/3 rounded-[3px]" />
                    </div>
                    <Skeleton className="h-3 w-16 rounded-[3px]" />
                  </div>
                ))}
              </div>
            )}

            {isError && !isLoading && (
              <div className="landing-empty">
                <EmptyState
                  tone="error"
                  icon={RefreshCw}
                  title="Rooms couldn't be loaded"
                  description="The communities endpoint did not respond. The rest of the page is unaffected."
                  action={
                    <Button variant="secondary" size="sm" onClick={() => refetch?.()}>
                      Try again
                    </Button>
                  }
                />
              </div>
            )}

            {!isLoading && !isError && rooms.length === 0 && (
              <div className="landing-empty">
                <EmptyState
                  icon={MessagesSquare}
                  title="No rooms open yet"
                  description="Rooms appear here once someone starts one. You can open the first."
                  action={
                    <Button as={Link} to="/communities" variant="secondary" size="sm">
                      Open communities
                    </Button>
                  }
                />
              </div>
            )}

            {!isLoading && !isError && rooms.length > 0 && (
              <>
                <div className="rooms">
                  {rooms.map((community) => {
                    const members =
                      community.memberCount ?? community.members?.length ?? null;

                    return (
                      <Link
                        key={community._id}
                        to={`/communities/${community._id}`}
                        className="room-row"
                      >
                        <span className="min-w-0">
                          <span className="room-row__name block">
                            #{community.name.toLowerCase().replace(/\s+/g, "-")}
                          </span>

                          {community.description && (
                            <span className="room-row__desc">
                              {community.description}
                            </span>
                          )}
                        </span>

                        <span className="room-row__meta">
                          {members !== null
                            ? `${members} ${members === 1 ? "member" : "members"}`
                            : "Open room"}
                        </span>

                        <ArrowUpRight
                          size={15}
                          strokeWidth={1.7}
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>

                {communities.length > MAX_ROOMS && (
                  <Link to="/communities" className="landing-link mt-4">
                    {communities.length - MAX_ROOMS} more rooms
                    <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommunitiesSection;
