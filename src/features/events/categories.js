/**
 * Event categories. Values match the backend enum in
 * `Skillhub-backend/utils/eventCategories.js`; labels and tones live here.
 */
export const EVENT_CATEGORIES = [
  {
    value: "workshop",
    label: "Workshop",
    badge: "border-emerald-300/25 bg-emerald-400/15 text-emerald-200",
  },
  {
    value: "webinar",
    label: "Webinar",
    badge: "border-sky-300/25 bg-sky-400/15 text-sky-200",
  },
  {
    value: "study-group",
    label: "Study group",
    badge: "border-violet-300/25 bg-violet-400/15 text-violet-200",
  },
  {
    value: "meetup",
    label: "Meetup",
    badge: "border-amber-300/25 bg-amber-400/15 text-amber-200",
  },
  {
    value: "ama",
    label: "Ask me anything",
    badge: "border-rose-300/25 bg-rose-400/15 text-rose-200",
  },
  {
    value: "hackathon",
    label: "Hackathon",
    badge: "border-lime-300/25 bg-lime-400/15 text-lime-200",
  },
];

export const categoryOf = (value) =>
  EVENT_CATEGORIES.find((category) => category.value === value) ||
  EVENT_CATEGORIES[0];

export default EVENT_CATEGORIES;
