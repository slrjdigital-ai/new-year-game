import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({
  deliveryStatus: z.enum(["PENDING", "CONTACTED", "DELIVERED"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid delivery status" }, { status: 400 });
  }

  const updated = await prisma.winner.update({
    where: { id },
    data: { deliveryStatus: parsed.data.deliveryStatus },
  });

  await prisma.auditLog.create({
    data: {
      adminId: admin.sub,
      adminEmail: admin.email,
      action: "WINNER_STATUS_UPDATED",
      details: JSON.stringify({ winnerId: id, deliveryStatus: parsed.data.deliveryStatus }),
    },
  });

  return NextResponse.json({ winner: updated });
}
