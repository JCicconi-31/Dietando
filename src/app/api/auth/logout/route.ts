import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { crossSiteResponse, isCrossSiteRequest } from "@/lib/request-guard";

export async function POST(req: Request) {
  if (isCrossSiteRequest(req)) return crossSiteResponse();
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}
