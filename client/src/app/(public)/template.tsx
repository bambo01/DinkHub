import { ViewTransition, type ReactNode } from "react";

/**
 * Page transitions for the public site. A template remounts whenever its
 * child segment changes (e.g. / → /courts → /open-play), so the
 * <ViewTransition> enter/exit fire on those navigations: the old page fades
 * out and the new one rises in (CSS in globals.css, class "page").
 *
 * Native browser view transitions: nothing waits on JS, navigation isn't
 * delayed, and the first page load never animates. Within a segment
 * (/courts → /courts/[id]) the court image morph carries the continuity
 * instead. Reduced-motion users get an instant swap.
 */
export default function PublicTemplate({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
