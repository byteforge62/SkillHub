import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, RefreshCw } from "lucide-react";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";

const dateParts = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { day: "—", month: "", weekday: "", time: "Date to be confirmed" };
  }

  return {
    day: new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat(undefined, { month: "short" }).format(date),
    weekday: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(date),
    time: new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(date),
  };
};

const seatsLabel = (event) => {
  if (event.seatsLeft === null || event.seatsLeft === undefined) {
    return "Open to all";
  }

  if (event.seatsLeft <= 0) return "Full";

  return `${event.seatsLeft} seats left`;
};

export const EventsPreview = ({
  events = [],
  isLoading,
  isError,
  refetch,
  onRsvp,
  rsvpPendingId,
}) => (
  <section id="events" className="landing-section">
    <div className="container-wide">
      <div className="landing-section__grid">
        <div className="landing-section__head">
          <h2 className="landing-h2">Workshops</h2>
          <p className="landing-section__desc">
            Live sessions with a host and a time. RSVP here and keep the date in
            your account.
          </p>

          <Link to="/events" className="landing-link">
            Full calendar
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>

        <div className="landing-section__body">
          {isLoading && (
            <div className="events">
              {[0, 1, 2].map((item) => (
                <div key={item} className="event-row">
                  <div>
                    <Skeleton className="h-5 w-7 rounded-[3px]" />
                    <Skeleton className="mt-1.5 h-2.5 w-8 rounded-[3px]" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-3.5 w-1/2 rounded-[3px]" />
                    <Skeleton className="h-3 w-2/3 rounded-[3px]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && !isLoading && (
            <div className="landing-empty">
              <EmptyState
                tone="error"
                icon={RefreshCw}
                title="Events couldn't be loaded"
                description="The events endpoint did not respond. Try again in a moment."
                action={
                  <Button variant="secondary" size="sm" onClick={() => refetch?.()}>
                    Try again
                  </Button>
                }
              />
            </div>
          )}

          {!isLoading && !isError && events.length === 0 && (
            <div className="landing-empty">
              <EmptyState
                icon={CalendarDays}
                title="No workshops scheduled"
                description="Published events appear here as soon as a host schedules one."
                action={
                  <Button
                    as={Link}
                    to="/events/manage"
                    variant="secondary"
                    size="sm"
                  >
                    Host an event
                  </Button>
                }
              />
            </div>
          )}

          {!isLoading && !isError && events.length > 0 && (
            <ul className="events">
              {events.map((event) => {
                const date = dateParts(event.date);
                const isGoing = Boolean(event.isRegistered);
                const pending = rsvpPendingId === event._id;
                const full = event.seatsLeft !== null && event.seatsLeft <= 0;

                return (
                  <li key={event._id}>
                    <div className="event-row">
                      <Link
                        to={`/events/${event._id}`}
                        className="event-row__date"
                        aria-label={`${event.title} details`}
                      >
                        <span className="event-row__day">{date.day}</span>
                        <span className="event-row__month">{date.month}</span>
                      </Link>

                      <Link to={`/events/${event._id}`} className="min-w-0">
                        <span className="event-row__title block truncate">
                          {event.title}
                        </span>

                        <span className="event-row__meta">
                          <span>
                            {date.weekday} {date.time}
                          </span>
                          {event.host?.fullname && (
                            <span>Hosted by {event.host.fullname}</span>
                          )}
                          {event.location && <span>{event.location}</span>}
                          <span>{seatsLabel(event)}</span>
                        </span>
                      </Link>

                      <div className="event-row__actions">
                        {onRsvp && !full && (
                          <Button
                            size="sm"
                            variant={isGoing ? "tonal" : "secondary"}
                            loading={pending}
                            onClick={() => onRsvp(event._id)}
                            aria-pressed={isGoing}
                          >
                            {isGoing ? "Going" : "RSVP"}
                          </Button>
                        )}

                        {full && !isGoing && (
                          <span className="text-[12px] text-text-muted">Full</span>
                        )}

                        <Link to={`/events/${event._id}`} className="landing-link !mt-0">
                          Details
                          <ArrowRight size={11} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  </section>
);

export default EventsPreview;
