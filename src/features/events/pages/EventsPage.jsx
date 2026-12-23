import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { resolveAssetUrl } from "@/lib/assets";

import { getEvents, rsvpEvent } from "../api/eventsApi";
import { EVENT_CATEGORIES, categoryOf } from "../categories";
import {
  EventCalendarArt,
  EventCornerArt,
  EventGlyph,
} from "../components/EventArt";

const PAGE_SIZE = 12;

const localDayKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;

// Jan 1, 2024 is a Monday, so these labels line up with a Monday-first grid.
const WEEKDAYS = Array.from({ length: 7 }, (_, index) =>
  new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(
    new Date(2024, 0, 1 + index),
  ),
);

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

const dateParts = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { weekday: "—", day: "—", month: "", time: "" };
  }

  return {
    weekday: new Intl.DateTimeFormat(undefined, { weekday: "short" })
      .format(date)
      .toUpperCase(),
    day: new Intl.DateTimeFormat(undefined, { day: "2-digit" }).format(date),
    month: new Intl.DateTimeFormat(undefined, { month: "short" })
      .format(date)
      .toUpperCase(),
    time: new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date),
  };
};

const EventCard = ({ event, isGoing, rsvpPending, onRsvp }) => {
  const date = dateParts(event.date);
  const category = categoryOf(event.category);
  const banner = resolveAssetUrl(event.banner);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)] transition-colors hover:border-white/25">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_90%_4%,rgba(63,201,163,0.2),transparent_58%)]" />
        <EventCornerArt className="absolute -bottom-12 -right-10 h-40 w-40 text-white/10" />
      </div>

      {banner && (
        <div className="relative h-28 w-full shrink-0 overflow-hidden">
          <img
            src={banner}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08241c] via-[#08241c]/30 to-transparent" />
        </div>
      )}

      <div className="relative flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <span className="flex shrink-0 flex-col items-center justify-center rounded-[10px] border border-white/15 bg-white/10 px-2.5 py-1.5 backdrop-blur">
            <span className="text-[9px] font-semibold leading-none tracking-[0.08em] text-text-on-dark-muted">
              {date.weekday}
            </span>
            <span className="mt-0.5 text-[16px] font-bold leading-none text-white">
              {date.day}
            </span>
            <span className="mt-0.5 text-[9.5px] font-medium leading-none text-primary-light">
              {date.month}
            </span>
          </span>

          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur",
              category.badge,
            )}
          >
            <EventGlyph category={category.value} size={12} />
            {category.label}
          </span>
        </div>

        <Link to={`/events/${event._id}`} className="mt-3">
          <h3 className="line-clamp-2 font-display text-[15px] font-semibold leading-[1.3] tracking-[-0.015em] text-white transition-colors group-hover:text-primary-light">
            {event.title}
          </h3>
        </Link>

        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-5 text-text-on-dark-secondary">
          {event.description}
        </p>

        <p className="mb-3 mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-text-on-dark-muted">
          <span className="inline-flex items-center gap-1">
            <Clock
              size={11}
              aria-hidden="true"
              className="text-primary-light"
            />
            {date.time}
            {event.duration ? ` · ${event.duration} min` : ""}
          </span>
          {event.location && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin
                size={11}
                aria-hidden="true"
                className="shrink-0 text-primary-light"
              />
              <span className="truncate">{event.location}</span>
            </span>
          )}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-3">
          <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-text-on-dark-secondary">
            <Users
              size={12}
              aria-hidden="true"
              className="shrink-0 text-primary-light"
            />
            <span className="truncate">
              {event.attendeeCount > 0
                ? `${event.attendeeCount} going`
                : "Open for RSVP"}
              {event.host?.fullname ? ` · ${event.host.fullname}` : ""}
            </span>
          </span>

          <Button
            size="sm"
            variant={isGoing ? "onDark" : "primary"}
            iconLeft={isGoing ? Check : undefined}
            loading={rsvpPending}
            onClick={onRsvp}
            aria-pressed={Boolean(isGoing)}
          >
            {isGoing ? "Going" : "RSVP"}
          </Button>
        </div>
      </div>
    </article>
  );
};

const CalendarView = ({
  events,
  isLoading,
  isError,
  onRetry,
  cursor,
  onMove,
  onToday,
  category,
}) => {
  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(cursor);

  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const lead = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const total = Math.ceil((lead + daysInMonth) / 7) * 7;
    const todayKey = localDayKey(new Date());

    return Array.from({ length: total }, (_, index) => {
      const date = new Date(year, month, 1 - lead + index);
      return {
        date,
        key: localDayKey(date),
        inMonth: date.getMonth() === month,
        isToday: localDayKey(date) === todayKey,
      };
    });
  }, [cursor]);

  const eventsByDay = useMemo(() => {
    const map = new Map();
    events.forEach((event) => {
      const date = new Date(event.date);
      if (Number.isNaN(date.getTime())) return;
      const key = localDayKey(date);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(event);
    });
    map.forEach((list) =>
      list.sort((left, right) => new Date(left.date) - new Date(right.date)),
    );
    return map;
  }, [events]);

  const activeCategory = category !== "all" ? categoryOf(category).label : "";

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="section-title flex items-center gap-1.5">
          <EventCalendarArt className="h-4 w-4 shrink-0 text-primary" />
          Event calendar
        </h2>
      </div>

      {isError && (
        <EmptyState
          tone="error"
          icon={RefreshCw}
          title="The calendar couldn't be loaded"
          description="The events endpoint did not respond. Try again in a moment."
          action={
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          }
        />
      )}

      {!isError && (
        <section className="relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_6%,rgba(63,201,163,0.24),transparent_58%)]" />
            <EventCornerArt className="absolute -right-10 -top-12 h-56 w-56 text-white/[0.07]" />
          </div>

          <div className="relative flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <h3 className="font-display text-[17px] font-bold tracking-[-0.02em] text-white">
                {monthLabel}
              </h3>
              <p className="mt-0.5 text-[12px] text-text-on-dark-muted">
                {isLoading
                  ? "Loading events…"
                  : `${events.length} ${
                      events.length === 1 ? "event" : "events"
                    } this month`}
                {activeCategory ? ` · ${activeCategory}` : ""}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => onMove(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-text-on-dark backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15"
              >
                <ChevronLeft size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onToday}
                className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => onMove(1)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-text-on-dark backdrop-blur transition-colors hover:border-white/30 hover:bg-white/15"
              >
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative grid grid-cols-7 gap-px border-t border-white/10 bg-white/10">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="bg-[#0a261f] px-2 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-text-on-dark-muted"
              >
                {day}
              </div>
            ))}
          </div>

          {isLoading ? (
            <div
              className="relative grid grid-cols-7 gap-px bg-white/10"
              role="status"
            >
              {Array.from({ length: 35 }, (_, index) => (
                <div
                  key={index}
                  className="h-[104px] animate-pulse bg-[#0b2b22]"
                />
              ))}
              <span className="sr-only">Loading the event calendar...</span>
            </div>
          ) : (
            <ol className="relative grid grid-cols-7 gap-px bg-white/10">
              {cells.map((cell) => {
                const dayEvents = cell.inMonth
                  ? eventsByDay.get(cell.key) || []
                  : [];
                const firstCategory = dayEvents.length
                  ? categoryOf(dayEvents[0].category)
                  : null;

                return (
                  <li
                    key={cell.key}
                    className={cn(
                      "relative flex min-h-[104px] flex-col p-1.5",
                      cell.inMonth
                        ? "bg-[#0b2b22]"
                        : "bg-[#09231c] opacity-60",
                      cell.isToday && "bg-[#0f3a2d]",
                    )}
                  >
                    {firstCategory && (
                      <EventGlyph
                        category={firstCategory.value}
                        className="pointer-events-none absolute -bottom-1 -right-1 h-9 w-9 text-white/[0.07]"
                      />
                    )}

                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px]",
                        cell.isToday
                          ? "bg-primary font-bold text-on-primary"
                          : cell.inMonth
                            ? "font-medium text-text-on-dark-secondary"
                            : "font-medium text-text-on-dark-muted/50",
                      )}
                    >
                      {cell.date.getDate()}
                    </span>

                    {dayEvents.length > 0 && (
                      <div className="relative mt-1 space-y-1">
                        {dayEvents.slice(0, 2).map((event) => {
                          const meta = categoryOf(event.category);
                          const time = dateParts(event.date).time;

                          return (
                            <Link
                              key={event._id}
                              to={`/events/${event._id}`}
                              title={`${event.title} · ${meta.label} · ${time}`}
                              className="flex items-center gap-1.5 rounded-[7px] border border-white/10 bg-white/[0.08] px-1.5 py-1 backdrop-blur-sm transition-colors hover:border-primary-light/50 hover:bg-white/[0.16]"
                            >
                              <span
                                className={cn(
                                  "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border",
                                  meta.badge,
                                )}
                              >
                                <EventGlyph
                                  category={meta.value}
                                  size={11}
                                />
                              </span>
                              <span className="min-w-0 flex-1 truncate text-[10.5px] font-medium leading-4 text-white">
                                {event.title}
                              </span>
                            </Link>
                          );
                        })}

                        {dayEvents.length > 2 && (
                          <p className="px-1 text-[10px] font-medium text-text-on-dark-muted">
                            +{dayEvents.length - 2} more
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}
    </div>
  );
};

export const EventsPage = () => {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("all");
  const [view, setView] = useState("list");
  const [monthCursor, setMonthCursor] = useState(() => startOfMonth(new Date()));
  const queryClient = useQueryClient();

  const {
    data: eventsData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["events", "upcoming", page, searchTerm, category],
    queryFn: () =>
      getEvents({
        page,
        limit: PAGE_SIZE,
        ...(searchTerm ? { q: searchTerm } : {}),
        ...(category !== "all" ? { category } : {}),
      }),
  });

  const monthKey = `${monthCursor.getFullYear()}-${monthCursor.getMonth()}`;
  const monthFrom = new Date(
    monthCursor.getFullYear(),
    monthCursor.getMonth(),
    1,
  );
  const monthTo = new Date(
    monthCursor.getFullYear(),
    monthCursor.getMonth() + 1,
    1,
  );

  const calendarQuery = useQuery({
    queryKey: ["events", "calendar", monthKey, category, searchTerm],
    queryFn: () =>
      getEvents({
        from: monthFrom.toISOString(),
        to: new Date(monthTo.getTime() - 1).toISOString(),
        limit: 100,
        ...(searchTerm ? { q: searchTerm } : {}),
        ...(category !== "all" ? { category } : {}),
      }),
    enabled: view === "calendar",
  });

  const rsvpMutation = useMutation({
    mutationFn: rsvpEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["events"] }),
  });

  const events = eventsData?.data ?? [];
  const meta = eventsData?.meta;
  const calendarEvents = calendarQuery.data?.data ?? [];

  const selectCategory = (value) => {
    setCategory(value);
    setPage(1);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchTerm("");
    setCategory("all");
    setPage(1);
  };

  const moveMonth = (step) => {
    setMonthCursor(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + step, 1),
    );
  };

  const activeCategoryLabel =
    category !== "all" ? categoryOf(category).label : "";

  return (
    <div className="pb-4">
      {/* Dark events header with calendar art and host action */}
      <section className="relative overflow-hidden rounded-[14px] border border-line bg-forest-deep text-text-on-dark shadow-[var(--shadow-card)]">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-br from-[#08241c]/95 via-[#0b3025]/90 to-[#08241c]/80" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_88%_8%,rgba(63,201,163,0.26),transparent_58%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_8%_100%,rgba(251,146,60,0.16),transparent_55%)]" />
          <EventCalendarArt className="absolute -right-4 -top-10 hidden h-72 w-80 text-white/10 lg:block" />
        </div>

        <div className="relative flex flex-col gap-4 px-5 py-5 sm:px-7 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-on-dark-secondary">
              <EventGlyph
                category="workshop"
                size={13}
                className="shrink-0 text-primary-light"
              />
              Community calendar
            </p>

            <h1 className="mt-1.5 font-display text-[26px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[30px]">
              Events &amp; workshops
            </h1>

            <p className="mt-1.5 max-w-xl text-[13.5px] leading-[1.6] text-text-on-dark-secondary">
              Sessions hosted by the SkillHub community — a time, a place and a
              subject, published by the person running it.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 md:pb-0.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-text-on-dark backdrop-blur">
              <CalendarDays
                size={13}
                aria-hidden="true"
                className="text-primary-light"
              />
              {isLoading
                ? "Loading events…"
                : `${meta?.total ?? events.length} upcoming`}
            </span>
            <Button
              as={Link}
              to="/events/manage"
              size="sm"
              iconLeft={Plus}
            >
              Host an event
            </Button>
          </div>
        </div>
      </section>

      {/* Category chips */}
      <div
        className="mt-4 flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Filter events by category"
      >
        <button
          type="button"
          aria-pressed={category === "all"}
          onClick={() => selectCategory("all")}
          className={cn(
            "rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
            category === "all"
              ? "border-primary bg-primary-soft text-primary-strong"
              : "border-line bg-surface text-text-secondary hover:border-border-strong hover:bg-mint-soft",
          )}
        >
          All categories
        </button>

        {EVENT_CATEGORIES.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={category === option.value}
            onClick={() => selectCategory(option.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
              category === option.value
                ? "border-primary bg-primary-soft text-primary-strong"
                : "border-line bg-surface text-text-secondary hover:border-border-strong hover:bg-mint-soft",
            )}
          >
            <EventGlyph
              category={option.value}
              size={13}
              className={
                category === option.value ? "text-primary" : "text-text-muted"
              }
            />
            {option.label}
          </button>
        ))}
      </div>

      {/* Search and view switch */}
      <div className="mt-3 flex flex-col gap-2.5 border-b border-line pb-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(1);
            setSearchTerm(searchInput.trim());
          }}
        >
          <div className="relative w-full sm:w-72">
            <Search
              size={15}
              strokeWidth={1.9}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <label className="sr-only" htmlFor="event-search">
              Search events
            </label>
            <input
              id="event-search"
              type="search"
              className="h-9 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-[13px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              placeholder="Search workshops and sessions"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              maxLength={100}
            />
          </div>

          <Button type="submit" size="sm">
            Search
          </Button>
        </form>

        <div
          className="inline-flex w-fit items-center rounded-full border border-line bg-surface p-1"
          role="group"
          aria-label="Events view"
        >
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors",
              view === "list"
                ? "bg-primary text-on-primary"
                : "text-text-secondary hover:bg-sage hover:text-text-primary",
            )}
          >
            <List size={13} aria-hidden="true" />
            List
          </button>
          <button
            type="button"
            aria-pressed={view === "calendar"}
            onClick={() => setView("calendar")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors",
              view === "calendar"
                ? "bg-primary text-on-primary"
                : "text-text-secondary hover:bg-sage hover:text-text-primary",
            )}
          >
            <CalendarDays size={13} aria-hidden="true" />
            Calendar
          </button>
        </div>
      </div>

      <div className="mt-4">
        {view === "calendar" ? (
          <CalendarView
            events={calendarEvents}
            isLoading={calendarQuery.isLoading}
            isError={calendarQuery.isError}
            onRetry={() => calendarQuery.refetch()}
            cursor={monthCursor}
            onMove={moveMonth}
            onToday={() => setMonthCursor(startOfMonth(new Date()))}
            category={category}
          />
        ) : (
          <>
            {isLoading && (
              <div
                className="grid gap-3 sm:grid-cols-2"
                role="status"
              >
                {[0, 1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-[270px] rounded-[14px]" />
                ))}
                <span className="sr-only">Loading upcoming events...</span>
              </div>
            )}

            {isError && (
              <EmptyState
                tone="error"
                icon={RefreshCw}
                title="Events couldn't be loaded"
                description="The events endpoint did not respond. Try again in a moment."
                action={
                  <Button variant="secondary" onClick={() => refetch()}>
                    Try again
                  </Button>
                }
              />
            )}

            {!isLoading && !isError && events.length === 0 && (
              <EmptyState
                icon={CalendarDays}
                title={
                  searchTerm
                    ? "No matching events"
                    : activeCategoryLabel
                      ? `No ${activeCategoryLabel.toLowerCase()} events yet`
                      : "No upcoming events"
                }
                description={
                  searchTerm
                    ? "Try a different search term."
                    : activeCategoryLabel
                      ? "Pick another category or clear the filter."
                      : "Published events appear here as soon as a host schedules them."
                }
                action={
                  searchTerm || category !== "all" ? (
                    <Button variant="secondary" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  ) : (
                    <Button as={Link} to="/events/manage">
                      Host the first one
                    </Button>
                  )
                }
              />
            )}

            {!isLoading && !isError && events.length > 0 && (
              <>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="section-title">
                    {searchTerm
                      ? `Results for "${searchTerm}"`
                      : activeCategoryLabel
                        ? `${activeCategoryLabel} events`
                        : "Upcoming"}
                  </h2>
                  {meta?.total !== undefined && (
                    <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] text-text-muted">
                      {meta.total} {meta.total === 1 ? "event" : "events"}
                    </span>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {events.map((event) => {
                    const isGoing =
                      event.isRegistered ||
                      (rsvpMutation.data?.data?._id === event._id &&
                        rsvpMutation.data?.data?.isRegistered);

                    return (
                      <EventCard
                        key={event._id}
                        event={event}
                        isGoing={isGoing}
                        rsvpPending={
                          rsvpMutation.isPending &&
                          rsvpMutation.variables === event._id
                        }
                        onRsvp={() => rsvpMutation.mutate(event._id)}
                      />
                    );
                  })}
                </div>

                {rsvpMutation.isError && (
                  <p className="mt-3 text-[12px] text-error" role="alert">
                    {rsvpMutation.error?.response?.data?.message ||
                      "Could not update your RSVP. Sign in and try again."}
                  </p>
                )}
              </>
            )}

            {meta?.pages > 1 && (
              <nav
                className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-4"
                aria-label="Event pages"
              >
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </Button>

                <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] text-text-muted">
                  Page {meta.page} of {meta.pages}
                </span>

                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= meta.pages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
