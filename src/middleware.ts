import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Only the health-check API is public; everything else requires sign-in
const isPublicRoute = createRouteMatcher(["/api/health"]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
