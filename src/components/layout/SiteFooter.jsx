import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";

import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { subscribeNewsletter } from "@/features/platform/api/platformApi";

const columns = [
  {
    title: "Learn",
    links: [
      { label: "Course catalog", to: "/courses" },
      { label: "My learning", to: "/learning" },
      { label: "Communities", to: "/communities" },
      { label: "Events & workshops", to: "/events" },
    ],
  },
  {
    title: "Practice",
    links: [
      { label: "All tools", to: "/tools" },
      { label: "JSON formatter", to: "/tools/json-formatter" },
      { label: "Regex tester", to: "/tools/regex-tester" },
      { label: "JWT decoder", to: "/tools/jwt-decoder" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Workspace", to: "/dashboard" },
      { label: "Profile", to: "/profile" },
      { label: "Documentation", to: "/docs" },
      { label: "Sign in", to: "/login" },
      { label: "Create account", to: "/register" },
    ],
  },
];

const NewsletterForm = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!email.trim() || status === "loading") return;

    setStatus("loading");
    setMessage("");

    try {
      await subscribeNewsletter(email.trim());
      setStatus("done");
      setMessage("You're on the list. One useful note a month.");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(
        error?.response?.data?.message ||
          "That didn't go through. Check the address and try again.",
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-7 max-w-sm">
      <label
        htmlFor="footer-newsletter"
        className="text-[13px] text-text-on-dark-secondary"
      >
        Monthly course and workshop notes
      </label>

      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <Input
          id="footer-newsletter"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@email.com"
          autoComplete="email"
          containerClassName="flex-1"
          className="!border-white/20 !bg-white/95 !text-[#12201a] placeholder:!text-[#6f7e75]"
        />

        <Button
          type="submit"
          size="md"
          loading={status === "loading"}
          iconRight={status === "done" ? Check : ArrowRight}
          className="shrink-0"
        >
          {status === "done" ? "Subscribed" : "Subscribe"}
        </Button>
      </div>

      {message && (
        <p
          className={
            status === "error"
              ? "mt-2 text-[12.5px] text-[#fca5a5]"
              : "mt-2 text-[12.5px] text-[#a9ccb8]"
          }
          role="status"
        >
          {message}
        </p>
      )}
    </form>
  );
};

export const SiteFooter = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-forest-deep text-text-on-dark">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-primary/70"
      />

      <div className="container-wide py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1.6fr] lg:gap-16">
          <div>
            <Link
              to="/"
              aria-label="SkillHub home"
              className="inline-flex rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              <Logo tone="light" />
            </Link>

            <p className="mt-5 max-w-sm text-[14.5px] leading-[1.7] text-text-on-dark-secondary">
              SkillHub is a learning platform for technical skills: courses with
              lessons and quizzes, browser tools to practise with, and workshops
              hosted by the community.
            </p>

            <NewsletterForm />
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="font-display text-[13.5px] font-semibold tracking-[-0.01em] text-text-on-dark">
                  {column.title}
                </h2>

                <ul className="mt-3.5 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="text-[13.5px] text-text-on-dark-muted transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12.5px] text-text-on-dark-muted">
            © {year} SkillHub
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-text-on-dark-muted">
            <Link to="/courses" className="transition-colors hover:text-white">
              Courses
            </Link>
            <Link to="/tools" className="transition-colors hover:text-white">
              Tools
            </Link>
            <Link to="/events" className="transition-colors hover:text-white">
              Events
            </Link>
            <Link to="/docs" className="transition-colors hover:text-white">
              Documentation
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
