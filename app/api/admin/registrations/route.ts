import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  const registrations = await prisma.registration.findMany({ include: { user: { select: { name: true, email: true } }, event: { select: { title: true, startDate: true } } }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ registrations });
}