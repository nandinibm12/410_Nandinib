import { prisma } from "@/lib/prisma";
import { EventCard } from "@/components/event-card";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({ where: { startDate: { gte: new Date() } }, orderBy: { startDate: "asc" }, include: { _count: { select: { registrations: true } } } });
  return <main className="page container"><div className="page-heading"><p className="eyebrow">THE EVENT CALENDAR</p><h1>Explore events<span className="brand-dot">.</span></h1><p className="muted">A little something to look forward to.</p></div>
    {events.length ? <div className="event-grid">{events.map((event) => <EventCard key={event.id} event={event}/>)}</div> : <div className="empty-state"><h3>No upcoming events yet.</h3><p>Check back soon for something worth showing up for.</p></div>}</main>;
}
