"use client";

import { useState, useEffect } from "react";

interface Car {
  id: string;
  brand: string;
  model: string | null;
  plateNumber: string;
  itpDate: string | null;
  rcaDate: string | null;
  rovinietaDate: string | null;
}

interface Expense {
  id: string;
  carId: string;
  category: string;
  title: string;
  amount: number;
  mileage: number | null;
  date: string;
  notes: string | null;
  car?: { brand: string; plateNumber: string };
}

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<"cars" | "expenses">("cars");

  // --- STĂRI MAȘINI ---
  const [cars, setCars] = useState<Car[]>([]);
  const [loadingCars, setLoadingCars] = useState(true);
  const [isSubmittingCar, setIsSubmittingCar] = useState(false);
  const [editingCarId, setEditingCarId] = useState<string | null>(null);
  const [carFormData, setCarFormData] = useState({
    brand: "",
    model: "",
    plateNumber: "",
    itpDate: "",
    rcaDate: "",
    rovinietaDate: "",
  });

  // --- STĂRI CHELTUIELI ---
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [isSubmittingExpense, setIsSubmittingExpense] = useState(false);
  const [expenseFormData, setExpenseFormData] = useState({
    carId: "",
    category: "SERVICE",
    title: "",
    amount: "",
    mileage: "",
    date: new Date().toISOString().split("T")[0],
    notes: "",
  });

  // --- STĂRI AI CHAT ---
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: "Salut! Sunt asistentul tău auto. Pune-mi orice întrebare despre mașinile sau cheltuielile tale!",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isSendingAi, setIsSendingAi] = useState(false);

  useEffect(() => {
    fetchCars();
    fetchExpenses();
  }, []);

  // Setează prima mașină implicită în formularul de cheltuieli când se încarcă mașinile
  useEffect(() => {
    if (cars.length > 0 && !expenseFormData.carId) {
      setExpenseFormData((prev) => ({ ...prev, carId: cars[0].id }));
    }
  }, [cars]);

  // --- FETCHERS ---
  async function fetchCars() {
    try {
      const res = await fetch("/api/cars");
      if (res.ok) setCars(await res.json());
    } catch (err) {
      console.error("Eroare la încărcarea mașinilor:", err);
    } finally {
      setLoadingCars(false);
    }
  }

  async function fetchExpenses() {
    try {
      const res = await fetch("/api/expenses");
      if (res.ok) setExpenses(await res.json());
    } catch (err) {
      console.error("Eroare la încărcarea cheltuielilor:", err);
    } finally {
      setLoadingExpenses(false);
    }
  }

  // --- HANDLERS MAȘINI ---
  const handleCarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingCar(true);

    const method = editingCarId ? "PUT" : "POST";
    const bodyData = editingCarId
      ? { ...carFormData, id: editingCarId }
      : carFormData;

    try {
      const res = await fetch("/api/cars", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      if (res.ok) {
        await fetchCars();
        resetCarForm();
      } else {
        alert("Eroare la salvarea mașinii.");
      }
    } catch (err) {
      alert("Eroare de rețea.");
    } finally {
      setIsSubmittingCar(false);
    }
  };

  const resetCarForm = () => {
    setCarFormData({
      brand: "",
      model: "",
      plateNumber: "",
      itpDate: "",
      rcaDate: "",
      rovinietaDate: "",
    });
    setEditingCarId(null);
  };

  const handleEditCar = (car: Car) => {
    setEditingCarId(car.id);
    setCarFormData({
      brand: car.brand,
      model: car.model || "",
      plateNumber: car.plateNumber,
      itpDate: car.itpDate ? car.itpDate.split("T")[0] : "",
      rcaDate: car.rcaDate ? car.rcaDate.split("T")[0] : "",
      rovinietaDate: car.rovinietaDate ? car.rovinietaDate.split("T")[0] : "",
    });
  };

  const handleDeleteCar = async (id: string) => {
    if (!confirm("Sigur vrei să ștergi această mașină?")) return;
    try {
      const res = await fetch(`/api/cars?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setCars(cars.filter((c) => c.id !== id));
        fetchExpenses(); // Re-încărcăm și cheltuielile pentru că cele asociate au fost șterse automat
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- HANDLERS CHELTUIELI ---
  const handleExpenseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseFormData.carId) {
      alert("Te rugăm să selectezi o mașină!");
      return;
    }
    setIsSubmittingExpense(true);

    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expenseFormData),
      });

      if (res.ok) {
        await fetchExpenses();
        setExpenseFormData((prev) => ({
          ...prev,
          title: "",
          amount: "",
          mileage: "",
          notes: "",
        }));
      } else {
        alert("Eroare la salvarea cheltuielii.");
      }
    } catch (err) {
      alert("Eroare de rețea.");
    } finally {
      setIsSubmittingExpense(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm("Ștergi această înregistrare?")) return;
    try {
      const res = await fetch(`/api/expenses?id=${id}`, { method: "DELETE" });
      if (res.ok) setExpenses(expenses.filter((e) => e.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // --- HANDLERS AI CHAT ---
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isSendingAi) return;

    const userMessage = chatInput.trim();
    setChatInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setIsSendingAi(true);

    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, { role: "model", text: data.reply }]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "model", text: "Eroare: " + (data.error || "Nu s-a putut procesa cererea.") },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "model", text: "Eroare de rețea la conectarea cu Asistentul AI." },
      ]);
    } finally {
      setIsSendingAi(false);
    }
  };

  const handleTestAlerts = async () => {
    try {
      const res = await fetch("/api/cron/send-alerts");
      const data = await res.json();
      if (res.ok) {
        alert(`Verificare completă! Alerte trimise pe e-mail: ${data.sentAlertsCount}`);
      } else {
        alert("Eroare la trimitere: " + (data.error || "Necunoscută"));
      }
    } catch (err) {
      alert("A apărut o eroare la declanșarea verificării.");
    }
  };

  const getExpirationBadge = (dateString: string | null) => {
    if (!dateString) return <span className="text-slate-500">Nespecificat</span>;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expDate = new Date(dateString);
    expDate.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const formattedDate = expDate.toLocaleDateString("ro-RO");

    if (diffDays < 0) {
      return (
        <span className="bg-red-500/10 text-red-400 border border-red-500/20 text-xs px-2 py-0.5 rounded font-medium">
          EXPIRED ({formattedDate})
        </span>
      );
    } else if (diffDays <= 30) {
      return (
        <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs px-2 py-0.5 rounded font-medium">
          În {diffDays} zile ({formattedDate})
        </span>
      );
    } else {
      return (
        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs px-2 py-0.5 rounded font-medium">
          {formattedDate}
        </span>
      );
    }
  };

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-10 pb-24">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Panou de Control Auto
            </h1>
            <p className="text-slate-400 mt-1">
              Gestionează mașinile, calculează cheltuielile și discută cu AI-ul.
            </p>
          </div>
          <button
            type="button"
            onClick={handleTestAlerts}
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 text-sm px-4 py-2.5 rounded-xl border border-slate-800 transition flex items-center gap-2 shadow-lg"
          >
            <span>🔔</span> Testează Alerte E-mail
          </button>
        </div>

        {/* Tab-uri Navigare */}
        <div className="flex border-b border-slate-800 gap-2">
          <button
            onClick={() => setActiveTab("cars")}
            className={`pb-3 px-4 font-semibold text-sm border-b-2 transition ${
              activeTab === "cars"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            🚗 Mașinile Mele ({cars.length})
          </button>
          <button
            onClick={() => setActiveTab("expenses")}
            className={`pb-3 px-4 font-semibold text-sm border-b-2 transition ${
              activeTab === "expenses"
                ? "border-blue-500 text-blue-400"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            💰 Jurnal Costuri ({expenses.length})
          </button>
        </div>

        {/* TAB 1: MAȘINI */}
        {activeTab === "cars" && (
          <div className="space-y-8">
            <form
              onSubmit={handleCarSubmit}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h2 className="text-xl font-semibold text-white">
                  {editingCarId ? "Editează Mașina" : "Adaugă o mașină nouă"}
                </h2>
                {editingCarId && (
                  <button
                    type="button"
                    onClick={resetCarForm}
                    className="text-xs text-slate-400 hover:text-white underline"
                  >
                    Renunță
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Marcă *</label>
                  <input
                    type="text"
                    required
                    value={carFormData.brand}
                    onChange={(e) => setCarFormData({ ...carFormData, brand: e.target.value })}
                    placeholder="ex: Dacia"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Model</label>
                  <input
                    type="text"
                    value={carFormData.model}
                    onChange={(e) => setCarFormData({ ...carFormData, model: e.target.value })}
                    placeholder="ex: Logan"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Nr. Înmatriculare *</label>
                  <input
                    type="text"
                    required
                    value={carFormData.plateNumber}
                    onChange={(e) => setCarFormData({ ...carFormData, plateNumber: e.target.value })}
                    placeholder="ex: B 123 ABC"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Expirare ITP</label>
                  <input
                    type="date"
                    value={carFormData.itpDate}
                    onChange={(e) => setCarFormData({ ...carFormData, itpDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 scheme-dark"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Expirare RCA</label>
                  <input
                    type="date"
                    value={carFormData.rcaDate}
                    onChange={(e) => setCarFormData({ ...carFormData, rcaDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 scheme-dark"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1.5">Expirare Rovinietă</label>
                  <input
                    type="date"
                    value={carFormData.rovinietaDate}
                    onChange={(e) => setCarFormData({ ...carFormData, rovinietaDate: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 scheme-dark"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingCar}
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 px-6 rounded-lg transition disabled:opacity-50"
              >
                {isSubmittingCar ? "Se salvează..." : editingCarId ? "Actualizează Mașină" : "Adaugă Mașină"}
              </button>
            </form>

            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Mașinile Tale</h2>
              {loadingCars ? (
                <p className="text-slate-400">Se încarcă mașinile...</p>
              ) : cars.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center text-slate-400">
                  Nu ai nicio mașină adăugată momentan.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cars.map((car) => (
                    <div key={car.id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg text-white">
                            {car.brand} {car.model || ""}
                          </h3>
                          <span className="inline-block bg-slate-800 text-blue-400 text-xs font-semibold px-2.5 py-1 rounded-md border border-slate-700 mt-1">
                            {car.plateNumber}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditCar(car)}
                            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-md transition"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCar(car.id)}
                            className="text-xs bg-red-950/40 hover:bg-red-900/60 text-red-400 px-2.5 py-1 rounded-md border border-red-900/40 transition"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="text-sm text-slate-300 space-y-2 pt-3 border-t border-slate-800">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">ITP:</span>
                          {getExpirationBadge(car.itpDate)}
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">RCA:</span>
                          {getExpirationBadge(car.rcaDate)}
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Rovinietă:</span>
                          {getExpirationBadge(car.rovinietaDate)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: CHELTUIELI */}
        {activeTab === "expenses" && (
          <div className="space-y-8">
            {/* Card Sumar Totale */}
            <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-800/50 p-6 rounded-2xl flex justify-between items-center">
              <div>
                <p className="text-sm text-blue-300">Total Cheltuieli Înregistrate</p>
                <h3 className="text-3xl font-extrabold text-white mt-1">{totalSpent.toFixed(2)} RON</h3>
              </div>
              <span className="text-4xl">💳</span>
            </div>

            {/* Formular adăugare cheltuială */}
            <form
              onSubmit={handleExpenseSubmit}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-5"
            >
              <h2 className="text-xl font-semibold text-white border-b border-slate-800 pb-3">
                Adaugă o Cheltuială Nouă
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-1">Mașină *</label>
                  <select
                    value={expenseFormData.carId}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, carId: e.target.value })}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100"
                  >
                    {cars.length === 0 && <option value="">Nu ai nicio mașină salvată</option>}
                    {cars.map((car) => (
                      <option key={car.id} value={car.id}>
                        {car.brand} ({car.plateNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-300 mb-1">Categorie *</label>
                  <select
                    value={expenseFormData.category}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100"
                  >
                    <option value="SERVICE">🛠 Service / Reparatii</option>
                    <option value="COMBUSTIBIL">⛽ Combustibil</option>
                    <option value="RCA/ITP">📄 RCA / ITP / Taxe</option>
                    <option value="ALTELE">📦 Altele</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-300 mb-1">Titlu / Descriere *</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Schimb ulei + filtre"
                    value={expenseFormData.title}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, title: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-300 mb-1">Sumă (RON) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="ex: 450"
                    value={expenseFormData.amount}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, amount: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-300 mb-1">Kilometraj opțional</label>
                  <input
                    type="number"
                    placeholder="ex: 185000"
                    value={expenseFormData.mileage}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, mileage: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-sm text-slate-300 mb-1">Data *</label>
                  <input
                    type="date"
                    required
                    value={expenseFormData.date}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, date: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 scheme-dark"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingExpense || cars.length === 0}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-6 rounded-lg transition disabled:opacity-50"
              >
                {isSubmittingExpense ? "Se salvează..." : "Adaugă Cheltuială"}
              </button>
            </form>

            {/* Istoric cheltuieli */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">Istoric Cheltuieli</h2>
              {loadingExpenses ? (
                <p className="text-slate-400">Se încarcă cheltuielile...</p>
              ) : expenses.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center text-slate-400">
                  Nu ai înregistrat nicio cheltuială până acum.
                </div>
              ) : (
                <div className="space-y-3">
                  {expenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 shadow"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-base">{exp.title}</span>
                          <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                            {exp.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          🚗 {exp.car?.brand} ({exp.car?.plateNumber}) • 📅 {new Date(exp.date).toLocaleDateString("ro-RO")}
                          {exp.mileage ? ` • 🛣️ ${exp.mileage} km` : ""}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <span className="font-extrabold text-emerald-400 text-lg">{exp.amount.toFixed(2)} RON</span>
                        <button
                          onClick={() => handleDeleteExpense(exp.id)}
                          className="text-xs text-red-400 hover:text-red-300 border border-red-900/40 bg-red-950/30 px-2.5 py-1 rounded"
                        >
                          Șterge
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {/* --- ASISTENT AI WIDGET FLOATANT --- */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isChatOpen ? (
          <button
            onClick={() => setIsChatOpen(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-full shadow-2xl flex items-center gap-2 font-medium transition transform hover:scale-105"
          >
            <span className="text-xl">🤖</span>
            <span>Întreabă AI-ul</span>
          </button>
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-80 sm:w-96 h-[480px] shadow-2xl flex flex-col overflow-hidden">
            {/* Header Chat */}
            <div className="bg-slate-800/80 p-3.5 border-b border-slate-700/60 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span>🤖</span>
                <h3 className="font-bold text-white text-sm">Asistent Auto AI</h3>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold px-2"
              >
                ✕
              </button>
            </div>

            {/* Corp Mesaje */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3 text-sm">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl max-w-[85%] ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white ml-auto"
                      : "bg-slate-800 text-slate-200 border border-slate-700/50 mr-auto"
                  }`}
                >
                  {msg.text}
                </div>
              ))}
              {isSendingAi && (
                <div className="bg-slate-800 text-slate-400 p-2.5 rounded-xl border border-slate-700/50 mr-auto text-xs animate-pulse">
                  AI-ul se gândește...
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-950 flex gap-2">
              <input
                type="text"
                placeholder="Scrie o întrebare..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={isSendingAi}
                className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50"
              >
                Trimite
              </button>
            </form>
          </div>
        )}
      </div>

    </div>
  );
}