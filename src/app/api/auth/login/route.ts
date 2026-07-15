import { NextRequest, NextResponse } from "next/server";
import { getSession, getAppPassword } from "@/lib/session";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const password = body?.password as string | undefined;

  if (!password || password !== getAppPassword()) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const session = await getSession();
  session.authed = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
