"use client";
import { Children, createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { fitModeActive, useFitLimit } from "@/lib/use-fit-limit";

/* ── Top bar ──────────────────────────────────────────────────────────────
   On desktop (>= 1024px) page titles, back links and page actions live in the
   shell's top bar (#nv-back-slot, #nv-crumb-slot, #nv-topbar-actions). On
   smaller screens they render in the page as before. */
const TOPBAR_QUERY = "(min-width: 1024px)";
function subscribe(change: () => void) {
  const media = window.matchMedia(TOPBAR_QUERY);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}
export function useTopbarSlot(id: string) {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(TOPBAR_QUERY).matches ? document.getElementById(id) : null),
    () => null,
  );
}
/** The title the shell's top bar already shows, so a page title that repeats it is not shown twice. */
export const HeaderTitleContext = createContext("");
const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const repeats = (title: string, header: string) => !title || norm(title) === norm(header) || norm(title) === norm(header.split("\u00b7").pop() ?? "");
/**
 * Desktop: moves a page heading into the top bar. The title becomes the last crumb (unless it repeats the
 * bar's own title), `back` becomes a back link before it and `actions` sit on the right. Returns null when
 * the heading should render in the page instead (smaller screens).
 */
export function useTopbarHeading({ title, actions, back, backNode }: { title?: ReactNode; actions?: ReactNode; back?: { href: string; label?: ReactNode }; backNode?: ReactNode }) {
  const actionSlot = useTopbarSlot("nv-topbar-actions"),
    crumbSlot = useTopbarSlot("nv-crumb-slot"),
    backSlot = useTopbarSlot("nv-back-slot"),
    header = useContext(HeaderTitleContext);
  if (!actionSlot) return null;
  const text = typeof title === "string" ? title : "";
  return (
    <>
      {crumbSlot && title && !(typeof title === "string" && repeats(text, header)) && createPortal(<><ChevronRight size={13} className="nv-crumb-sep" /><span className="nv-crumb-title" title={text || undefined}>{title}</span></>, crumbSlot)}
      {backSlot && backNode && createPortal(backNode, backSlot)}
      {backSlot && back && !backNode && createPortal(<Link className="nv-back" href={back.href}><ArrowLeft size={13} />{back.label ?? "Back"}</Link>, backSlot)}
      {actions ? createPortal(actions, actionSlot) : null}
    </>
  );
}

/** Page actions (buttons, tabs) on the right of the top bar on desktop; a compact row above the page otherwise. */
export function TopbarActions({ children }: { children: ReactNode }) {
  const slot = useTopbarSlot("nv-topbar-actions");
  if (slot) return createPortal(children, slot);
  return <div className="nv-page-actions">{children}</div>;
}

/* ── Fitted lists ─────────────────────────────────────────────────────────
   Client-side paging for lists the API returns whole. Shows as many items as
   fit the box the list sits in (see useFitLimit) and pages through the rest.
   Below 1024x600 it shows `fallback` items per page and the page scrolls. */
export function useFitSlice<T>(ref: React.RefObject<HTMLElement | null>, items: T[], options: { fallback?: number; itemSelector?: string; cacheKey?: string; min?: number } = {}) {
  const [page, setPage] = useState(1);
  const limit = useFitLimit(ref, { fallback: options.fallback ?? 10, min: options.min ?? 2, itemSelector: options.itemSelector, page, setPage, cacheKey: options.cacheKey });
  const pages = Math.max(1, Math.ceil(items.length / limit));
  const current = Math.min(page, pages);
  return { visible: items.slice((current - 1) * limit, current * limit), page: current, pages, setPage, total: items.length };
}

/** Previous / Next controls; renders nothing when everything fits on one page. */
export function FitPager({ page, pages, setPage, total, noun = "items" }: { page: number; pages: number; setPage: (page: number) => void; total: number; noun?: string }) {
  if (pages <= 1) return null;
  return (
    <div className="nv-pager" role="navigation" aria-label="Pagination">
      <span>Page {page} of {pages} · {total} {noun}</span>
      <div>
        <button type="button" className="nv-pager-btn" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page"><ChevronLeft size={14} />Previous</button>
        <button type="button" className="nv-pager-btn" disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page">Next<ChevronRight size={14} /></button>
      </div>
    </div>
  );
}

/**
 * Wraps a list of children (cards, rows) and shows only as many as fit, with a pager under them.
 * `className` goes on the box that holds the items (keep the list's own grid class there).
 */
export function FitList({ children, className = "", noun = "items", fallback = 10, cacheKey, min }: { children: ReactNode; className?: string; noun?: string; fallback?: number; cacheKey?: string; min?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);
  const slice = useFitSlice(ref, items, { fallback, cacheKey, min: min ?? 1, itemSelector: ":scope > *" });
  return (
    <>
      <div ref={ref} className={`${className} fit-list-box`}>{slice.visible}</div>
      <FitPager {...slice} noun={noun} />
    </>
  );
}

/**
 * For a short strip of cards above other content: shows `rows` rows of cards (as many per row as fit at
 * `minWidth` px) and pages through the rest. Below fit mode it shows everything.
 */
export function useRowSlice<T>(element: HTMLElement | null, items: T[], { minWidth = 170, gap = 12, rows = 1 }: { minWidth?: number; gap?: number; rows?: number } = {}) {
  const [perRow, setPerRow] = useState(0);
  const [page, setPage] = useState(1);
  useEffect(() => {
    if (!element) return;
    const update = () => setPerRow(fitModeActive() ? Math.max(1, Math.floor((element.clientWidth + gap) / (minWidth + gap))) : 0);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("resize", update);
    return () => { observer.disconnect(); window.removeEventListener("resize", update); };
  }, [element, gap, minWidth]);
  const size = perRow * rows || items.length || 1;
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pages);
  return { visible: items.slice((current - 1) * size, current * size), page: current, pages, setPage, total: items.length, gridStyle: perRow ? { gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))` } : undefined };
}
