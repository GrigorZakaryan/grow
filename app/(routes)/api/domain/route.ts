import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest) => {
  try {
    const domains = await db.domain.findMany({
      select: {
        id: true,
        label: true,
        createdAt: true,
        updatedAt: true,
        projects: true,
      },
    });

    return NextResponse.json(domains, { status: 200 });
  } catch (err) {
    console.error("[DOMAINS GET ALL]", err);
    return new NextResponse("Something went wrong!", { status: 500 });
  }
};
