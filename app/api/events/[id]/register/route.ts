import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
type Context = { params: Promise<{ id: string }> };
export async function POST(_request: Request, { params }: Context) {
  const user = await getSession(); if (!user) return NextResponse.json({ error: "Sign in to register." }, { status: 401 });
  const { id } = await params;
  try {
    const event = await prisma.event.findUnique({ where: { id }, include: { _count: { select: { registrations: true } } } });
    if (!event) return NextResponse.json({ error: "Event not found." }, { status: 404 });
    if (event.startDate <= new Date()) return NextResponse.json({ error: "Registration is closed for this event." }, { status: 400 });
    if (event.capacity !== null && event._count.registrations >= event.capacity) return NextResponse.json({ error: "This event is full." }, { status: 409 });
    await prisma.registration.create({ data: { userId: user.id, eventId: id } }); return NextResponse.json({ success: true }, { status: 201 });
  } catch { return NextResponse.json({ error: "You may already be registered for this event." }, { status: 409 }); }
}
export async function DELETE(_request: Request, { params }: Context) {
  const user = await getSession(); if (!user) return NextResponse.json({ error: "Sign in to manage registrations." }, { status: 401 });
  const { id } = await params; const existing = await prisma.registration.findUnique({ where: { userId_eventId: { userId: user.id, eventId: id } } });
  if (!existing) return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  await prisma.registration.delete({ where: { id: existing.id } }); return NextResponse.json({ success: true });
}