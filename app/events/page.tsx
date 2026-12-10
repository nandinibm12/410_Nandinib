import { prisma } from "@/lib/prisma";
import { EventCard } from "@/components/event-card";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { startDate: "asc" },
    include: { _count: { select: { registrations: true } } },
  });

  return <main className="page container">
    <div className="page-heading"><p className="eyebrow">THE GATHER CALENDAR</p><h1>Out there is <em>where it happens.</em></h1><p className="muted">A collection of moments, meetups and ideas worth leaving home for.</p></div>
    {events.length ? <div className="event-grid">{events.map(event => <EventCard key={event.id} event={event} />)}</div> : <div className="empty-state"><span className="empty-mark">✳</span><h3>Nothing on the calendar just yet.</h3><p>We're making room for something good. Check back soon.</p></div>}
  </main>;
}
