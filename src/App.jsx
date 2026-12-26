import { useState, useEffect } from "react";

const CATEGORIES = ["All", "Electrician", "Plumber", "Cleaner", "Appliance"];
const SLOTS = ["10:00 AM", "12:00 PM", "3:00 PM", "5:00 PM"];

const INIT_SERVICES = [
  { id: 1, name: "Rao Electrical Works", category: "Electrician", area: "Danavaipeta", price: 350, rating: 4.8 },
  { id: 2, name: "Sree Sai Plumbing", category: "Plumber", area: "Morampudi", price: 400, rating: 4.7 },
  { id: 3, name: "PureHome Cleaners", category: "Cleaner", area: "Aryapuram", price: 500, rating: 4.9 },
  { id: 4, name: "Apex AC & Fridge Care", category: "Appliance", area: "Tilak Road", price: 450, rating: 4.8 },
  { id: 5, name: "Metro Washing Machine", category: "Appliance", area: "Kambala Cheruvu", price: 399, rating: 4.7 },
  { id: 6, name: "Godavari RO & Microwave", category: "Appliance", area: "Lala Cheruvu", price: 320, rating: 4.9 },
];

const INIT_PENDING = [
  { id: 101, name: "Sri Balaji Chimney Care", category: "Appliance", area: "Morampudi" },
  { id: 102, name: "FreshNest Cleaners", category: "Cleaner", area: "Danavaipeta" },
];

const INIT_BOOKINGS = [
  { id: 901, serviceName: "Apex AC & Fridge Care", category: "Appliance", price: 450, date: "2026-12-27", slot: "10:00 AM", address: "Danavaipeta", status: "Accepted" },
];

const CAT_THEME = {
  Electrician: { badge: "bg-amber-100 text-amber-800 border-amber-200", bar: "from-amber-400 to-orange-500", icon: "⚡" },
  Plumber: { badge: "bg-sky-100 text-sky-800 border-sky-200", bar: "from-sky-400 to-blue-500", icon: "🔧" },
  Cleaner: { badge: "bg-emerald-100 text-emerald-800 border-emerald-200", bar: "from-emerald-400 to-teal-500", icon: "✨" },
  Appliance: { badge: "bg-violet-100 text-violet-800 border-violet-200", bar: "from-violet-400 to-indigo-500", icon: "🛠️" },
};

const STATUS_BADGE = {
  Requested: "bg-amber-100 text-amber-800 border border-amber-200",
  Accepted: "bg-sky-100 text-sky-800 border border-sky-200",
  Completed: "bg-emerald-100 text-emerald-800 border border-emerald-200",
  Cancelled: "bg-rose-100 text-rose-800 border border-rose-200",
};

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [role, setRole] = useState("customer");
  const [page, setPage] = useState("home");
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [modalSvc, setModalSvc] = useState(null);
  const [slot, setSlot] = useState("");
  const [date, setDate] = useState("2026-12-27");
  const [address, setAddress] = useState("");
  const [promo, setPromo] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [loginRole, setLoginRole] = useState("customer");
  const [toast, setToast] = useState("");

  const [services, setServices] = useState(() => loadData("serveease_services_ok", INIT_SERVICES));
  const [pending, setPending] = useState(() => loadData("serveease_pending_ok", INIT_PENDING));
  const [bookings, setBookings] = useState(() => loadData("serveease_bookings_ok", INIT_BOOKINGS));

  useEffect(() => {
    localStorage.setItem("serveease_services_ok", JSON.stringify(services));
  }, [services]);

  useEffect(() => {
    localStorage.setItem("serveease_pending_ok", JSON.stringify(pending));
  }, [pending]);

  useEffect(() => {
    localStorage.setItem("serveease_bookings_ok", JSON.stringify(bookings));
  }, [bookings]);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  function confirmBooking() {
    if (!slot) return;
    const discount = promo.trim().toUpperCase() === "SERVE10" ? 50 : 0;
    const item = {
      id: Date.now(),
      serviceName: modalSvc.name,
      category: modalSvc.category,
      price: Math.max(0, modalSvc.price - discount),
      date,
      slot,
      address: address.trim() || "Rajahmundry",
      status: "Requested",
    };
    setBookings([item, ...bookings]);
    setModalSvc(null);
    setSlot("");
    setAddress("");
    setPromo("");
    setPage("bookings");
    notify(discount ? "Booked with ₹50 off (SERVE10)!" : `Booked ${item.serviceName}!`);
  }

  function updateStatus(id, status) {
    setBookings(bookings.map((b) => (b.id === id ? { ...b, status } : b)));
    notify(`Booking updated to ${status}`);
  }

  function approve(p) {
    setServices([...services, { ...p, price: 350, rating: 4.7 }]);
    setPending(pending.filter((x) => x.id !== p.id));
    notify(`${p.name} approved!`);
  }

  const list = services.filter((s) => {
    const q = search.toLowerCase();
    return (
      (cat === "All" || s.category === cat) &&
      (s.name.toLowerCase().includes(q) || s.area.toLowerCase().includes(q) || s.category.toLowerCase().includes(q))
    );
  });

  const earnings = bookings.filter((b) => b.status === "Completed").reduce((sum, b) => sum + b.price, 0);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-teal-50/40 text-slate-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-20 bg-slate-900 text-white px-5 py-3.5 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button
            onClick={() => {
              setRole("customer");
              setPage("home");
            }}
            className="flex items-center gap-2 text-xl font-extrabold"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-sky-500 text-slate-950 flex items-center justify-center text-sm font-black">
              S
            </span>
            <span className="bg-gradient-to-r from-teal-300 to-sky-400 bg-clip-text text-transparent">
              ServeEase
            </span>
            {role !== "customer" && (
              <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-teal-500/20 text-teal-200">
                {role}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2">
            {role === "customer" && (
              <>
                <button
                  onClick={() => setPage("home")}
                  className={`px-3 py-1.5 rounded-lg text-sm ${page === "home" ? "bg-slate-800 text-teal-300 font-semibold" : "hover:bg-slate-800"}`}
                >
                  Services
                </button>
                <button
                  onClick={() => setPage("bookings")}
                  className={`px-3 py-1.5 rounded-lg text-sm ${page === "bookings" ? "bg-slate-800 text-teal-300 font-semibold" : "hover:bg-slate-800"}`}
                >
                  Bookings ({bookings.length})
                </button>
              </>
            )}
            <button
              onClick={() => {
                setLoginRole("customer");
                setShowLogin(true);
              }}
              className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-teal-400 to-sky-500 text-slate-950 text-sm font-semibold"
            >
              {role === "customer" ? "Login" : "Switch Role"}
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="flex-1">
        {role === "customer" && page === "home" && (
          <>
            <header className="bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-900 text-white py-14 px-5">
              <div className="max-w-6xl mx-auto">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-teal-400/20 text-teal-200 mb-3">
                  Local Experts • Code SERVE10 for ₹50 off
                </span>
                <h1 className="text-3xl md:text-5xl font-extrabold max-w-xl leading-tight">
                  Book trusted home pros <span className="text-teal-300">in seconds.</span>
                </h1>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search AC, plumber, Danavaipeta..."
                  className="mt-6 w-full max-w-md px-4 py-3 rounded-xl bg-white text-slate-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
                />
              </div>
            </header>

            <main className="max-w-6xl mx-auto px-5 py-10">
              <div className="flex flex-wrap gap-2 mb-7">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCat(c)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                      cat === c ? "bg-slate-900 text-white shadow-sm" : "bg-white border border-slate-200 hover:border-teal-400"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {list.map((s) => {
                  const t = CAT_THEME[s.category] || CAT_THEME.Appliance;
                  return (
                    <div
                      key={s.id}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col justify-between"
                    >
                      <div className={`h-1.5 bg-gradient-to-r ${t.bar}`} />
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center">
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${t.badge}`}>
                              {t.icon} {s.category}
                            </span>
                            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                              ★ {s.rating}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold mt-3">{s.name}</h3>
                          <p className="text-xs text-slate-500 mt-1">{s.area} • Pay after service</p>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-100 flex justify-between items-center">
                          <span className="text-lg font-extrabold">₹{s.price}</span>
                          <button
                            onClick={() => setModalSvc(s)}
                            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-teal-600 transition"
                          >
                            Book Slot
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </main>
          </>
        )}

        {role === "customer" && page === "bookings" && (
          <main className="max-w-4xl mx-auto px-5 py-10 space-y-4">
            <h2 className="text-2xl font-extrabold mb-4">My Bookings</h2>
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex justify-between items-center shadow-sm"
              >
                <div>
                  <h3 className="font-bold text-lg">{b.serviceName}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {b.date} • {b.slot} • {b.address} • ₹{b.price}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${STATUS_BADGE[b.status]}`}>
                    {b.status}
                  </span>
                  {b.status === "Requested" && (
                    <button
                      onClick={() => updateStatus(b.id, "Cancelled")}
                      className="text-xs text-rose-600 font-semibold hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </main>
        )}

        {role === "provider" && (
          <main className="max-w-5xl mx-auto px-5 py-10">
            <h2 className="text-2xl font-extrabold mb-6">Provider Dashboard</h2>
            <div className="grid sm:grid-cols-3 gap-4 mb-8 text-white">
              <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl p-5 shadow">
                <p className="text-xs uppercase font-semibold">Pending</p>
                <p className="text-3xl font-extrabold">
                  {bookings.filter((b) => b.status === "Requested").length}
                </p>
              </div>
              <div className="bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl p-5 shadow">
                <p className="text-xs uppercase font-semibold">Completed</p>
                <p className="text-3xl font-extrabold">
                  {bookings.filter((b) => b.status === "Completed").length}
                </p>
              </div>
              <div className="bg-gradient-to-br from-violet-500 to-indigo-700 rounded-2xl p-5 shadow">
                <p className="text-xs uppercase font-semibold">Earnings</p>
                <p className="text-3xl font-extrabold">₹{earnings}</p>
              </div>
            </div>
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex justify-between items-center shadow-sm"
                >
                  <div>
                    <h3 className="font-bold">{b.serviceName}</h3>
                    <p className="text-xs text-slate-500">
                      {b.date} • {b.slot} • ₹{b.price}
                    </p>
                  </div>
                  <div className="flex gap-2 items-center">
                    {b.status === "Requested" && (
                      <button
                        onClick={() => updateStatus(b.id, "Accepted")}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold"
                      >
                        Accept
                      </button>
                    )}
                    {b.status === "Accepted" && (
                      <button
                        onClick={() => updateStatus(b.id, "Completed")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        Complete
                      </button>
                    )}
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_BADGE[b.status]}`}>
                      {b.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </main>
        )}

        {role === "admin" && (
          <main className="max-w-5xl mx-auto px-5 py-10">
            <h2 className="text-2xl font-extrabold mb-6">Admin Panel</h2>
            <div className="grid sm:grid-cols-3 gap-4 mb-8 text-white">
              <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl p-5 shadow">
                <p className="text-xs uppercase font-semibold">Providers</p>
                <p className="text-3xl font-extrabold">{services.length}</p>
              </div>
              <div className="bg-gradient-to-br from-fuchsia-500 to-pink-600 rounded-2xl p-5 shadow">
                <p className="text-xs uppercase font-semibold">Pending</p>
                <p className="text-3xl font-extrabold">{pending.length}</p>
              </div>
              <div className="bg-gradient-to-br from-sky-500 to-cyan-600 rounded-2xl p-5 shadow">
                <p className="text-xs uppercase font-semibold">Bookings</p>
                <p className="text-3xl font-extrabold">{bookings.length}</p>
              </div>
            </div>
            <div className="space-y-3">
              {pending.map((p) => (
                <div
                  key={p.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 flex justify-between items-center shadow-sm"
                >
                  <div>
                    <h4 className="font-bold">{p.name}</h4>
                    <p className="text-xs text-slate-500">
                      {p.category} • {p.area}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => approve(p)}
                      className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-semibold"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => {
                        setPending(pending.filter((x) => x.id !== p.id));
                        notify("Rejected");
                      }}
                      className="px-3 py-1.5 rounded-lg border text-rose-600 text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
              {pending.length === 0 && (
                <p className="text-sm text-slate-500">All caught up! No pending providers.</p>
              )}
            </div>
          </main>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs px-5 py-5 mt-10">
        <div className="max-w-6xl mx-auto flex justify-between">
          <span>© 2026 ServeEase</span>
          <div className="flex gap-4">
            <button
              onClick={() => {
                setLoginRole("provider");
                setShowLogin(true);
              }}
              className="hover:text-teal-300"
            >
              Provider Portal
            </button>
            <button
              onClick={() => {
                setLoginRole("admin");
                setShowLogin(true);
              }}
              className="hover:text-teal-300"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      {modalSvc && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold">{modalSvc.name}</h3>
            <p className="text-xs text-slate-500 mb-3">₹{modalSvc.price} • Pay after service</p>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Address / Area"
              className="w-full px-3 py-2 border rounded-xl mb-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2 mb-3">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2 border rounded-xl text-sm"
              />
              <input
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder="Promo (SERVE10)"
                className="px-3 py-2 border rounded-xl text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {SLOTS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSlot(s)}
                  className={`py-2 rounded-xl text-xs font-semibold border ${
                    slot === s ? "bg-teal-600 text-white border-teal-600" : "bg-slate-50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setModalSvc(null)} className="px-4 py-2 rounded-xl border text-xs">
                Cancel
              </button>
              <button
                onClick={confirmBooking}
                disabled={!slot}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold disabled:opacity-40"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xs w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold capitalize mb-3">{loginRole} Login</h3>
            <input type="email" placeholder="Email" className="w-full px-3 py-2 border rounded-xl mb-2 text-sm" />
            <input type="password" placeholder="Password" className="w-full px-3 py-2 border rounded-xl mb-4 text-sm" />
            <button
              onClick={() => {
                setRole(loginRole);
                setPage("home");
                setShowLogin(false);
                notify(`Signed in as ${loginRole}`);
              }}
              className="w-full py-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 text-white text-sm font-semibold"
            >
              Sign In
            </button>
            <button onClick={() => setShowLogin(false)} className="w-full mt-2 text-xs text-slate-500">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg">
          ✓ {toast}
        </div>
      )}
    </div>
  );
}