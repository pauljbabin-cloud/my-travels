// app/api/routeunit/route.ts
import { NextResponse } from "next/server";
import { db } from "@/src/prisma/db";

export async function GET() {
  try {
    const rows = await db.orm.public.RouteUnit
      .orderBy((r) => r.stage.asc())
      .orderBy((r) => r.id.asc())
      .all();

    if (!rows.length) {
      return NextResponse.json({ stages: [] });
    }

    const grouped: Record<number, typeof rows> = {};
    for (const row of rows) {
      if (!grouped[row.stage]) grouped[row.stage] = [];
      grouped[row.stage].push(row);
    }

    const formattedStages = Object.keys(grouped)
      .map(Number)
      .sort((a, b) => a - b)
      .map((stageNum) => ({
        stage: stageNum,
        points: grouped[stageNum].map((pt) => ({
          id: pt.id,
          lat: pt.lat,
          lng: pt.lng,
          name: pt.name,
        })),
      }));

    return NextResponse.json({ stages: formattedStages });
  } catch (error) {
    console.error("Failed to fetch RouteUnit from Prisma:", error);
    return NextResponse.json(
      { error: "Failed to load unit map stages" },
      { status: 500 }
    );
  }
}
