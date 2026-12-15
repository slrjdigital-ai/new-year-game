import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;

  const player = await prisma.player.findUnique({
    where: { id },
    include: { coupon: true },
  });

  if (!player) {
    return NextResponse.json({ error: "Player not found" }, { status: 404 });
  }

  await prisma.player.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      adminId: admin.sub,
      adminEmail: admin.email,
      action: "PLAYER_DELETED",
      details: JSON.stringify({
        playerId: id,
        fullName: player.fullName,
        email: player.email,
        phone: player.phone,
        couponNumber: player.coupon?.couponNumber || null,
      }),
    },
  });

  return NextResponse.json({ ok: true });
}
