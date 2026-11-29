import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { EventCard } from "@/components/event-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const events = await prisma.event.findMany({ where: { startDate: { gte: new Date() } }, orderBy: { startDate: "asc" }, take: 3, include: { _count: { select: { registrations: true } } } });
  return <main><section className="hero"><div className="container hero-inner"><div className="hero-copy"><p className="eyebrow light">MAKE TIME FOR WHAT MATTERS</p><h1>Good things<br/><em>happen together.</em></h1><p className="hero-lead">Find your next experience. Meet people who share your interests. Make it a date.</p><div className="hero-actions"><Link className="button button-light" href="/events">Explore events <span>↗</span></Link><Link className="hero-secondary" href="/register">Create an account</Link></div></div><div className="hero-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-ticket"><span>YOUR NEXT<br/>GREAT STORY</span><strong>IS WAITING.</strong><small>GATHER · CONNECT · EXPERIENCE</small></div><div className="art-sticker">✳</div></div></div></section>
  <section className="section container"><div className="section-heading"><div><p className="eyebrow">WHAT'S COMING UP</p><h2>Find your people.</h2></div><Link className="text-link" href="/events">All events ↗</Link></div>
  {events.length ? <div className="event-grid">{events.map((event) => <EventCard key={event.id} event={event}/>)}</div> : <div className="empty-state"><h3>The calendar is open.</h3><p>New experiences will appear here as soon as an administrator publishes them.</p></div>}</section></main>;
}
