import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    // Exclude fișierele statice și interne Next.js
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jsx?|png|jpg|jpeg|webp|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Rulează întotdeauna pentru rute API
    '/(api|trpc)(.*)',
  ],
};