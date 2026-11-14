"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import { FaqList, Instructor } from "@/components/CourseParts";
import { OrganizationJsonLd, FaqJsonLd } from "@/components/JsonLd";
import { BATCH, CAREER_CASE, COURSES, HOME_FAQS, PRICE, STATS, TESTIMONIALS } from "@/lib/landing-content";

const price = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export type GuideLink = { slug: string; title: string; excerpt: string | null };

const WEEK = [
  { when: "Saturday", what: "Live class", detail: "A concept is taught, then applied to a real dataset or product problem in the same session." },
  { when: "Sunday", what: "Project lab", detail: "You work on your project with the instructor in the room and clear your doubts live." },
  { when: "Weekdays", what: "Practice", detail: "Four to six hours of practice on your own time. Every class is recorded if you miss one." },
];

function Heading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="max-w-2xl mb-10">
      <h2 className="text-3xl md:text-4xl font-bold leading-tight text-primary-container text-balance">{title}</h2>
      {sub && <p className="mt-3 text-lg leading-relaxed text-on-surface-variant">{sub}</p>}
    </div>
  );
}

export default function HomePage({ guides }: { guides: GuideLink[] }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // A menu left open while the page scrolls behind it is disorienting, so the
  // body is locked for as long as it is showing.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const links = [
    { href: "/courses/data-analytics", label: "Data Analytics" },
    { href: "/courses/product-management", label: "Product Management" },
    { href: "/articles", label: "Guides" },
    { href: "#faq", label: "FAQ" },
  ];

  return (
    <div className="min-h-screen bg-background text-on-background">
      <OrganizationJsonLd />
      <FaqJsonLd faqs={HOME_FAQS} />

      <nav className="fixed top-0 left-0 right-0 z-50 bg-surface border-b border-outline-variant/40">
        <div className="max-w-6xl mx-auto px-5 h-20 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center" aria-label="InsightNest home">
            <Logo variant="img1" className="h-14 w-auto" />
          </Link>
          <div className="hidden md:flex items-center gap-7">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="whitespace-nowrap text-on-surface hover:text-secondary font-medium">
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden md:block py-3 text-on-surface hover:text-secondary font-medium">Log in</Link>
            <a href="#courses" className="hidden sm:inline-flex items-center min-h-11 px-5 rounded-lg bg-secondary text-on-secondary font-semibold hover:bg-secondary/90">
              View courses
            </a>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="md:hidden w-11 h-11 -mr-2 flex items-center justify-center text-on-surface rounded-lg hover:bg-surface-container-low"
            >
              <span className="material-symbols-outlined text-[26px]" aria-hidden="true">{menuOpen ? "close" : "menu"}</span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden border-t border-outline-variant/40 bg-surface px-5 py-2 flex flex-col">
            {[...links, { href: "/login", label: "Log in to your dashboard" }].map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="py-3.5 font-medium text-on-surface border-b border-outline-variant/30 last:border-0">
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      <main className="pt-20">
        {/* Hero: the offer and both courses, so a phone visitor sees both without scrolling far. */}
        <section id="courses" className="bg-primary-container text-white scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 pt-10 pb-12 md:pt-16 md:pb-16">
            <p className="text-sm font-semibold text-secondary-container">{BATCH.enrolmentNote} · {BATCH.timing}</p>
            <h1 className="mt-3 max-w-3xl text-[2.1rem] leading-[1.1] md:text-[3.4rem] font-bold text-balance">
              Live data analytics and product management courses
            </h1>
            <p className="hidden sm:block mt-4 max-w-2xl text-lg text-white/80 leading-relaxed">
              Eight weeks of live weekend classes, real projects and placement preparation, taught in {BATCH.language} by
              industry instructors. {price(PRICE.now)} per course.
            </p>

            <div className="mt-8 grid md:grid-cols-2 gap-4 md:gap-5">
              {COURSES.map((c) => (
                <article key={c.name} className="flex flex-col bg-surface-container-lowest text-on-surface rounded-xl p-5 md:p-7">
                  <p className="text-sm font-semibold text-secondary">{c.tag.replace(" & AI", "")} · 8 weeks · Live</p>
                  <h2 className="mt-1.5 text-xl md:text-2xl font-bold leading-snug text-primary-container">{c.name}</h2>
                  <p className="hidden md:block mt-3 text-on-surface-variant leading-relaxed">{c.summary}</p>
                  <ul className="hidden md:block mt-4 mb-6 space-y-1.5 text-[15px] text-on-surface">
                    {c.points.map((point) => (
                      <li key={point} className="pl-4 relative before:absolute before:left-0 before:top-[0.65em] before:w-1.5 before:h-1.5 before:rounded-full before:bg-secondary">
                        {point}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 md:mt-auto pt-4 border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
                    <p className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-primary-container">{price(PRICE.now)}</span>
                      <span className="text-on-surface-variant line-through">{price(PRICE.was)}</span>
                    </p>
                    <div className="flex items-center gap-2">
                      <Link href={c.curriculumHref.split("#")[0]} className="inline-flex items-center min-h-11 px-4 rounded-lg border border-outline-variant font-semibold text-primary-container hover:border-secondary">
                        Details
                      </Link>
                      <Link href={c.enrollHref} className="inline-flex items-center min-h-11 px-5 rounded-lg bg-secondary text-on-secondary font-semibold hover:bg-secondary/90">
                        Enroll
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <dl className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-y-5 border-t border-white/15 pt-6">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dd className="text-2xl md:text-3xl font-bold tabular-nums">{s.value}</dd>
                  <dt className="text-sm text-white/70">{s.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="bg-surface py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-5">
            <Heading
              title="How a week works"
              sub="Both courses follow the same rhythm, built around people who study alongside a job or college."
            />
            <ol className="grid md:grid-cols-3 gap-px bg-outline-variant/40 border border-outline-variant/40 rounded-xl overflow-hidden">
              {WEEK.map((w) => (
                <li key={w.when} className="bg-surface-container-lowest p-6">
                  <p className="text-sm font-semibold text-secondary">{w.when}</p>
                  <h3 className="mt-1 text-xl font-bold text-primary-container">{w.what}</h3>
                  <p className="mt-2 text-on-surface-variant leading-relaxed">{w.detail}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-3xl text-on-surface-variant leading-relaxed">
              Placement preparation runs through both courses: your LinkedIn profile, resume, job applications and mock
              interviews. We prepare you for interviews; we do not promise a job.
            </p>
          </div>
        </section>

        <section id="instructors" className="bg-surface-container-low py-16 md:py-20 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5">
            <Instructor />
          </div>
        </section>

        <section className="bg-surface py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-5">
            <Heading
              title="What these careers pay in India"
              sub="Approximate market ranges, so you can judge whether the skill is worth your time."
            />
            <div className="grid md:grid-cols-2 gap-8">
              {CAREER_CASE.map((c) => (
                <div key={c.field}>
                  <h3 className="text-xl font-bold text-primary-container">{c.field}</h3>
                  <ul className="mt-3 space-y-2 text-on-surface-variant leading-relaxed">
                    {c.why.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  <table className="mt-5 w-full text-left">
                    <tbody>
                      {c.pay.map((row) => (
                        <tr key={row.level} className="border-t border-outline-variant/50">
                          <th scope="row" className="py-2.5 font-normal text-on-surface-variant">{row.level}</th>
                          <td className="py-2.5 text-right font-semibold text-primary-container tabular-nums">{row.range}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {c.note && <p className="mt-3 text-sm text-on-surface-variant leading-relaxed">{c.note}</p>}
                </div>
              ))}
            </div>
            <p className="mt-8 text-sm text-on-surface-variant max-w-3xl">
              Sources: 2026 salary guides citing Glassdoor. Pay varies by city, company and experience. These are market
              figures, not InsightNest student results or a promise of any salary.
            </p>
          </div>
        </section>

        <section className="bg-surface-container-low py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-5">
            <Heading title="From our students" />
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
          </div>
        </section>

        {guides.length > 0 && (
          <section className="bg-surface py-16 md:py-20">
            <div className="max-w-6xl mx-auto px-5">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-primary-container">Free career guides</h2>
                <Link href="/articles" className="py-2 font-semibold text-secondary hover:underline">All guides</Link>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {guides.map((g) => (
                  <Link key={g.slug} href={`/articles/${g.slug}`} className="group block border-t-2 border-primary-container pt-4">
                    <h3 className="text-lg font-bold leading-snug text-primary-container group-hover:text-secondary">{g.title}</h3>
                    {g.excerpt && <p className="mt-2 text-on-surface-variant leading-relaxed line-clamp-3">{g.excerpt}</p>}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section id="faq" className="bg-surface-container-low py-16 md:py-20 scroll-mt-20">
          <div className="max-w-6xl mx-auto px-5 grid lg:grid-cols-[1fr_1.6fr] gap-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-primary-container">Common questions</h2>
              <p className="mt-3 text-on-surface-variant leading-relaxed">
                Anything else? WhatsApp us on{" "}
                <a href={BATCH.whatsappLink} target="_blank" rel="noopener noreferrer" className="font-semibold text-secondary underline underline-offset-2">
                  {BATCH.whatsapp}
                </a>
                .
              </p>
            </div>
            <FaqList faqs={HOME_FAQS} />
          </div>
        </section>

        <section className="bg-primary-container text-white py-14">
          <div className="max-w-6xl mx-auto px-5 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">Not sure which course fits you?</h2>
              <p className="mt-2 text-white/80">Message us and we will help you choose, honestly.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={BATCH.whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 px-5 rounded-lg bg-surface-container-lowest text-primary-container font-semibold hover:bg-white/90">
                WhatsApp us
              </a>
              <a href="#courses" className="inline-flex items-center min-h-11 px-5 rounded-lg border border-white/40 font-semibold hover:bg-white/10">
                Compare courses
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface text-on-surface-variant py-12 border-t border-outline-variant/40">
        <div className="max-w-6xl mx-auto px-5 grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-3 text-sm">
            <Link href="/" className="inline-flex"><Logo variant="img2" className="h-12 w-auto" /></Link>
            <p className="max-w-sm">Live training in data analytics and product management.</p>
            <p>{BATCH.whatsapp} · {BATCH.email}</p>
          </div>
          <div>
            <h3 className="text-on-surface font-bold mb-2">Courses</h3>
            <ul className="text-sm">
              <li><Link href="/courses/data-analytics" className="inline-block py-2 hover:text-secondary">Data Analytics</Link></li>
              <li><Link href="/courses/product-management" className="inline-block py-2 hover:text-secondary">Product Management</Link></li>
              <li><Link href="/articles" className="inline-block py-2 hover:text-secondary">Guides</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-on-surface font-bold mb-2">Company</h3>
            <ul className="text-sm">
              <li><Link href="/about" className="inline-block py-2 hover:text-secondary">About us</Link></li>
              <li><Link href="/privacy" className="inline-block py-2 hover:text-secondary">Privacy policy</Link></li>
              <li><Link href="/terms" className="inline-block py-2 hover:text-secondary">Terms and refunds</Link></li>
            </ul>
          </div>
        </div>
        <p className="max-w-6xl mx-auto px-5 mt-10 pt-6 border-t border-outline-variant/40 text-sm">&copy; 2026 InsightNest. All rights reserved.</p>
      </footer>
    </div>
  );
}
