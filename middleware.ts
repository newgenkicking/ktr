
import { NextResponse } from "next/server";
export function middleware() {
  const res = NextResponse.next();
  res.headers.set(
    "Content-Security-Policy",
    "frame-ancestors https://www.kt-recruiting.com https://kt-recruiting.com https://*.squarespace.com;"
  );
  return res;
}
