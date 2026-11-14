import Link from "next/link";
import Logo from "@/components/Logo";
import { BATCH, INSTRUCTORS, PRICE, STATS, TESTIMONIALS } from "@/lib/landing-content";

const price = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="max-w-3xl mb-10">
      <p className="text-sm font-semibold mb-2 text-secondary">{eyebrow}</p>
      <h2 className="text-3xl md:text-4xl font-bold leading-tight text-balance text-primary-container">
        {title}
      </h2>
      {sub && <p className="mt-4 text-lg leading-relaxed text-on-surface-variant">{sub}</p>}
    </div>
  );
}

/** Native disclosure, so every answer stays in the HTML for search engines. */
export function FaqList({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div>
      {faqs.map((item) => (
        <details key={item.q} className="group border-b border-outline-variant/40">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-4 font-semibold text-primary-container hover:text-secondary transition-colors [&::-webkit-details-marker]:hidden">
            {item.q}
            <span className="material-symbols-outlined text-on-surface-variant shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
              add
            </span>
          </summary>
          <p className="pb-5 -mt-1 text-on-surface-variant leading-relaxed">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Instructor() {
  return (
    <div className="max-w-3xl">
      <div>
        <p className="text-sm font-semibold text-secondary">Your instructors</p>
        <h2 className="mt-2 text-3xl md:text-4xl font-bold leading-tight text-primary-container text-balance">{INSTRUCTORS.title}</h2>
        <p className="mt-3 text-lg text-on-surface-variant leading-relaxed">{INSTRUCTORS.body}</p>
      </div>
    </div>
  );
}

export function Testimonials() {
  return (
    <>
      <SectionHeading eyebrow="Student stories" title="From our students" />
      <div className="grid md:grid-cols-3 gap-8">
        {TESTIMONIALS.map((t) => (
          <figure key={t.name} className="border-l-2 border-secondary pl-5">
            <blockquote className="text-on-surface leading-relaxed">“{t.quote}”</blockquote>
            <figcaption className="mt-4">
              <span className="block font-semibold text-primary-container">{t.name}</span>
              <span className="text-sm text-on-surface-variant">{t.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}

export function CourseHero({ title, sub, note, points, crumb }: { title: string; sub: string; note?: string; points: string[]; crumb: string }) {
  return (
    <section className="bg-primary-container text-white">
      <div className="max-w-6xl mx-auto px-5 py-10 md:py-16 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-start">
        <div>
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <Link href="/" className="hover:text-white underline-offset-2 hover:underline">Home</Link>
            <span aria-hidden="true"> / </span>
            <span>{crumb}</span>
          </nav>
          <p className="mt-6 text-sm font-semibold text-secondary-container">{BATCH.enrolmentNote} · {BATCH.timing}</p>
          <h1 className="mt-3 text-[2.1rem] md:text-5xl font-bold leading-[1.1] text-balance">{title}</h1>
          <p className="mt-5 text-lg text-white/80 leading-relaxed max-w-2xl">{sub}</p>
          {note && <p className="mt-3 text-white/70 leading-relaxed max-w-2xl">{note}</p>}
          <dl className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-y-4 max-w-2xl border-t border-white/15 pt-5">
            {STATS.map((s) => (
              <div key={s.label}>
                <dd className="text-2xl font-bold tabular-nums">{s.value}</dd>
                <dt className="text-sm text-white/70">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="bg-surface-container-lowest text-on-surface rounded-xl p-6 md:p-7">
          <p className="text-sm font-semibold text-on-surface-variant">Course fee</p>
          <p className="mt-1 flex items-baseline gap-3">
            <span className="text-4xl font-bold text-primary-container">{price(PRICE.now)}</span>
            <span className="text-lg text-on-surface-variant line-through">{price(PRICE.was)}</span>
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">One payment. No EMI, no loan.</p>
          <ul className="mt-5 space-y-2 border-t border-outline-variant/40 pt-5">
            {points.map((item) => (
              <li key={item} className="pl-4 relative before:absolute before:left-0 before:top-[0.65em] before:w-1.5 before:h-1.5 before:rounded-full before:bg-secondary">
                {item}
              </li>
            ))}
          </ul>
          <a href="#enrollment" className="mt-6 flex justify-center items-center min-h-12 rounded-lg bg-secondary text-on-secondary font-semibold hover:bg-secondary/90">
            Enroll now
          </a>
          <a href="#curriculum" className="mt-2 flex justify-center items-center min-h-11 font-semibold text-secondary hover:underline">
            See the full curriculum
          </a>
        </div>
      </div>
    </section>
  );
}

/** Nav, footer and mobile enroll bar shared by the course pages and About. */
export function SiteShell({ enrollHref = "/#courses", children }: { enrollHref?: string; children: React.ReactNode }) {
  const onCourse = enrollHref.startsWith("#");
  return (
    <div className="min-h-screen bg-background text-on-background">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-surface border-b border-outline-variant/40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Logo variant="img1" className="h-16 w-auto" />
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link href="/courses/data-analytics" className="text-on-surface hover:text-secondary font-medium transition-colors">Data Analytics</Link>
            <Link href="/courses/product-management" className="whitespace-nowrap text-on-surface hover:text-secondary font-medium transition-colors">Product Management</Link>
            <Link href="/articles" className="hidden lg:block text-on-surface hover:text-secondary font-medium transition-colors">Guides</Link>
          </div>
          <div className="flex items-center gap-3 md:gap-4">
            <Link href="/login" className="py-3 text-on-surface hover:text-secondary font-medium transition-colors">Login</Link>
            <a href={enrollHref} className="inline-flex items-center min-h-11 whitespace-nowrap bg-secondary text-on-secondary px-4 md:px-5 rounded-lg font-semibold hover:bg-secondary/90">
              Enroll Now
            </a>
          </div>
        </div>
      </nav>

      <main className={`pt-20 ${onCourse ? "pb-24 md:pb-0" : ""}`}>{children}</main>

      {onCourse && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-outline-variant/30 px-4 py-3 flex items-center justify-between gap-4">
          <p className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-primary-container">{price(PRICE.now)}</span>
            <span className="text-sm text-on-surface-variant line-through">{price(PRICE.was)}</span>
          </p>
          <a href={enrollHref} className="inline-flex items-center min-h-11 bg-secondary text-on-secondary px-6 rounded-lg font-semibold">
            Enroll Now
          </a>
        </div>
      )}

      <footer className="bg-surface-container-low text-on-surface-variant py-12 border-t border-outline-variant/30">
        <div className="max-w-7xl mx-auto px-6 grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-3 text-sm">
            <Link href="/" className="flex items-center"><Logo variant="img2" className="h-14 w-auto" /></Link>
            <p className="max-w-sm">Live training in data analytics and product management.</p>
            <p>{BATCH.whatsapp} · {BATCH.email}</p>
          </div>
          <div>
            <h3 className="text-on-surface font-bold mb-3">Courses</h3>
            <ul className="text-sm">
              <li><Link href="/courses/data-analytics" className="inline-block py-2 hover:text-secondary transition-colors">Data Analytics</Link></li>
              <li><Link href="/courses/product-management" className="inline-block py-2 hover:text-secondary transition-colors">Product Management</Link></li>
              <li><Link href="/articles" className="inline-block py-2 hover:text-secondary transition-colors">Articles</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-on-surface font-bold mb-3">Company</h3>
            <ul className="text-sm">
              <li><Link href="/about" className="inline-block py-2 hover:text-secondary transition-colors">About Us</Link></li>
              <li><Link href="/privacy" className="inline-block py-2 hover:text-secondary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="inline-block py-2 hover:text-secondary transition-colors">Terms &amp; Refunds</Link></li>
            </ul>
          </div>
        </div>
        <p className="max-w-7xl mx-auto px-6 mt-10 pt-6 border-t border-outline-variant/30 text-sm">&copy; 2026 InsightNest. All rights reserved.</p>
      </footer>
    </div>
  );
}
