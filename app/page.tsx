import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { EventCard } from "@/components/event-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const events = await prisma.event.findMany({
    where: { startDate: { gte: new Date() } },
    orderBy: { startDate: "asc" },
    take: 3,
    include: { _count: { select: { registrations: true } } },
  });

  return (
    <main>
      <section className="home-hero">
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> MAKE ROOM FOR REAL LIFE</p>
            <h1>Good things<br />happen <em>together.</em></h1>
            <p className="hero-lede">Find your people, discover something new, and turn an ordinary day into a story worth telling.</p>
            <div className="hero-actions">
              <Link href="/events" className="button button-light">Explore events <span>↗</span></Link>
              <Link href="/register" className="hero-secondary">Join the community <span>→</span></Link>
            </div>
            <div className="hero-footnote"><span className="live-dot" /> A little more connection, a lot more living.</div>
          </div>
          <div className="hero-art" aria-label="Abstract event poster artwork">
            <div className="art-backdrop" />
            <div className="art-ring ring-a" />
            <div className="art-ring ring-b" />
            <div className="art-sun" />
            <div className="art-poster">
              <span className="poster-kicker">THE GOOD GATHERING</span>
              <div className="poster-shape shape-a" />
              <div className="poster-shape shape-b" />
              <div className="poster-shape shape-c" />
              <div className="poster-title">Make<br/><i>memories.</i></div>
              <div className="poster-bottom"><span>PEOPLE · IDEAS · EXPERIENCES</span><span>01 / 03</span></div>
            </div>
            <div className="floating-note note-top"><span>✳</span> Meet beyond the feed</div>
            <div className="floating-note note-bottom"><span className="note-dot" /> Your next favourite moment</div>
          </div>
        </div>
        <div className="hero-scroll"><span /> SCROLL TO DISCOVER</div>
      </section>

      <section className="intro-strip" id="idea">
        <div className="container intro-inner"><span>01 — THE IDEA</span><p>Less scrolling. More <em>showing up.</em></p><span>BUILT FOR CONNECTION</span></div>
      </section>

      <section className="featured-section container">
        <div className="section-heading">
          <div><p className="eyebrow">WHAT'S COMING UP</p><h2>Find your <em>next thing.</em></h2></div>
          <Link href="/events" className="text-link">View all events <span>↗</span></Link>
        </div>
        {events.length ? <div className="event-grid">{events.map(event => <EventCard key={event.id} event={event} />)}</div> : <div className="empty-state"><span className="empty-mark">✳</span><h3>The calendar is taking a breath.</h3><p>New experiences are on their way. Check back soon.</p><Link href="/events" className="text-link">Explore the calendar <span>↗</span></Link></div>}
      </section>

      <section className="closing-cta">
        <div className="container closing-inner"><p className="eyebrow">YOUR PEOPLE ARE OUT THERE</p><h2>Make a plan.<br/><em>Make it happen.</em></h2><Link href="/register" className="button button-light">Find your people <span>↗</span></Link><span className="cta-star">✳</span></div>
      </section>
      <footer className="site-footer"><div className="container footer-inner"><Link href="/" className="brand"><span className="brand-mark">g</span> gather<span className="brand-dot">.</span></Link><span>Made for moments that matter.</span><Link href="/events">Explore the calendar ↗</Link></div></footer>
    </main>
  );
}
