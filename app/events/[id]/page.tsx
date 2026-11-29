import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { RegisterButton } from "@/components/register-button";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [event, user] = await Promise.all([
    prisma.event.findUnique({ where: { id }, include: { _count: { select: { registrations: true } } } }),
    getSession(),
  ]);
  if (!event) notFound();
  const registered = user ? !!(await prisma.registration.findUnique({ where: { userId_eventId: { userId: user.id, eventId: id } } })) : false;
  const full = event.capacity !== null && event.capacity !== undefined && event._count.registrations >= event.capacity;
  return <main className="page container"><Link href="/events" className="back-link">← All events</Link><article className="detail-layout"><div className="detail-main"><p className="eyebrow">{event.venue}</p><h1>{event.title}</h1><div className="detail-date">{new Date(event.startDate).toLocaleString("en", { dateStyle: "full", timeStyle: "short" })}</div><div className="detail-description">{event.description.split("\n").map((line, i) => <p key={i}>{line}</p>)}</div></div><aside className="register-panel"><p className="eyebrow">SAVE YOUR SPOT</p><h2>Be there.</h2><p className="muted">{event._count.registrations} {event.capacity ? `of ${event.capacity}` : ""} registered</p>{user ? <RegisterButton eventId={event.id} initialRegistered={registered} disabled={full && !registered}/> : <Link className="button button-dark full-width" href="/login">Sign in to register</Link>}{full && <p className="form-note">This event has reached capacity.</p>}</aside></article></main>;
}
