import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

// GET: Preluăm toate mașinile utilizatorului conectat
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
    }

    const cars = await prisma.car.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(cars);
  } catch (error) {
    console.error("--- EROARE GET /api/cars ---", error);
    return NextResponse.json(
      { error: "Eroare la preluarea datelor" },
      { status: 500 }
    );
  }
}

// POST: Salvăm o mașină nouă
export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
    }

    const body = await req.json();
    const { brand, model, plateNumber, itpDate, rcaDate, rovinietaDate } = body;

    if (!brand || !plateNumber) {
      return NextResponse.json(
        { error: "Marca și numărul de înmatriculare sunt obligatorii" },
        { status: 400 }
      );
    }

    const newCar = await prisma.car.create({
      data: {
        userId,
        brand,
        model: model || null,
        plateNumber,
        itpDate: itpDate ? new Date(itpDate) : null,
        rcaDate: rcaDate ? new Date(rcaDate) : null,
        rovinietaDate: rovinietaDate ? new Date(rovinietaDate) : null,
      },
    });

    return NextResponse.json(newCar, { status: 201 });
  } catch (error: any) {
    console.error("--- EROARE POST /api/cars ---", error);
    return NextResponse.json(
      { error: error.message || "Eroare la salvarea mașinii" },
      { status: 500 }
    );
  }
}

// PUT: Actualizăm o mașină existentă
export async function PUT(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
    }

    const body = await req.json();
    const { id, brand, model, plateNumber, itpDate, rcaDate, rovinietaDate } = body;

    if (!id) {
      return NextResponse.json({ error: "ID-ul mașinii lipsește" }, { status: 400 });
    }

    const updatedCar = await prisma.car.updateMany({
      where: { id, userId },
      data: {
        brand,
        model: model || null,
        plateNumber,
        itpDate: itpDate ? new Date(itpDate) : null,
        rcaDate: rcaDate ? new Date(rcaDate) : null,
        rovinietaDate: rovinietaDate ? new Date(rovinietaDate) : null,
      },
    });

    return NextResponse.json(updatedCar);
  } catch (error: any) {
    console.error("--- EROARE PUT /api/cars ---", error);
    return NextResponse.json(
      { error: error.message || "Eroare la editare" },
      { status: 500 }
    );
  }
}

// DELETE: Ștergem o mașină
export async function DELETE(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const carId = searchParams.get("id");

    if (!carId) {
      return NextResponse.json({ error: "ID nefurnizat" }, { status: 400 });
    }

    await prisma.car.deleteMany({
      where: { id: carId, userId },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("--- EROARE DELETE /api/cars ---", error);
    return NextResponse.json(
      { error: error.message || "Eroare la ștergere" },
      { status: 500 }
    );
  }
}