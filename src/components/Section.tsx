import { useEffect, useRef, useState, type ReactNode } from "react";

/** A full-height chapter that fades in the first time it is seen. */
export function Section({ id, chapter, children }: { id: string; chapter: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} id={id} className={seen ? "seen" : ""}>
      <div className="chapter">{chapter}</div>
      {children}
    </section>
  );
}
