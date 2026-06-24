import { useState, useMemo } from "react";

const CATEGORIES = {
  income: [
    { id: "salary", label: "Salary", icon: "💼" },
    { id: "freelance", label: "Freelance", icon: "💻" },
    { id: "investment", label: "Investment", icon: "📈" },
    { id: "gift", label: "Gift", icon: "🎁" },
    { id: "other_in", label: "Other", icon: "➕" },
  ],
  expense: [
    { id: "food", label: "Food & Dining", icon: "🍽️" },
    { id: "transport", label: "Transport", icon: "🚗" },
    { id: "shopping", label: "Shopping", icon: "🛍️" },
    { id: "bills", label: "Bills & Utilities", icon: "📄" },
    { id: "health", label: "Health", icon: "💊" },
    { id: "entertainment", label: "Entertainment", icon: "🎬" },
    { id: "education", label: "Education", icon: "📚" },
    { id: "other_ex", label: "Other", icon: "📦" },
  ],
};

const ALL_CATEGORIES = [...CATEGORIES.income, ...CATEGORIES.expense];

const PALETTE = {
  income: "#22c55e",
  expense: "#ef4444",
  balance: "#6366f1",
  bars: [
    "#6366f1", "#22c55e", "#f59e0b", "#ef4444",
    "#14b8a6", "#ec4899", "#8b5cf6", "#f97316",
  ],
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getCategoryMeta(id) {
  return ALL_CATEGORIES.find((c) => c.id === id) || { label: id, icon: "💰" };
}

const SAMPLE_DATA = [
  { id: 1, type: "income", category: "salary", amount: 55000, description: "July Salary", date: "2025-07-01" },
  { id: 2, type: "expense", category: "food", amount: 3200, description: "Groceries + Swiggy", date: "2025-07-02" },
  { id: 3, type: "expense", category: "transport", amount: 1500, description: "Monthly metro pass", date: "2025-07-03" },
  { id: 4, type: "income", category: "freelance", amount: 12000, description: "UI project payment", date: "2025-07-05" },
  { id: 5, type: "expense", category: "bills", amount: 2400, description: "Electricity + WiFi", date: "2025-07-06" },
  { id: 6, type: "expense", category: "entertainment", amount: 800, description: "Netflix + movie", date: "2025-07-08" },
  { id: 7, type: "expense", category: "shopping", amount: 4500, description: "Clothes from Myntra", date: "2025-07-10" },
  { id: 8, type: "expense", category: "health", amount: 1200, description: "Pharmacy & checkup", date: "2025-07-12" },
  { id: 9, type: "income", category: "investment", amount: 2000, description: "Mutual fund return", date: "2025-07-14" },
  { id: 10, type: "expense", category: "food", amount: 1800, description: "Weekend outing", date: "2025-07-15" },
  { id: 11, type: "expense", category: "education", amount: 3000, description: "Udemy courses", date: "2025-07-17" },
  { id: 12, type: "expense", category: "transport", amount: 600, description: "Ola rides", date: "2025-07-19" },
];

let nextId = SAMPLE_DATA.length + 1;

// ─── Mini Bar Chart ─────────────────────────────────────────────────────────
function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120, padding: "0 4px" }}>
      {data.map((d, i) => {
        const pct = Math.max((d.value / max) * 100, 2);
        return (
          <div
            key={d.label}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}
            title={`${d.label}: ${formatCurrency(d.value)}`}
          >
            <div
              style={{
                width: "100%",
                height: `${pct}%`,
                background: PALETTE.bars[i % PALETTE.bars.length],
                borderRadius: "4px 4px 0 0",
                transition: "height 0.4s ease",
                minHeight: 4,
              }}
            />
            <span style={{ fontSize: 9, color: "#94a3b8", textAlign: "center", lineHeight: 1.2 }}>
              {d.label.length > 7 ? d.label.slice(0, 6) + "…" : d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ─── Donut Chart ─────────────────────────────────────────────────────────────
function DonutChart({ segments, size = 120 }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  if (total === 0) return <div style={{ width: size, height: size, borderRadius: "50%", background: "#1e293b" }} />;

  let cumulative = 0;
  const r = 40;
  const cx = 60, cy = 60;
  const paths = segments.map((seg) => {
    const pct = seg.value / total;
    const startAngle = cumulative * 2 * Math.PI - Math.PI / 2;
    const endAngle = (cumulative + pct) * 2 * Math.PI - Math.PI / 2;
    cumulative += pct;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = pct > 0.5 ? 1 : 0;
    return (
      <path
        key={seg.label}
        d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`}
        fill={seg.color}
        stroke="#0f172a"
        strokeWidth={1.5}
      />
    );
  });
  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      {paths}
      <circle cx={cx} cy={cy} r={22} fill="#0f172a" />
    </svg>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, color, icon }) {
  return (
    <div
      style={{
        background: "#1e293b",
        borderRadius: 12,
        padding: "16px 20px",
        borderLeft: `4px solid ${color}`,
        flex: 1,
        minWidth: 150,
      }}
    >
      <div style={{ fontSize: 22, marginBottom: 4 }}>{icon}</div>
      <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 6, fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase" }}>
        {label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>
        {formatCurrency(value)}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [transactions, setTransactions] = useState(SAMPLE_DATA);
  const [tab, setTab] = useState("dashboard");
  const [form, setForm] = useState({
    type: "expense",
    category: "food",
    amount: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [filterType, setFilterType] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [toast, setToast] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  // ── Derived analytics ──────────────────────────────────────────────────────
  const totalIncome = useMemo(
    () => transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const totalExpense = useMemo(
    () => transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
    [transactions]
  );
  const balance = totalIncome - totalExpense;

  const expenseByCategory = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([id, value]) => ({ ...getCategoryMeta(id), value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const incomeByCategory = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === "income")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([id, value]) => ({ ...getCategoryMeta(id), value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const donutSegments = expenseByCategory.map((d, i) => ({
    label: d.label,
    value: d.value,
    color: PALETTE.bars[i % PALETTE.bars.length],
  }));

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => filterType === "all" || t.type === filterType)
      .filter((t) => filterCat === "all" || t.category === filterCat)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, filterType, filterCat]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  function handleFormChange(e) {
    const { name, value } = e.target;
    setForm((f) => {
      const updated = { ...f, [name]: value };
      if (name === "type") {
        updated.category = value === "income" ? "salary" : "food";
      }
      return updated;
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      showToast("Enter a valid amount", "error");
      return;
    }
    if (!form.description.trim()) {
      showToast("Description cannot be empty", "error");
      return;
    }
    const newTx = {
      id: nextId++,
      type: form.type,
      category: form.category,
      amount: Math.round(Number(form.amount)),
      description: form.description.trim(),
      date: form.date,
    };
    setTransactions((prev) => [newTx, ...prev]);
    setForm((f) => ({ ...f, amount: "", description: "" }));
    showToast("Transaction added!");
  }

  function handleDelete(id) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setDeleteId(null);
    showToast("Transaction deleted", "error");
  }

  const catOptions = form.type === "income" ? CATEGORIES.income : CATEGORIES.expense;

  // ── Styles ─────────────────────────────────────────────────────────────────
  const s = {
    app: {
      minHeight: "100vh",
      background: "#0f172a",
      color: "#e2e8f0",
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      position: "relative",
    },
    header: {
      background: "#1e293b",
      borderBottom: "1px solid #334155",
      padding: "0 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: 60,
      position: "sticky",
      top: 0,
      zIndex: 100,
    },
    logo: { display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 18, color: "#f8fafc" },
    logoAccent: { color: "#6366f1" },
    nav: { display: "flex", gap: 4 },
    navBtn: (active) => ({
      padding: "8px 16px",
      borderRadius: 8,
      border: "none",
      background: active ? "#6366f1" : "transparent",
      color: active ? "#fff" : "#94a3b8",
      cursor: "pointer",
      fontWeight: 500,
      fontSize: 14,
      transition: "all 0.2s",
    }),
    main: { maxWidth: 1100, margin: "0 auto", padding: "28px 20px" },
    section: { marginBottom: 32 },
    sectionTitle: { fontSize: 15, fontWeight: 600, color: "#94a3b8", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.06em" },
    statsRow: { display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 28 },
    card: {
      background: "#1e293b",
      borderRadius: 14,
      padding: "20px 22px",
      border: "1px solid #334155",
    },
    grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, marginBottom: 28 },
    row: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
    label: { fontSize: 13, color: "#94a3b8" },
    value: { fontSize: 14, fontWeight: 600, color: "#f1f5f9" },
    input: {
      width: "100%",
      background: "#0f172a",
      border: "1px solid #334155",
      borderRadius: 8,
      padding: "10px 14px",
      color: "#f1f5f9",
      fontSize: 14,
      outline: "none",
      boxSizing: "border-box",
      marginBottom: 12,
    },
    select: {
      width: "100%",
      background: "#0f172a",
      border: "1px solid #334155",
      borderRadius: 8,
      padding: "10px 14px",
      color: "#f1f5f9",
      fontSize: 14,
      outline: "none",
      boxSizing: "border-box",
      marginBottom: 12,
      appearance: "none",
      cursor: "pointer",
    },
    btnRow: { display: "flex", gap: 10, marginTop: 4 },
    btnIncome: (active) => ({
      flex: 1,
      padding: "10px",
      borderRadius: 8,
      border: "2px solid",
      borderColor: active ? "#22c55e" : "#334155",
      background: active ? "#14532d" : "transparent",
      color: active ? "#4ade80" : "#94a3b8",
      cursor: "pointer",
      fontWeight: 600,
      fontSize: 13,
      transition: "all 0.2s",
    }),
    btnExpense: (active) => ({
      flex: 1,
      padding: "10px",
      borderRadius: 8,
      border: "2px solid",
      borderColor: active ? "#ef4444" : "#334155",
      background: active ? "#450a0a" : "transparent",
      color: active ? "#f87171" : "#94a3b8",
      cursor: "pointer",
      fontWeight: 600,
      fontSize: 13,
      transition: "all 0.2s",
    }),
    submitBtn: {
      width: "100%",
      padding: "12px",
      borderRadius: 8,
      border: "none",
      background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
      color: "#fff",
      fontWeight: 700,
      fontSize: 15,
      cursor: "pointer",
      marginTop: 4,
    },
    txRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "12px 0",
      borderBottom: "1px solid #1e293b",
    },
    txLeft: { display: "flex", alignItems: "center", gap: 12 },
    txIcon: (type) => ({
      width: 40,
      height: 40,
      borderRadius: 10,
      background: type === "income" ? "#14532d" : "#450a0a",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 18,
      flexShrink: 0,
    }),
    txMeta: { display: "flex", flexDirection: "column" },
    txDesc: { fontSize: 14, fontWeight: 600, color: "#f1f5f9" },
    txDate: { fontSize: 12, color: "#64748b", marginTop: 2 },
    txAmount: (type) => ({
      fontWeight: 700,
      fontSize: 15,
      color: type === "income" ? "#4ade80" : "#f87171",
    }),
    deleteBtn: {
      background: "transparent",
      border: "none",
      color: "#64748b",
      cursor: "pointer",
      fontSize: 16,
      padding: "4px 8px",
      borderRadius: 6,
      marginLeft: 8,
    },
    badge: (type) => ({
      fontSize: 11,
      padding: "2px 8px",
      borderRadius: 20,
      background: type === "income" ? "#14532d" : "#450a0a",
      color: type === "income" ? "#4ade80" : "#f87171",
      fontWeight: 600,
    }),
    catBar: (pct, color) => ({
      height: 6,
      borderRadius: 3,
      background: `linear-gradient(90deg, ${color} ${pct}%, #1e293b ${pct}%)`,
      marginTop: 4,
      marginBottom: 10,
    }),
    filterRow: { display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" },
    filterSelect: {
      background: "#1e293b",
      border: "1px solid #334155",
      borderRadius: 8,
      padding: "8px 14px",
      color: "#f1f5f9",
      fontSize: 13,
      outline: "none",
      cursor: "pointer",
    },
    toast: (type) => ({
      position: "fixed",
      bottom: 28,
      right: 28,
      background: type === "error" ? "#450a0a" : "#14532d",
      border: `1px solid ${type === "error" ? "#ef4444" : "#22c55e"}`,
      color: type === "error" ? "#f87171" : "#4ade80",
      padding: "12px 20px",
      borderRadius: 10,
      fontWeight: 600,
      fontSize: 14,
      zIndex: 9999,
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
      animation: "slideIn 0.3s ease",
    }),
    modal: {
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.7)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 999,
    },
    modalBox: {
      background: "#1e293b",
      border: "1px solid #334155",
      borderRadius: 14,
      padding: 28,
      maxWidth: 380,
      width: "90%",
      textAlign: "center",
    },
  };

  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;
  const topExpense = expenseByCategory[0];
  const recentTxs = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  return (
    <div style={s.app}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        @keyframes slideIn { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        * { box-sizing: border-box; }
        body { margin: 0; }
        input::placeholder { color: #475569; }
        select option { background: #1e293b; }
        ::-webkit-scrollbar { width: 6px; } 
        ::-webkit-scrollbar-track { background: #0f172a; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
      `}</style>

      {/* ── Header ── */}
      <header style={s.header}>
        <div style={s.logo}>
          <span>💰</span>
          <span>Expense<span style={s.logoAccent}>IQ</span></span>
        </div>
        <nav style={s.nav}>
          {[
            { key: "dashboard", label: "📊 Dashboard" },
            { key: "add", label: "➕ Add" },
            { key: "transactions", label: "📋 Transactions" },
            { key: "analytics", label: "📈 Analytics" },
          ].map((t) => (
            <button key={t.key} style={s.navBtn(tab === t.key)} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </nav>
        <div style={{ fontSize: 13, color: "#64748b" }}>
          {balance >= 0 ? "✅" : "⚠️"} Balance: <span style={{ color: balance >= 0 ? "#4ade80" : "#f87171", fontWeight: 700 }}>{formatCurrency(balance)}</span>
        </div>
      </header>

      <main style={s.main}>

        {/* ─── DASHBOARD TAB ─── */}
        {tab === "dashboard" && (
          <>
            {/* Stat cards */}
            <div style={s.statsRow}>
              <StatCard label="Total Income" value={totalIncome} color={PALETTE.income} icon="📥" />
              <StatCard label="Total Expenses" value={totalExpense} color={PALETTE.expense} icon="📤" />
              <StatCard label="Net Balance" value={balance} color={balance >= 0 ? PALETTE.income : PALETTE.expense} icon={balance >= 0 ? "🟢" : "🔴"} />
            </div>

            {/* Quick insight cards */}
            <div style={s.grid2}>
              <div style={s.card}>
                <div style={{ ...s.sectionTitle, marginBottom: 12 }}>💡 Quick Insights</div>
                <div style={s.row}>
                  <span style={s.label}>Savings Rate</span>
                  <span style={{ ...s.value, color: savingsRate >= 20 ? "#4ade80" : "#f59e0b" }}>{savingsRate}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: "#0f172a", marginBottom: 16 }}>
                  <div style={{ height: "100%", width: `${Math.min(savingsRate, 100)}%`, borderRadius: 3, background: savingsRate >= 20 ? "#22c55e" : "#f59e0b", transition: "width 0.5s" }} />
                </div>
                <div style={s.row}>
                  <span style={s.label}>Transactions</span>
                  <span style={s.value}>{transactions.length}</span>
                </div>
                <div style={s.row}>
                  <span style={s.label}>Avg. Daily Expense</span>
                  <span style={{ ...s.value, color: "#f87171" }}>
                    {formatCurrency(Math.round(totalExpense / Math.max(new Set(transactions.filter(t => t.type === "expense").map(t => t.date)).size, 1)))}
                  </span>
                </div>
                {topExpense && (
                  <div style={s.row}>
                    <span style={s.label}>Top Spend Category</span>
                    <span style={s.value}>{topExpense.icon} {topExpense.label}</span>
                  </div>
                )}
                <div style={s.row}>
                  <span style={s.label}>Budget Health</span>
                  <span style={{ fontWeight: 700, color: balance >= 0 ? "#4ade80" : "#f87171" }}>
                    {balance >= 0 ? "✅ Positive" : "⚠️ Overspent"}
                  </span>
                </div>
              </div>

              {/* Recent Transactions */}
              <div style={s.card}>
                <div style={{ ...s.sectionTitle, marginBottom: 12 }}>🕐 Recent Transactions</div>
                {recentTxs.map((tx) => {
                  const meta = getCategoryMeta(tx.category);
                  return (
                    <div key={tx.id} style={s.txRow}>
                      <div style={s.txLeft}>
                        <div style={s.txIcon(tx.type)}>{meta.icon}</div>
                        <div style={s.txMeta}>
                          <span style={s.txDesc}>{tx.description}</span>
                          <span style={s.txDate}>{formatDate(tx.date)} · {meta.label}</span>
                        </div>
                      </div>
                      <span style={s.txAmount(tx.type)}>
                        {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Expense breakdown donut */}
            <div style={s.grid2}>
              <div style={s.card}>
                <div style={{ ...s.sectionTitle, marginBottom: 16 }}>🍩 Expense Breakdown</div>
                <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
                  <DonutChart segments={donutSegments} size={130} />
                  <div style={{ flex: 1 }}>
                    {expenseByCategory.slice(0, 5).map((d, i) => (
                      <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: PALETTE.bars[i % PALETTE.bars.length], flexShrink: 0 }} />
                        <span style={{ fontSize: 13, color: "#94a3b8", flex: 1 }}>{d.label}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{formatCurrency(d.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={s.card}>
                <div style={{ ...s.sectionTitle, marginBottom: 8 }}>📊 Expense by Category</div>
                {expenseByCategory.length > 0 ? (
                  <BarChart data={expenseByCategory.slice(0, 8).map((d, i) => ({ label: d.label, value: d.value, color: PALETTE.bars[i % PALETTE.bars.length] }))} />
                ) : (
                  <div style={{ textAlign: "center", color: "#475569", paddingTop: 40 }}>No expenses yet</div>
                )}
              </div>
            </div>
          </>
        )}

        {/* ─── ADD TRANSACTION TAB ─── */}
        {tab === "add" && (
          <div style={{ maxWidth: 480, margin: "0 auto" }}>
            <div style={{ ...s.card, marginBottom: 20 }}>
              <div style={{ ...s.sectionTitle, marginBottom: 20 }}>➕ Add Transaction</div>

              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8, fontWeight: 500 }}>TRANSACTION TYPE</div>
                <div style={s.btnRow}>
                  <button style={s.btnIncome(form.type === "income")} onClick={() => setForm((f) => ({ ...f, type: "income", category: "salary" }))}>
                    📥 Income
                  </button>
                  <button style={s.btnExpense(form.type === "expense")} onClick={() => setForm((f) => ({ ...f, type: "expense", category: "food" }))}>
                    📤 Expense
                  </button>
                </div>
              </div>

              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6, fontWeight: 500 }}>CATEGORY</div>
              <select name="category" value={form.category} onChange={handleFormChange} style={s.select}>
                {catOptions.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                ))}
              </select>

              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6, fontWeight: 500 }}>AMOUNT (₹)</div>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleFormChange}
                placeholder="Enter amount"
                style={s.input}
                min="1"
              />

              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6, fontWeight: 500 }}>DESCRIPTION</div>
              <input
                type="text"
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="What was this for?"
                style={s.input}
                maxLength={60}
              />

              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6, fontWeight: 500 }}>DATE</div>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleFormChange}
                style={{ ...s.input, colorScheme: "dark" }}
              />

              <button style={s.submitBtn} onClick={handleSubmit}>
                Add {form.type === "income" ? "Income ✅" : "Expense 🔴"}
              </button>
            </div>

            {/* Summary preview */}
            <div style={s.card}>
              <div style={{ ...s.sectionTitle, marginBottom: 12 }}>📊 Current Summary</div>
              <div style={s.row}><span style={s.label}>Income</span><span style={{ ...s.value, color: "#4ade80" }}>{formatCurrency(totalIncome)}</span></div>
              <div style={s.row}><span style={s.label}>Expenses</span><span style={{ ...s.value, color: "#f87171" }}>{formatCurrency(totalExpense)}</span></div>
              <div style={{ borderTop: "1px solid #334155", paddingTop: 12, marginTop: 4 }}>
                <div style={s.row}>
                  <span style={{ ...s.label, fontWeight: 700, color: "#e2e8f0" }}>Balance</span>
                  <span style={{ ...s.value, fontSize: 18, color: balance >= 0 ? "#4ade80" : "#f87171" }}>{formatCurrency(balance)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TRANSACTIONS TAB ─── */}
        {tab === "transactions" && (
          <>
            <div style={s.filterRow}>
              <select style={s.filterSelect} value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <select style={s.filterSelect} value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
                <option value="all">All Categories</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                ))}
              </select>
              <span style={{ fontSize: 13, color: "#64748b", alignSelf: "center" }}>
                {filteredTransactions.length} transactions
              </span>
            </div>

            <div style={s.card}>
              {filteredTransactions.length === 0 ? (
                <div style={{ textAlign: "center", padding: 48, color: "#475569" }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📭</div>
                  <div style={{ fontSize: 15 }}>No transactions found</div>
                  <div style={{ fontSize: 13, marginTop: 6 }}>Try changing your filters or add a new transaction</div>
                </div>
              ) : (
                filteredTransactions.map((tx) => {
                  const meta = getCategoryMeta(tx.category);
                  return (
                    <div key={tx.id} style={{ ...s.txRow, padding: "14px 0" }}>
                      <div style={s.txLeft}>
                        <div style={s.txIcon(tx.type)}>{meta.icon}</div>
                        <div style={s.txMeta}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={s.txDesc}>{tx.description}</span>
                            <span style={s.badge(tx.type)}>{tx.type}</span>
                          </div>
                          <span style={s.txDate}>{formatDate(tx.date)} · {meta.label}</span>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <span style={s.txAmount(tx.type)}>
                          {tx.type === "income" ? "+" : "-"}{formatCurrency(tx.amount)}
                        </span>
                        <button style={s.deleteBtn} onClick={() => setDeleteId(tx.id)} title="Delete">🗑️</button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* ─── ANALYTICS TAB ─── */}
        {tab === "analytics" && (
          <>
            <div style={s.grid2}>
              {/* Income sources */}
              <div style={s.card}>
                <div style={{ ...s.sectionTitle, marginBottom: 16 }}>📥 Income Sources</div>
                {incomeByCategory.length === 0 ? (
                  <div style={{ color: "#475569", textAlign: "center", padding: "20px 0" }}>No income recorded</div>
                ) : incomeByCategory.map((d, i) => {
                  const pct = Math.round((d.value / totalIncome) * 100);
                  return (
                    <div key={d.id}>
                      <div style={s.row}>
                        <span style={{ fontSize: 13, color: "#e2e8f0" }}>{d.icon} {d.label}</span>
                        <div style={{ textAlign: "right" }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#4ade80" }}>{formatCurrency(d.value)}</span>
                          <span style={{ fontSize: 11, color: "#64748b", marginLeft: 6 }}>{pct}%</span>
                        </div>
                      </div>
                      <div style={s.catBar(pct, PALETTE.bars[i % PALETTE.bars.length])} />
                    </div>
                  );
                })}
              </div>

              {/* Expense breakdown */}
              <div style={s.card}>
                <div style={{ ...s.sectionTitle, marginBottom: 16 }}>📤 Expense Breakdown</div>
                {expenseByCategory.length === 0 ? (
                  <div style={{ color: "#475569", textAlign: "center", padding: "20px 0" }}>No expenses recorded</div>
                ) : expenseByCategory.map((d, i) => {
                  const pct = Math.round((d.value / totalExpense) * 100);
                  return (
                    <div key={d.id}>
                      <div style={s.row}>
                        <span style={{ fontSize: 13, color: "#e2e8f0" }}>{d.icon} {d.label}</span>
                        <div style={{ textAlign: "right" }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#f87171" }}>{formatCurrency(d.value)}</span>
                          <span style={{ fontSize: 11, color: "#64748b", marginLeft: 6 }}>{pct}%</span>
                        </div>
                      </div>
                      <div style={s.catBar(pct, PALETTE.bars[i % PALETTE.bars.length])} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Financial overview */}
            <div style={s.card}>
              <div style={{ ...s.sectionTitle, marginBottom: 20 }}>📊 Financial Overview</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
                {[
                  { label: "Savings Rate", value: `${savingsRate}%`, color: savingsRate >= 20 ? "#4ade80" : "#f59e0b", icon: "💹" },
                  { label: "Income vs Expense", value: totalExpense > 0 ? `${Math.round((totalIncome / totalExpense) * 100)}%` : "N/A", color: "#6366f1", icon: "⚖️" },
                  { label: "Highest Income", value: incomeByCategory[0] ? formatCurrency(incomeByCategory[0].value) : "₹0", color: "#4ade80", icon: "🏆" },
                  { label: "Highest Spend", value: expenseByCategory[0] ? formatCurrency(expenseByCategory[0].value) : "₹0", color: "#f87171", icon: "🔺" },
                ].map((item) => (
                  <div key={item.label} style={{ background: "#0f172a", borderRadius: 10, padding: "14px 16px" }}>
                    <div style={{ fontSize: 24, marginBottom: 6 }}>{item.icon}</div>
                    <div style={{ fontSize: 11, color: "#64748b", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>{item.label}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: item.color, marginTop: 4 }}>{item.value}</div>
                  </div>
                ))}
              </div>

              {/* Income vs expense bar visual */}
              <div style={{ marginTop: 24 }}>
                <div style={{ fontSize: 13, color: "#64748b", marginBottom: 10 }}>Income vs Expense comparison</div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, color: "#94a3b8", width: 80 }}>Income</span>
                  <div style={{ flex: 1, height: 24, background: "#0f172a", borderRadius: 6, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${totalIncome + totalExpense > 0 ? (totalIncome / (totalIncome + totalExpense)) * 100 : 0}%`, background: "#22c55e", borderRadius: 6, transition: "width 0.5s" }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#4ade80", width: 90, textAlign: "right" }}>{formatCurrency(totalIncome)}</span>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "#94a3b8", width: 80 }}>Expense</span>
                  <div style={{ flex: 1, height: 24, background: "#0f172a", borderRadius: 6, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${totalIncome + totalExpense > 0 ? (totalExpense / (totalIncome + totalExpense)) * 100 : 0}%`, background: "#ef4444", borderRadius: 6, transition: "width 0.5s" }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#f87171", width: 90, textAlign: "right" }}>{formatCurrency(totalExpense)}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      {/* ── Delete Confirmation Modal ── */}
      {deleteId && (
        <div style={s.modal} onClick={() => setDeleteId(null)}>
          <div style={s.modalBox} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete Transaction?</div>
            <div style={{ fontSize: 14, color: "#94a3b8", marginBottom: 24 }}>This action cannot be undone.</div>
            <div style={{ display: "flex", gap: 12 }}>
              <button
                onClick={() => setDeleteId(null)}
                style={{ flex: 1, padding: 12, borderRadius: 8, border: "1px solid #334155", background: "transparent", color: "#94a3b8", cursor: "pointer", fontWeight: 600 }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                style={{ flex: 1, padding: 12, borderRadius: 8, border: "none", background: "#450a0a", color: "#f87171", cursor: "pointer", fontWeight: 700 }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && <div style={s.toast(toast.type)}>{toast.msg}</div>}
    </div>
  );
}
