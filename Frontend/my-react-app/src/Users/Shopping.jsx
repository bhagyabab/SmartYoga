import { useState } from "react";

const G = { fontFamily: "'Cormorant Garamond', Georgia, serif" };
const B = { fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" };

const PRODUCTS = [
  { id: 1, name: "Premium Yoga Mat",           category: "Mats",        price: "₹799 – ₹2,499",  rating: 4.8, reviews: 3240, emoji: "🟦", desc: "Non-slip, 6mm thick, eco-friendly TPE material. Perfect grip for all yoga styles.", amazon: "https://www.amazon.in/s?k=yoga+mat", flipkart: "https://www.flipkart.com/search?q=yoga+mat" },
  { id: 2, name: "Anti-Slip Yoga Mat Extra Thick", category: "Mats",    price: "₹999 – ₹3,500",  rating: 4.7, reviews: 1870, emoji: "🟩", desc: "Extra 8mm cushioning, ideal for restorative and prenatal yoga.", amazon: "https://www.amazon.in/s?k=thick+yoga+mat", flipkart: "https://www.flipkart.com/search?q=thick+yoga+mat" },
  { id: 3, name: "Yoga Resistance Bands Set",  category: "Accessories", price: "₹349 – ₹999",    rating: 4.6, reviews: 5100, emoji: "🔴", desc: "Set of 5 bands with varying resistance. Great for stretching and strength training.", amazon: "https://www.amazon.in/s?k=yoga+resistance+bands", flipkart: "https://www.flipkart.com/search?q=yoga+resistance+bands" },
  { id: 4, name: "Yoga Blocks (Set of 2)",     category: "Accessories", price: "₹299 – ₹799",    rating: 4.5, reviews: 2350, emoji: "🟧", desc: "Lightweight foam blocks for support in poses. Ideal for beginners and all levels.", amazon: "https://www.amazon.in/s?k=yoga+blocks", flipkart: "https://www.flipkart.com/search?q=yoga+blocks" },
  { id: 5, name: "Yoga Strap / Belt",          category: "Accessories", price: "₹149 – ₹399",    rating: 4.4, reviews: 1640, emoji: "🟡", desc: "Durable cotton strap to extend reach and improve flexibility in poses.", amazon: "https://www.amazon.in/s?k=yoga+strap", flipkart: "https://www.flipkart.com/search?q=yoga+strap" },
  { id: 6, name: "Yoga Bolster Pillow",        category: "Equipment",   price: "₹1,299 – ₹3,999",rating: 4.9, reviews: 890,  emoji: "🟫", desc: "Firm rectangular bolster for restorative and yin yoga. Machine washable cover.", amazon: "https://www.amazon.in/s?k=yoga+bolster", flipkart: "https://www.flipkart.com/search?q=yoga+bolster" },
  { id: 7, name: "Yoga Wheel",                 category: "Equipment",   price: "₹699 – ₹1,999",  rating: 4.3, reviews: 1220, emoji: "⭕", desc: "Sturdy cork yoga wheel for backbends, hip opening, and balance training.", amazon: "https://www.amazon.in/s?k=yoga+wheel", flipkart: "https://www.flipkart.com/search?q=yoga+wheel" },
  { id: 8, name: "Yoga Leggings (Women)",      category: "Clothing",    price: "₹599 – ₹2,499",  rating: 4.7, reviews: 6800, emoji: "🩱", desc: "High-waist, 4-way stretch moisture-wicking fabric. Perfect for all yoga styles.", amazon: "https://www.amazon.in/s?k=yoga+leggings+women", flipkart: "https://www.flipkart.com/search?q=yoga+leggings+women" },
  { id: 9, name: "Men's Yoga Pants",           category: "Clothing",    price: "₹499 – ₹1,799",  rating: 4.5, reviews: 3100, emoji: "👖", desc: "Breathable, flexible pants with drawstring. Ideal for hot yoga and power sessions.", amazon: "https://www.amazon.in/s?k=men+yoga+pants", flipkart: "https://www.flipkart.com/search?q=men+yoga+pants" },
  { id: 10, name: "Yoga T-Shirt / Top",        category: "Clothing",    price: "₹399 – ₹1,299",  rating: 4.6, reviews: 4200, emoji: "👕", desc: "Lightweight, quick-dry fabric with anti-odor technology for studio sessions.", amazon: "https://www.amazon.in/s?k=yoga+top", flipkart: "https://www.flipkart.com/search?q=yoga+top" },
  { id: 11, name: "Yoga Bag / Mat Carrier",    category: "Accessories", price: "₹449 – ₹1,299",  rating: 4.4, reviews: 2760, emoji: "👜", desc: "Spacious canvas bag with mat sleeve, pockets for essentials. Stylish & durable.", amazon: "https://www.amazon.in/s?k=yoga+bag", flipkart: "https://www.flipkart.com/search?q=yoga+bag" },
  { id: 12, name: "Essential Oil Set (Yoga)",  category: "Accessories", price: "₹599 – ₹1,999",  rating: 4.8, reviews: 1450, emoji: "🧴", desc: "Lavender, eucalyptus & peppermint oils for pre/post-yoga relaxation.", amazon: "https://www.amazon.in/s?k=yoga+essential+oils", flipkart: "https://www.flipkart.com/search?q=yoga+essential+oils" },
  { id: 13, name: "Meditation Cushion (Zafu)", category: "Equipment",   price: "₹799 – ₹2,299",  rating: 4.7, reviews: 980,  emoji: "🍩", desc: "Buckwheat-filled round cushion for comfortable meditation and pranayama.", amazon: "https://www.amazon.in/s?k=meditation+cushion", flipkart: "https://www.flipkart.com/search?q=meditation+cushion" },
  { id: 14, name: "Yoga Towel",               category: "Accessories",  price: "₹299 – ₹899",    rating: 4.5, reviews: 3600, emoji: "🏳️", desc: "Microfiber hot yoga towel with non-slip silicone dots. Fits standard mats.", amazon: "https://www.amazon.in/s?k=yoga+towel", flipkart: "https://www.flipkart.com/search?q=yoga+towel" },
  { id: 15, name: "Stainless Steel Water Bottle", category: "Accessories", price: "₹399 – ₹1,299", rating: 4.9, reviews: 8200, emoji: "🫙", desc: "1L insulated bottle keeps water cold for 24hrs. Leak-proof, BPA-free.", amazon: "https://www.amazon.in/s?k=yoga+water+bottle", flipkart: "https://www.flipkart.com/search?q=yoga+water+bottle" },
];

const CATEGORIES = ["All", "Mats", "Accessories", "Clothing", "Equipment"];

function StarRating({ rating }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
      {[1,2,3,4,5].map(s => (
        <span key={s} style={{ fontSize: 12, color: s <= Math.floor(rating) ? "#f59e0b" : s === Math.ceil(rating) ? "#fcd34d" : "#e7e5e0" }}>★</span>
      ))}
      <span style={{ fontSize: 11, color: "#78716c", marginLeft: 4, ...{ fontFamily: "'Plus Jakarta Sans', sans-serif" } }}>{rating} ({(review) => review > 1000 ? `${(review / 1000).toFixed(1)}k` : review})</span>
    </div>
  );
}

function Shopping() {
  const [category, setCategory] = useState("All");
  const [search,   setSearch]   = useState("");
  const [toast,    setToast]    = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const filtered = PRODUCTS.filter(p => {
    const matchCat    = category === "All" || p.category === category;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.desc.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const openSite = (url, site) => {
    window.open(url, "_blank", "noopener,noreferrer");
    showToast(`Opening ${site}… 🛒`);
  };

  return (
    <div style={{ background: "linear-gradient(160deg,#fffbeb,#fefce8,#fff7ed)", minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeUp  { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes toastIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
        .prod-card:hover { transform:translateY(-6px) !important; box-shadow:0 18px 44px rgba(217,119,6,0.18) !important; }
        .amz-btn:hover   { background:linear-gradient(135deg,#ff9900,#e47911) !important; transform:scale(1.03) !important; }
        .flp-btn:hover   { background:linear-gradient(135deg,#2874f0,#1a5dc8) !important; transform:scale(1.03) !important; }
        .flt-btn:hover   { background:#fffbeb !important; }
      `}</style>

      {toast && <div style={{ position: "fixed", top: 80, right: 28, zIndex: 999, padding: "13px 20px", borderRadius: 14, background: "#ecfdf5", border: "2px solid #6ee7b7", color: "#059669", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 28px rgba(0,0,0,0.13)", animation: "toastIn 0.3s ease both", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>{toast}</div>}

      <div style={{ padding: "36px 48px", maxWidth: 1340, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 32, animation: "fadeUp 0.6s ease both" }}>
          <div style={{ fontSize: 10, letterSpacing: 3, color: "#d97706", fontWeight: 700, marginBottom: 6, ...B }}>YOGA ESSENTIALS</div>
          <h1 style={{ fontSize: 36, fontWeight: 700, color: "#1c1917", ...G }}>Yoga Shop 🛍️</h1>
          <p style={{ fontSize: 14, color: "#78716c", marginTop: 6, maxWidth: 560, lineHeight: 1.7, ...B }}>Everything you need for your yoga practice. Click <strong>Buy on Amazon</strong> or <strong>Buy on Flipkart</strong> to shop — you'll be redirected to the product search page.</p>
        </div>

        {/* Stats bar */}
        <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
          {CATEGORIES.slice(1).map(cat => {
            const count = PRODUCTS.filter(p => p.category === cat).length;
            return (
              <div key={cat} style={{ padding: "12px 18px", borderRadius: 14, background: "#fff", border: "2px solid #fde68a", display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 18 }}>{cat === "Mats" ? "🟦" : cat === "Accessories" ? "🧴" : cat === "Clothing" ? "👕" : "⚙️"}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#d97706", ...G }}>{count}</div>
                  <div style={{ fontSize: 10, color: "#a8a29e", fontWeight: 600, ...B }}>{cat}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters + Search */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 14 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c)} className="flt-btn" style={{ padding: "9px 20px", borderRadius: 20, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", border: `2px solid ${category === c ? "#d97706" : "#e7e5e0"}`, background: category === c ? "#d97706" : "#fff", color: category === c ? "#fff" : "#78716c", ...B }}>{c}</button>
            ))}
          </div>
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", fontSize: 14 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
              style={{ padding: "10px 16px 10px 40px", borderRadius: 12, border: "2px solid #fde68a", fontSize: 13, width: 240, color: "#1c1917", outline: "none", ...B }}
              onFocus={e => e.target.style.borderColor = "#d97706"}
              onBlur={e  => e.target.style.borderColor = "#fde68a"} />
          </div>
        </div>

        <div style={{ fontSize: 12, color: "#a8a29e", fontWeight: 600, marginBottom: 18, ...B }}>{filtered.length} products found</div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div style={{ padding: 48, borderRadius: 22, background: "#fffbeb", border: "2px solid #fde68a", textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🛍️</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#d97706", ...B }}>No products found</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(290px,1fr))", gap: 22 }}>
            {filtered.map((p, i) => (
              <div key={p.id} className="prod-card" style={{ borderRadius: 22, background: "#fff", border: "2px solid #fde68a", overflow: "hidden", transition: "all 0.28s", boxShadow: "0 4px 18px rgba(217,119,6,0.08)", animation: `fadeUp 0.5s ease ${i * 35}ms both` }}>

                {/* Product Visual */}
                <div style={{ height: 130, background: "linear-gradient(135deg,#fffbeb,#fef3c7)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", borderBottom: "1.5px solid #fde68a" }}>
                  <div style={{ fontSize: 64 }}>{p.emoji}</div>
                  <div style={{ position: "absolute", top: 12, right: 12, padding: "4px 10px", borderRadius: 20, background: "#fff", border: "1.5px solid #fde68a", fontSize: 10, fontWeight: 800, color: "#d97706", ...B }}>{p.category}</div>
                </div>

                {/* Product Info */}
                <div style={{ padding: "18px 20px 20px" }}>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1c1917", marginBottom: 8, lineHeight: 1.3, ...G }}>{p.name}</h3>

                  {/* Rating */}
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                    {[1,2,3,4,5].map(s => <span key={s} style={{ fontSize: 13, color: s <= Math.floor(p.rating) ? "#f59e0b" : "#e7e5e0" }}>★</span>)}
                    <span style={{ fontSize: 11, color: "#78716c", ...B }}>{p.rating} ({p.reviews > 1000 ? `${(p.reviews / 1000).toFixed(1)}k` : p.reviews} reviews)</span>
                  </div>

                  <p style={{ fontSize: 12, color: "#78716c", lineHeight: 1.6, marginBottom: 14, ...B }}>{p.desc}</p>

                  <div style={{ fontSize: 18, fontWeight: 700, color: "#d97706", marginBottom: 16, ...G }}>{p.price}</div>

                  {/* Buy Buttons */}
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      className="amz-btn"
                      onClick={() => openSite(p.amazon, "Amazon")}
                      style={{ flex: 1, padding: "10px 12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#ff9900,#f08c00)", color: "#fff", fontSize: 12, fontWeight: 800, cursor: "pointer", transition: "all 0.22s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, ...B }}
                    >
                      <span style={{ fontSize: 14 }}>📦</span> Amazon
                    </button>
                    <button
                      className="flp-btn"
                      onClick={() => openSite(p.flipkart, "Flipkart")}
                      style={{ flex: 1, padding: "10px 12px", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#2874f0,#1557cc)", color: "#fff", fontSize: 12, fontWeight: 800, cursor: "pointer", transition: "all 0.22s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, ...B }}
                    >
                      <span style={{ fontSize: 14 }}>🛒</span> Flipkart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <div style={{ marginTop: 40, padding: "16px 22px", borderRadius: 16, background: "#f5f5f4", border: "1.5px solid #e7e5e0", fontSize: 12, color: "#a8a29e", lineHeight: 1.6, ...B }}>
          ℹ️ <strong>Note:</strong> Clicking "Buy on Amazon" or "Buy on Flipkart" will redirect you to the respective shopping websites. SmartYoga does not sell products directly — prices shown are estimated ranges. Actual prices may vary.
        </div>
      </div>
    </div>
  );
}

export default Shopping;