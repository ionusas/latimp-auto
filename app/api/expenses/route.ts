import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// GET: Preluăm toate cheltuielile utilizatorului
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
    }

    const expenses = await prisma.expense.findMany({
      where: {
        car: { userId },
      },
      include: {
        car: {
          select: { brand: true, model: true, plateNumber: true },
        },
      },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(expenses);
  } catch (error) {
    console.error("--- EROARE GET /api/expenses ---", error);
    return NextResponse.json(
      { error: "Eroare la preluarea cheltuielilor" },
      { status: 500 }
    );
  }
}

// POST: Adăugăm o cheltuială nouă
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
    }

    const body = await req.json();
    const { carId, category, title, amount, mileage, date, notes } = body;

    if (!carId || !title || !amount) {
      return NextResponse.json(
        { error: "Câmpurile mașină, titlu și sumă sunt obligatorii." },
        { status: 400 }
      );
    }

    // Verificăm dacă mașina aparține utilizatorului
    const car = await prisma.car.findFirst({
      where: { id: carId, userId },
    });

    if (!car) {
      return NextResponse.json({ error: "Mașina nu a fost găsită" }, { status: 404 });
    }

    const newExpense = await prisma.expense.create({
      data: {
        carId,
        category: category || "ALTELE",
        title,
        amount: parseFloat(amount),
        mileage: mileage ? parseInt(mileage) : null,
        date: date ? new Date(date) : new Date(),
        notes: notes || null,
      },
    });

    return NextResponse.json(newExpense, { status: 201 });
  } catch (error: any) {
    console.error("--- EROARE POST /api/expenses ---", error);
    return NextResponse.json(
      { error: error.message || "Eroare la salvare" },
      { status: 500 }
    );
  }
}

// DELETE: Ștergem o cheltuială
export async function DELETE(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const expenseId = searchParams.get("id");

    if (!expenseId) {
      return NextResponse.json({ error: "ID nefurnizat" }, { status: 400 });
    }

    await prisma.expense.deleteMany({
      where: {
        id: expenseId,
        car: { userId },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 