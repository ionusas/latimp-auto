import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Cheia GEMINI_API_KEY nu este configurată în .env.local" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { message } = body;

    if (!message) {
      return NextResponse.json(
        { error: "Mesajul este obligatoriu." },
        { status: 400 }
      );
    }

    // Extragere mașini și cheltuieli din DB
    const cars = await prisma.car.findMany({
      where: { userId },
      include: { expenses: true },
    });

    const contextData = JSON.stringify(cars, null, 2);

    const systemInstruction = `
Ești un asistent auto inteligent și prietenos integrat într-o aplicație de management auto.
Iată datele curente ale mașinilor utilizatorului (cu ITP, RCA, Rovinietă și cheltuieli):
${contextData}

Răspunde-i scurt, clar și la obiect în limba română. Dacă te întreabă lucruri generale despre mașini (cum ar fi tipuri de becuri, ulei, sfaturi service), oferă-i răspunsul corect bazat pe cunoștințele tale auto.
`;

    const ai = new GoogleGenAI({ apiKey });

    // Folosim gemini-2.0-flash (modelul oficial activ)
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: message,
      config: {
        systemInstruction,
      },
    });

    const reply = response.text || "Nu am putut genera un răspuns.";

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("Eroare API Gemini Chat:", error);

    if (error?.status === 429 || error?.message?.includes("429")) {
      return NextResponse.json(
        { error: "Limita de cereri a fost atinsă temporar. Încearcă din nou într-un minut." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: error.message || "A apărut o eroare la procesare." },
      { status: 500 }
    );
  }
}