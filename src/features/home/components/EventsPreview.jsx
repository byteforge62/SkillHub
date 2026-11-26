import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, RefreshCw } from "lucide-react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Section, { SectionHeading } from "@/components/ui/Section";
import Skeleton from "@/components/ui/Skeleton";
import { formatEventDate } from "@/features/events/utils/eventDate";

const dateParts = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { day: "—", month: "", weekday: "", time: "Date to be confirmed" };
  }

  return {
    day: new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat(undefined, { month: "short" }).format(date),
    weekday: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(
      date,
    ),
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
  <Section id="events" tone="transparent" className="pb-16 pt-2 lg:pb-20">
    <div className="container-wide">
      <SectionHeading
        label="Workshops"
        title="Workshops with a host and a time"
        description="Live sessions scheduled by instructors and community members. RSVP from here; the event stays in your calendar."
        action={
          <Button as={Link} to="/events" variant="secondary" iconRight={ArrowRight}>
            All events
          </Button>
        }
      />

      <div className="mt-8">
        {isLoading && (
          <div className="border-t border-line">
            {[0, 1, 2].map((item) => (
              <div key={item} className="border-b border-line py-4">
                <Skeleton className="h-14 rounded-[8px]" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <EmptyState
            tone="error"
            icon={RefreshCw}
            title="Events couldn't be loaded"
            description="The events endpoint did not respond. Try again in a moment."
            action={
              <Button variant="secondary" size="sm" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        )}

        {!isLoading && !isError && events.length === 0 && (
          <EmptyState
            icon={CalendarDays}
            title="No workshops scheduled"
            description="Published events appear here as soon as a host schedules one."
            action={
              <Button as={Link} to="/events/manage" variant="secondary" size="sm">
                Host an event
              </Button>
            }
          />
        )}

        {!isLoading && !isError && events.length > 0 && (
          <ul className="border-t border-line">
            {events.map((event) => {
              const date = dateParts(event.date);
              const isGoing = Boolean(event.isRegistered);
              const pending = rsvpPendingId === event._id;
              const full = event.seatsLeft !== null && event.seatsLeft <= 0;

              return (
                <li key={event._id} className="border-b border-line">
                  <div className="grid grid-cols-[60px_minmax(0,1fr)] items-start gap-4 py-4 transition-colors hover:bg-sage/40 sm:grid-cols-[60px_minmax(0,1fr)_auto] sm:items-center sm:gap-6 sm:px-2">
                    <Link
                      to={`/events/${event._id}`}
                      className="block border-r border-line pr-4 text-left text-text-primary"
                      aria-label={`${event.title} details`}
                    >
                      <span className="block font-display text-[22px] font-bold leading-none tabular-nums tracking-[-0.03em]">
                        {date.day}
                      </span>
                      <span className="mt-1 block text-[11.5px] text-text-muted">
                        {date.month}
                      </span>
                    </Link>

                    <Link to={`/events/${event._id}`} className="min-w-0">
                      <h3 className="truncate font-display text-[15.5px] font-semibold tracking-[-0.02em] text-text-primary">
                        {event.title}
                      </h3>

                      <p className="mt-1 truncate text-[13px] text-text-muted">
                        {[
                          `${date.weekday} ${date.time}`,
                          event.host?.fullname,
                          event.location,
                          seatsLabel(event),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </Link>

                    <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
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
                        <Badge variant="neutral" size="sm">
                          Full
                        </Badge>
                      )}

                      <Link
                        to={`/events/${event._id}`}
                        className="inline-flex items-center gap-1 text-[12.5px] font-medium text-primary-strong hover:underline"
                      >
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

        {!isLoading && !isError && events.length > 0 && (
          <p className="mt-3 text-[12.5px] text-text-muted">
            {formatEventDate(events[0].date)} · dates shown in your local time
          </p>
        )}
      </div>
    </div>
  </Section>
);

export default EventsPreview;
