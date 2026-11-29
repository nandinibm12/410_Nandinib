import Link from "next/link";

export function EventCard({ event }: { event: { id: string; title: string; description: string; venue: string; startDate: Date; _count?: { registrations: number } } }) {
  return <article className="event-card">
    <div className="event-date"><span>{new Date(event.startDate).toLocaleDateString("en", { month: "short" })}</span><strong>{new Date(event.startDate).getDate()}</strong></div>
    <div className="event-content"><p className="eyebrow">{event.venue}</p><h3>{event.title}</h3><p className="muted clamp">{event.description}</p>
      <div className="event-meta"><span>{new Date(event.startDate).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}</span>{event._count && <span>{event._count.registrations} registered</span>}</div>
      <Link className="text-link" href={`/events/${event.id}`}>View event <span>↗</span></Link>
    </div>
  </article>;
}
