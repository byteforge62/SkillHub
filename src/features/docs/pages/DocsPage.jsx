import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Lightbulb,
  Menu,
  Search,
  X,
} from "lucide-react";

import { cn } from "@/lib/cn";
import DocScreenshot from "../components/DocScreenshot";
import {
  docCategories,
  docHeadingsOf,
  docPages,
  docSearchText,
  findDocPage,
  firstDocPage,
  slugifyHeading,
} from "../docsContent";

const CALLOUTS = {
  tip: { icon: Lightbulb, label: "Tip", box: "border-l-primary bg-mint", title: "text-primary-strong" },
  warning: { icon: AlertTriangle, label: "Warning", box: "border-l-warning bg-warning-soft", title: "text-warning" },
  note: { icon: Info, label: "Note", box: "border-l-primary-strong bg-sage", title: "text-primary-strong" },
};

/** Turns **bold** and `code` markers into React nodes. */
const renderInline = (text) =>
  String(text ?? "")
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return (
          <strong key={index} className="font-semibold text-text-primary">
            {part.slice(2, -2)}
          </strong>
        );
      }

      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code
            key={index}
            className="rounded-[5px] border border-line bg-sage px-1 py-0.5 font-mono text-[0.86em] text-text-primary"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      return part;
    });

const Block = ({ block }) => {
  switch (block.type) {
    case "h2":
      return (
        <h2
          id={slugifyHeading(block.text)}
          data-doc-heading
          className="mt-11 scroll-mt-28 font-display text-[24px] font-bold leading-[1.2] tracking-[-0.03em] text-text-primary first:mt-0"
        >
          {block.text}
        </h2>
      );

    case "h3":
      return (
        <h3
          id={slugifyHeading(block.text)}
          data-doc-heading
          className="mt-8 scroll-mt-28 font-display text-[18px] font-semibold leading-snug tracking-[-0.02em] text-text-primary"
        >
          {block.text}
        </h3>
      );

    case "p":
      return (
        <p className="mt-4 text-[15px] leading-7 text-text-secondary">
          {renderInline(block.text)}
        </p>
      );

    case "list": {
      const Tag = block.ordered ? "ol" : "ul";

      return (
        <Tag
          className={cn(
            "mt-4 space-y-2 pl-5 text-[15px] leading-7 text-text-secondary marker:text-primary",
            block.ordered ? "list-decimal" : "list-disc",
          )}
        >
          {block.items.map((item, index) => (
            <li key={index}>{renderInline(item)}</li>
          ))}
        </Tag>
      );
    }

    case "steps":
      return (
        <ol className="mt-5 space-y-4">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary-strong">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-[14.5px] font-semibold text-text-primary">
                  {renderInline(item.title)}
                </p>
                <p className="mt-1 text-[14px] leading-6 text-text-secondary">
                  {renderInline(item.text)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      );

    case "callout": {
      const style = CALLOUTS[block.tone] || CALLOUTS.note;
      const Icon = style.icon;

      return (
        <aside
          className={cn(
            "mt-5 flex gap-3 rounded-r-[10px] border-l-[3px] px-4 py-3.5",
            style.box,
          )}
        >
          <Icon
            size={16}
            aria-hidden="true"
            className={cn("mt-0.5 shrink-0", style.title)}
          />
          <div className="min-w-0">
            <p
              className={cn(
                "text-[12.5px] font-semibold uppercase tracking-[0.04em]",
                style.title,
              )}
            >
              {block.title || style.label}
            </p>
            <p className="mt-1 text-[14px] leading-6 text-text-secondary">
              {renderInline(block.text)}
            </p>
          </div>
        </aside>
      );
    }

    case "table":
      return (
        <div className="mt-5 overflow-x-auto rounded-[10px] border border-line">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="bg-sage">
                {block.headers.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="whitespace-nowrap px-3.5 py-2.5 text-[12.5px] font-semibold text-text-primary"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t border-line align-top">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={cn(
                        "px-3.5 py-2.5 leading-6 text-text-secondary",
                        cellIndex === 0 && "font-medium text-text-primary",
                      )}
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "screenshot":
      return (
        <DocScreenshot
          src={block.src}
          alt={block.alt}
          caption={block.caption}
          description={block.description}
          annotations={block.annotations}
        />
      );

    case "links":
      return (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {block.items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group rounded-[12px] border border-line bg-surface p-4 transition-colors hover:border-primary/60 hover:bg-mint-soft"
            >
              <span className="flex items-center justify-between gap-2 text-[14px] font-semibold text-text-primary group-hover:text-primary-strong">
                {item.label}
                <ChevronRight
                  size={14}
                  aria-hidden="true"
                  className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5"
                />
              </span>
              {item.text && (
                <span className="mt-1 block text-[12.5px] leading-5 text-text-secondary">
                  {item.text}
                </span>
              )}
            </Link>
          ))}
        </div>
      );

    default:
      return null;
  }
};

const SidebarNav = ({
  activeSlug,
  categories,
  query,
  onQueryChange,
  collapsed,
  onToggleCategory,
  onNavigate,
  onClose,
}) => (
  <div className="flex h-full min-h-0 flex-col">
    <div className="flex shrink-0 items-center justify-between gap-2">
      <Link
        to="/docs"
        onClick={onNavigate}
        className="flex items-center gap-2 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-primary-soft text-primary-strong">
          <BookOpen size={15} aria-hidden="true" />
        </span>
        <span className="font-display text-[15px] font-bold tracking-[-0.02em] text-text-primary">
          Documentation
        </span>
      </Link>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close documentation menu"
          className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-sage hover:text-text-primary"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>

    <label className="relative mt-4 block shrink-0">
      <span className="sr-only">Filter topics</span>
      <Search
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
      />
      <input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Filter topics…"
        className="h-9 w-full rounded-[8px] border border-line bg-surface pl-9 pr-3 text-[13px] text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
      />
    </label>

    <nav
      aria-label="Documentation topics"
      className="mt-5 min-h-0 flex-1 overflow-y-auto pb-6 pr-1"
    >
      {categories.length === 0 && (
        <p className="rounded-[8px] bg-background px-3 py-2.5 text-[12.5px] leading-5 text-text-muted">
          No topics match “{query.trim()}”. Try another word.
        </p>
      )}

      {categories.map((category) => {
        const open = query.trim() ? true : !collapsed[category.id];

        return (
          <div key={category.id} className="mb-5">
            <button
              type="button"
              onClick={() => onToggleCategory(category.id)}
              aria-expanded={open}
              className="flex w-full items-center justify-between rounded-[6px] px-1 py-1 text-left text-[11.5px] font-semibold uppercase tracking-[0.07em] text-text-muted transition-colors hover:text-text-primary"
            >
              {category.title}
              <ChevronDown
                size={13}
                aria-hidden="true"
                className={cn("transition-transform", open && "rotate-180")}
              />
            </button>

            {open && (
              <ul className="mt-1 space-y-0.5">
                {category.items.map((page) => {
                  const active = page.slug === activeSlug;

                  return (
                    <li key={page.slug}>
                      <Link
                        to={`/docs/${page.slug}`}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative block rounded-[7px] py-1.5 pl-3.5 pr-2 text-[13px] leading-5 transition-colors",
                          active
                            ? "bg-mint/70 font-semibold text-primary-strong"
                            : "text-text-secondary hover:bg-sage/70 hover:text-text-primary",
                        )}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-primary"
                          />
                        )}
                        {page.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>

    <div className="flex shrink-0 items-center justify-between border-t border-line pt-3 text-[12px] text-text-muted">
      <Link
        to="/"
        onClick={onNavigate}
        className="inline-flex items-center gap-1 transition-colors hover:text-primary-strong"
      >
        <ChevronLeft size={12} aria-hidden="true" />
        Back to SkillHub
      </Link>
    </div>
  </div>
);

export const DocsPage = () => {
  const { slug } = useParams();
  const page = slug ? findDocPage(slug) : firstDocPage;
  const activeSlug = page?.slug || "";

  const [query, setQuery] = useState("");
  const [collapsed, setCollapsed] = useState({});
  // The drawer belongs to the slug that opened it, so a page change closes it
  // without an effect.
  const [drawerSlug, setDrawerSlug] = useState(null);
  const drawerOpen = drawerSlug !== null && drawerSlug === activeSlug;
  const setDrawerOpen = (open) => setDrawerSlug(open ? activeSlug : null);
  const [activeId, setActiveId] = useState("");
  const articleRef = useRef(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(
    () =>
      docCategories
        .map((category) => ({
          ...category,
          items: docPages.filter(
            (item) =>
              item.categoryId === category.id &&
              (!normalizedQuery || docSearchText(item).includes(normalizedQuery)),
          ),
        }))
        .filter((category) => category.items.length > 0),
    [normalizedQuery],
  );

  const headings = useMemo(() => docHeadingsOf(page), [page]);

  const pageIndex = page
    ? docPages.findIndex((item) => item.slug === page.slug)
    : -1;
  const previousPage = pageIndex > 0 ? docPages[pageIndex - 1] : null;
  const nextPage =
    pageIndex >= 0 && pageIndex < docPages.length - 1
      ? docPages[pageIndex + 1]
      : null;

  // A new page starts at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [slug]);

  useEffect(() => {
    if (!drawerOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerSlug(null);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  // Highlight the heading currently in view in the right-hand table of contents.
  useEffect(() => {
    const elements = Array.from(
      articleRef.current?.querySelectorAll("[data-doc-heading]") || [],
    );

    if (elements.length === 0) return undefined;

    const initial = requestAnimationFrame(() => setActiveId(elements[0].id));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (left, right) =>
              left.boundingClientRect.top - right.boundingClientRect.top,
          );

        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -68% 0px", threshold: [0, 1] },
    );

    elements.forEach((element) => observer.observe(element));
    return () => {
      cancelAnimationFrame(initial);
      observer.disconnect();
    };
  }, [page]);

  const scrollToHeading = (id) => {
    const target = document.getElementById(id);
    if (!target) return;

    target.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveId(id);
  };

  const toggleCategory = (categoryId) =>
    setCollapsed((current) => ({
      ...current,
      [categoryId]: !current[categoryId],
    }));

  const sidebarProps = {
    activeSlug,
    categories: filteredCategories,
    query,
    onQueryChange: setQuery,
    collapsed,
    onToggleCategory: toggleCategory,
  };

  return (
    <div className="bg-canvas">
      <div className="mx-auto grid w-full max-w-[1320px] gap-x-10 px-4 sm:px-6 lg:grid-cols-[250px_minmax(0,750px)] lg:justify-center xl:grid-cols-[250px_minmax(0,750px)_220px]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] py-8 lg:block">
          <SidebarNav {...sidebarProps} />
        </aside>

        <main className="min-w-0 py-7 sm:py-9">
          <div className="mb-5 flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open documentation menu"
              className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-line bg-surface px-3 text-[13px] font-medium text-text-primary transition-colors hover:bg-sage"
            >
              <Menu size={15} aria-hidden="true" />
              Menu
            </button>
            <span className="text-[12.5px] text-text-muted">
              {page ? page.categoryTitle : "Documentation"}
            </span>
          </div>

          {page ? (
            <article ref={articleRef} className="max-w-[750px]">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-text-muted"
              >
                <Link
                  to="/docs"
                  className="transition-colors hover:text-primary-strong"
                >
                  Docs
                </Link>
                <ChevronRight size={12} aria-hidden="true" />
                <span>{page.categoryTitle}</span>
                <ChevronRight size={12} aria-hidden="true" />
                <span className="text-text-secondary">{page.title}</span>
              </nav>

              <p className="eyebrow-row mt-5">
                <span className="accent-rule" aria-hidden="true" />
                {page.categoryTitle}
              </p>

              <h1 className="mt-2.5 font-display text-[clamp(1.9rem,3.6vw,2.45rem)] font-bold leading-[1.12] tracking-[-0.035em] text-text-primary">
                {page.title}
              </h1>

              <p className="mt-3 text-[15px] leading-7 text-text-secondary">
                {page.description}
              </p>

              <div className="mt-8">
                {page.blocks.map((block, index) => (
                  <Block key={`${block.type}-${index}`} block={block} />
                ))}
              </div>

              {(previousPage || nextPage) && (
                <nav
                  aria-label="Previous and next pages"
                  className="mt-14 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
                >
                  {previousPage ? (
                    <Link
                      to={`/docs/${previousPage.slug}`}
                      className="group rounded-[12px] border border-line bg-surface p-4 transition-colors hover:border-primary/60 hover:bg-mint-soft"
                    >
                      <span className="flex items-center gap-1 text-[11.5px] font-medium uppercase tracking-[0.06em] text-text-muted">
                        <ChevronLeft size={12} aria-hidden="true" />
                        Previous
                      </span>
                      <span className="mt-1 block text-[14px] font-semibold text-text-primary group-hover:text-primary-strong">
                        {previousPage.title}
                      </span>
                    </Link>
                  ) : (
                    <span />
                  )}

                  {nextPage && (
                    <Link
                      to={`/docs/${nextPage.slug}`}
                      className="group rounded-[12px] border border-line bg-surface p-4 transition-colors hover:border-primary/60 hover:bg-mint-soft sm:text-right"
                    >
                      <span className="inline-flex items-center gap-1 text-[11.5px] font-medium uppercase tracking-[0.06em] text-text-muted">
                        Next
                        <ChevronRight size={12} aria-hidden="true" />
                      </span>
                      <span className="mt-1 block text-[14px] font-semibold text-text-primary group-hover:text-primary-strong">
                        {nextPage.title}
                      </span>
                    </Link>
                  )}
                </nav>
              )}
            </article>
          ) : (
            <div className="max-w-[750px] rounded-[14px] border border-line bg-surface p-8 text-center">
              <h1 className="font-display text-[24px] font-bold tracking-[-0.03em] text-text-primary">
                Page not found
              </h1>
              <p className="mt-2 text-[14px] leading-6 text-text-secondary">
                That documentation page does not exist. Pick a topic from the
                sidebar or start from the introduction.
              </p>
              <Link
                to="/docs/overview"
                className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-primary px-4 text-[13px] font-semibold text-on-primary transition-colors hover:bg-primary-hover"
              >
                Go to the introduction
                <ChevronRight size={14} aria-hidden="true" />
              </Link>
            </div>
          )}
        </main>

        {page && headings.length > 0 && (
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] overflow-y-auto py-8 xl:block">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-text-muted">
              On this page
            </p>
            <ul className="mt-3 space-y-0.5">
              {headings.map((heading) => (
                <li key={heading.id}>
                  <button
                    type="button"
                    onClick={() => scrollToHeading(heading.id)}
                    className={cn(
                      "block w-full border-l-2 py-1 pr-2 text-left text-[12.5px] leading-5 transition-colors",
                      heading.level === 3 ? "pl-6" : "pl-3.5",
                      activeId === heading.id
                        ? "border-primary font-semibold text-primary-strong"
                        : "border-line text-text-muted hover:text-text-primary",
                    )}
                  >
                    {heading.text}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {drawerOpen && (
        <>
          <button
            type="button"
            aria-label="Close documentation menu"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-[60] bg-forest-deep/45 lg:hidden"
          />
          <aside className="fixed inset-y-0 left-0 z-[70] flex w-[290px] max-w-[86vw] flex-col bg-surface p-4 shadow-[var(--shadow-xl)] lg:hidden">
            <SidebarNav
              {...sidebarProps}
              onNavigate={() => setDrawerOpen(false)}
              onClose={() => setDrawerOpen(false)}
            />
          </aside>
        </>
      )}
    </div>
  );
};

export default DocsPage;
