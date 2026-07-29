import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";
import { clerkClient } from "@clerk/nextjs/server";

export async function GET(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.warn("RESEND_API_KEY este lipsă din variabilele de mediu.");
      return NextResponse.json(
        { error: "RESEND_API_KEY nu este configurată." },
        { status: 500 }
      );
    }

    // Instanțiere sigură, rulată DOAR în momentul apelării rutei
    const resend = new Resend(apiKey);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const cars = await prisma.car.findMany();
    const client = await clerkClient();

    const alertsSent = [];

    for (const car of cars) {
      let userEmail: string | null = null;
      try {
        const user = await client.users.getUser(car.userId);
        userEmail = user.emailAddresses[0]?.emailAddress || null;
      } catch {
        console.error(`Utilizatorul ${car.userId} nu a fost găsit în Clerk`);
      }

      if (!userEmail) continue;

      const itemsToCheck = [
        { name: "ITP", date: car.itpDate },
        { name: "RCA", date: car.rcaDate },
        { name: "Rovinietă", date: car.rovinietaDate },
      ];

      for (const item of itemsToCheck) {
        if (!item.date) continue;

        const expDate = new Date(item.date);
        expDate.setHours(0, 0, 0, 0);

        const diffTime = expDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        // PENTRU TEST: Trimitem e-mail dacă expiră în următoarele 30 de zile SAU dacă este deja expirat
        if (diffDays <= 30) {
          const formattedDate = expDate.toLocaleDateString("ro-RO");
          const statusText =
            diffDays < 0
              ? `A EXPIRAT pe ${formattedDate}`
              : `expiră în ${diffDays} zile (${formattedDate})`;

          await resend.emails.send({
            from: "LaTimp Auto <onboarding@resend.dev>",
            to: [userEmail], // Nota: În Resend Free, trebuie să fie adresa cu care te-ai înregistrat pe Resend.com
            subject: `⚠️ Alertă Expirare ${item.name} - ${car.plateNumber}`,
            html: `
              <div style="font-family: sans-serif; padding: 20px; color: #333;">
                <h2>Atenție! ${item.name} ${statusText}.</h2>
                <p>Documentul pentru mașina <strong>${car.brand} ${car.model || ""}</strong> (${car.plateNumber}) necesită atenție.</p>
                <p>Te rugăm să reînnoiești polița/verificarea la timp pentru a evita amenzile!</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                <small>Echipa LaTimp Auto</small>
              </div>
            `,
          });

          alertsSent.push({
            car: car.plateNumber,
            item: item.name,
            days: diffDays,
            email: userEmail,
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      sentAlertsCount: alertsSent.length,
      details: alertsSent,
    });
  } catch (error: any) {
    console.error("Eroare la trimiterea alertelor:", error);
    return NextResponse.json(
      { error: error.message || "Eroare internă" },
      { status: 500 }
    );
  }
}