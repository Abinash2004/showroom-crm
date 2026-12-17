import { NextResponse } from "next/server";
import { LOG_ON, logLine } from "@/lib/request-log";

export function proxy() {
  if (LOG_ON) logLine("REQUEST RECEIVED");
  return NextResponse.next();
}
