import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { eventSchema } from "@/lib/validators";
export async function GET() { const events = await prisma.event.findMany({ orderBy: { startDate: "asc" }, include: { _count: { select: { registrations: true } } } }); return NextResponse.json({ events }); }
export async function POST(request: Request) {
  if (!await getSession()) return NextResponse.json({ error: "Please sign in to create an event." }, { status: 401 });
  try { const parsed = eventSchema.safeParse(await request.json()); if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid event details." }, { status: 400 });
    const data = parsed.data; const event = await prisma.event.create({ data: { title: data.title, description: data.description, venue: data.venue, startDate: new Date(data.startDate), endDate: data.endDate ? new Date(data.endDate) : null, capacity: data.capacity ?? null } });
    return NextResponse.json({ event }, { status: 201 });
  } catch { return NextResponse.json({ error: "Unable to create event." }, { status: 500 }); }
}