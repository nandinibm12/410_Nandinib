import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { eventSchema } from "@/lib/validators";
type Context = { params: Promise<{ id: string }> };
export async function GET(_request: Request, { params }: Context) { const { id } = await params; const event = await prisma.event.findUnique({ where: { id }, include: { _count: { select: { registrations: true } } } }); return event ? NextResponse.json({ event }) : NextResponse.json({ error: "Event not found." }, { status: 404 }); }
export async function PATCH(request: Request, { params }: Context) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const { id } = await params; const parsed = eventSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid event details." }, { status: 400 });
  const data = parsed.data;
  try { const event = await prisma.event.update({ where: { id }, data: { title: data.title, description: data.description, venue: data.venue, startDate: new Date(data.startDate), endDate: data.endDate ? new Date(data.endDate) : null, capacity: data.capacity ?? null } }); return NextResponse.json({ event }); }
  catch { return NextResponse.json({ error: "Event not found." }, { status: 404 }); }
}
export async function DELETE(_request: Request, { params }: Context) {
  if (!await requireAdmin()) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const { id } = await params; try { await prisma.event.delete({ where: { id } }); return NextResponse.json({ success: true }); } catch { return NextResponse.json({ error: "Event not found." }, { status: 404 }); }
}