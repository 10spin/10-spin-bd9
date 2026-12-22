import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

const CATEGORIES = [
  { id: "hot", label: "গরম" },
  { id: "slot", label: "স্লট" },
  { id: "fishing", label: "ফিশিং" },
  { id: "live", label: "লাইভ" },
  { id: "sports", label: "স্পোর্টস" },
  { id: "esports", label: "ই-স্পোর্টস" },
  { id: "cockfight", label: "ককফাইট" },
  { id: "poker", label: "পোকার" },
];

const ENGINE_TYPES = [
  { id: "slot", label: "স্লট" },
  { id: "mines", label: "মাইনস" },
  { id: "aviator", label: "এভিয়েটর/ক্র্যাশ" },
  { id: "fishing", label: "ফিশিং" },
  { id: "wheel", label: "হুইল" },
  { id: "live", label: "লাইভ" },
  { id: "sports", label: "স্পোর্টস" },
  { id: "card", label: "কার্ড" },
];

function GamesAdmin({ onBack }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingGame, setEditingGame] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [filterCat, setFilterCat] = useState("all");

  // Form fields
  const [formName, setFormName] = useState("");
  const [formProvider, setFormProvider] = useState("");
  const [formCategory, setFormCategory] = useState("hot");
  const [formEngine, setFormEngine] = useState("slot");
  const [formImage, setFormImage] = useState("");
  const [formIcon, setFormIcon] = useState("🎮");
  const [formColor, setFormColor] = useState("linear-gradient(135deg,#7c3aed,#ec4899)");
  const [formTag, setFormTag] = useState("");
  const [formSort, setFormSort] = useState("0");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const fetchGames = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("games")
      .select("*")
      .order("category", { ascending: true })
      .order("sort_order", { ascending: true });
    if (!error && data) setGames(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchGames();
  }, []);

  const openNewForm = () => {
    setEditingGame(null);
    setFormName("");
    setFormProvider("");
    setFormCategory("hot");
    setFormEngine("slot");
    setFormImage("");
    setFormIcon("🎮");
    setFormColor("linear-gradient(135deg,#7c3aed,#ec4899)");
    setFormTag("");
    setFormSort("0");
    setShowForm(true);
    setMessage("");
  };

  const openEditForm = (g) => {
    setEditingGame(g);
    setFormName(g.name || "");
    setFormProvider(g.provider || "");
    setFormCategory(g.category || "hot");
    setFormEngine(g.engine_type || "slot");
    setFormImage(g.image_url || "");
    setFormIcon(g.icon || "🎮");
    setFormColor(g.color || "linear-gradient(135deg,#7c3aed,#ec4899)");
    setFormTag(g.tag || "");
    setFormSort(String(g.sort_order ?? 0));
    setShowForm(true);
    setMessage("");
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      setMessage("গেমের নাম দিন!");
      return;
    }

    setSaving(true);

    const payload = {
      name: formName.trim(),
      provider: formProvider.trim(),
      category: formCategory,
      engine_type: formEngine,
      image_url: formImage.trim(),
      icon: formIcon.trim() || "🎮",
      color: formColor.trim(),
      tag: formTag.trim(),
      sort_order: Number(formSort) || 0,
    };

    try {
      if (editingGame) {
        const { error } = await supabase
          .from("games")
          .update(payload)
          .eq("id", editingGame.id);
        if (error) throw error;
        setMessage("গেম আপডেট হয়েছে!");
      } else {
        const { error } = await supabase.from("games").insert(payload);
        if (error) throw error;
        setMessage("নতুন গেম যোগ হয়েছে!");
      }

      setShowForm(false);
      fetchGames();
    } catch (err) {
      setMessage("সংরক্ষণ ব্যর্থ: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (g) => {
    const ok = window.confirm(`আপনি কি "${g.name}" গেমটি মুছে ফেলতে চান?`);
    if (!ok) return;

    const { error } = await supabase.from("games").delete().eq("id", g.id);
    if (error) {
      alert("ডিলিট ব্যর্থ: " + error.message);
      return;
    }
    fetchGames();
  };

  const handleToggleActive = async (g) => {
    const { error } = await supabase
      .from("games")
      .update({ is_active: !g.is_active })
      .eq("id", g.id);
    if (error) {
      alert("আপডেট ব্যর্থ: " + error.message);
      return;
    }
    fetchGames();
  };

  const filteredGames =
    filterCat === "all"
      ? games
      : games.filter((g) => g.category === filterCat);

  return (
    <div className="ga-root">
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #0b0e14; color: #fff; font-family: "Segoe UI", Roboto, sans-serif; }
        .ga-root { min-height: 100vh; background: #0b0e14; padding-bottom: 40px; }

        .ga-topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: #111827; border-bottom: 2px solid #eab308; position: sticky; top: 0; z-index: 50; }
        .ga-back { background: none; border: none; color: #facc15; font-size: 26px; font-weight: 800; cursor: pointer; line-height: 1; }
        .ga-title { font-size: 17px; font-weight: 900; color: #facc15; }
        .ga-spacer { width: 26px; }

        .ga-add-btn { margin: 14px; width: calc(100% - 28px); padding: 13px; border-radius: 12px; border: none; background: linear-gradient(135deg, #10b981, #059669); color: #fff; font-size: 15px; font-weight: 900; cursor: pointer; box-shadow: 0 4px 16px rgba(16,185,129,0.4); }

        .ga-filter-row { display: flex; gap: 6px; padding: 0 14px 12px; overflow-x: auto; scrollbar-width: none; }
        .ga-filter-row::-webkit-scrollbar { display: none; }
        .ga-filter-btn { padding: 8px 14px; border-radius: 9px; border: 1px solid #334155; background: #111827; color: #94a3b8; font-size: 12px; font-weight: 800; cursor: pointer; white-space: nowrap; }
        .ga-filter-btn.active { background: linear-gradient(135deg, #eab308, #ca8a04); color: #000; border-color: #eab308; }

        .ga-msg { margin: 0 14px 10px; padding: 10px; background: #064e3b; border: 1px solid #10b981; border-radius: 10px; text-align: center; font-size: 13px; font-weight: 700; color: #a7f3d0; }

        .ga-list { padding: 0 14px; display: flex; flex-direction: column; gap: 10px; }
        .ga-card { background: #111827; border: 1px solid #1e293b; border-radius: 12px; padding: 10px; display: flex; gap: 10px; align-items: center; }
        .ga-card.inactive { opacity: 0.5; }

        .ga-thumb {
          width: 64px; height: 64px; border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 30px; overflow: hidden; flex-shrink: 0;
          border: 1px solid #334155;
        }
        .ga-thumb img { width: 100%; height: 100%; object-fit: cover; }

        .ga-info { flex: 1; min-width: 0; }
        .ga-name { font-size: 14px; font-weight: 900; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ga-meta { font-size: 11px; font-weight: 700; color: #94a3b8; margin-top: 3px; }
        .ga-badge-row { display: flex; gap: 4px; margin-top: 4px; flex-wrap: wrap; }
        .ga-badge { font-size: 9px; font-weight: 800; padding: 2px 7px; border-radius: 8px; background: #1e293b; color: #cbd5e1; }
        .ga-badge.active { background: #064e3b; color: #a7f3d0; }
        .ga-badge.inactive { background: #7f1d1d; color: #fecaca; }

        .ga-actions { display: flex; flex-direction: column; gap: 5px; flex-shrink: 0; }
        .ga-act-btn { border: none; padding: 6px 10px; border-radius: 7px; font-size: 11px; font-weight: 800; cursor: pointer; color: #fff; }
        .ga-act-edit { background: linear-gradient(135deg, #3b82f6, #1d4ed8); }
        .ga-act-toggle { background: linear-gradient(135deg, #f59e0b, #b45309); }
        .ga-act-del { background: linear-gradient(135deg, #ef4444, #b91c1c); }

        .ga-empty { text-align: center; padding: 40px 20px; color: #94a3b8; font-weight: 700; }

        /* Modal */
        .ga-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.88); display: flex; align-items: flex-start; justify-content: center; z-index: 9999; padding: 20px 16px; overflow-y: auto; }
        .ga-modal-box { width: 100%; max-width: 380px; background: #111827; border: 2px solid #facc15; border-radius: 18px; padding: 20px 16px; margin-top: 20px; }
        .ga-modal-title { text-align: center; color: #facc15; font-size: 18px; font-weight: 900; margin-bottom: 14px; }

        .ga-group { margin-bottom: 10px; }
        .ga-label { display: block; color: #cbd5e1; font-size: 12px; font-weight: 700; margin-bottom: 5px; }
        .ga-input { width: 100%; padding: 10px; background: #0b1220; border: 1px solid #334155; border-radius: 9px; color: #fff; font-size: 14px; font-weight: 600; outline: none; }
        .ga-input:focus { border-color: #eab308; }
        .ga-select { width: 100%; padding: 10px; background: #0b1220; border: 1px solid #334155; border-radius: 9px; color: #fff; font-size: 14px; font-weight: 700; outline: none; }

        .ga-modal-btn-row { display: flex; gap: 10px; margin-top: 14px; }
        .ga-modal-save { flex: 1; background: linear-gradient(135deg, #10b981, #059669); color: #fff; border: none; padding: 12px; border-radius: 10px; font-size: 14px; font-weight: 800; cursor: pointer; }
        .ga-modal-save:disabled { opacity: 0.6; }
        .ga-modal-cancel { flex: 1; background: #475569; color: #fff; border: none; padding: 12px; border-radius: 10px; font-size: 14px; font-weight: 700; cursor: pointer; }
      `}</style>

      <div className="ga-topbar">
        <button className="ga-back" onClick={onBack}>‹</button>
        <div className="ga-title">গেম ম্যানেজমেন্ট</div>
        <div className="ga-spacer"></div>
      </div>

      <button className="ga-add-btn" onClick={openNewForm}>
        ➕ নতুন গেম যোগ করুন
      </button>

      {message && <div className="ga-msg">{message}</div>}

      <div className="ga-filter-row">
        <button
          className={`ga-filter-btn ${filterCat === "all" ? "active" : ""}`}
          onClick={() => setFilterCat("all")}
        >
          সব ({games.length})
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={`ga-filter-btn ${filterCat === c.id ? "active" : ""}`}
            onClick={() => setFilterCat(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="ga-empty">লোড হচ্ছে...</div>
      ) : filteredGames.length === 0 ? (
        <div className="ga-empty">কোনো গেম নেই।</div>
      ) : (
        <div className="ga-list">
          {filteredGames.map((g) => (
            <div
              key={g.id}
              className={`ga-card ${g.is_active ? "" : "inactive"}`}
            >
              <div
                className="ga-thumb"
                style={{
                  background: g.color || "linear-gradient(135deg,#7c3aed,#ec4899)",
                }}
              >
                {g.image_url ? (
                  <img src={g.image_url} alt={g.name} />
                ) : (
                  g.icon || "🎮"
                )}
              </div>

              <div className="ga-info">
                <div className="ga-name">{g.name}</div>
                <div className="ga-meta">
                  {g.provider || "—"} · {g.category}
                </div>
                <div className="ga-badge-row">
                  <span className="ga-badge">{g.engine_type}</span>
                  {g.tag && <span className="ga-badge">{g.tag}</span>}
                  <span
                    className={`ga-badge ${
                      g.is_active ? "active" : "inactive"
                    }`}
                  >
                    {g.is_active ? "সক্রিয়" : "নিষ্ক্রিয়"}
                  </span>
                </div>
              </div>

              <div className="ga-actions">
                <button
                  className="ga-act-btn ga-act-edit"
                  onClick={() => openEditForm(g)}
                >
                  ✏️
                </button>
                <button
                  className="ga-act-btn ga-act-toggle"
                  onClick={() => handleToggleActive(g)}
                >
                  {g.is_active ? "🚫" : "✅"}
                </button>
                <button
                  className="ga-act-btn ga-act-del"
                  onClick={() => handleDelete(g)}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="ga-modal-overlay">
          <div className="ga-modal-box">
            <div className="ga-modal-title">
              {editingGame ? "গেম এডিট করুন" : "নতুন গেম যোগ করুন"}
            </div>

            <div className="ga-group">
              <label className="ga-label">গেমের নাম *</label>
              <input
                className="ga-input"
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="যেমন: সুপার এইস"
              />
            </div>

            <div className="ga-group">
              <label className="ga-label">প্রোভাইডার</label>
              <input
                className="ga-input"
                type="text"
                value={formProvider}
                onChange={(e) => setFormProvider(e.target.value)}
                placeholder="যেমন: Jili"
              />
            </div>

            <div className="ga-group">
              <label className="ga-label">ক্যাটাগরি</label>
              <select
                className="ga-select"
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="ga-group">
              <label className="ga-label">গেম ইঞ্জিন</label>
              <select
                className="ga-select"
                value={formEngine}
                onChange={(e) => setFormEngine(e.target.value)}
              >
                {ENGINE_TYPES.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="ga-group">
              <label className="ga-label">ইমেজ লিংক (PostImage)</label>
              <input
                className="ga-input"
                type="text"
                value={formImage}
                onChange={(e) => setFormImage(e.target.value)}
                placeholder="https://i.postimg.cc/..."
              />
            </div>

            <div className="ga-group">
              <label className="ga-label">ইমোজি (ইমেজ না থাকলে)</label>
              <input
                className="ga-input"
                type="text"
                value={formIcon}
                onChange={(e) => setFormIcon(e.target.value)}
                placeholder="🎮"
              />
            </div>

            <div className="ga-group">
              <label className="ga-label">ব্যাকগ্রাউন্ড কালার (CSS)</label>
              <input
                className="ga-input"
                type="text"
                value={formColor}
                onChange={(e) => setFormColor(e.target.value)}
                placeholder="linear-gradient(135deg,#7c3aed,#ec4899)"
              />
            </div>

            <div className="ga-group">
              <label className="ga-label">ট্যাগ (ঐচ্ছিক)</label>
              <input
                className="ga-input"
                type="text"
                value={formTag}
                onChange={(e) => setFormTag(e.target.value)}
                placeholder="যেমন: 2600X, HOT, NEW"
              />
            </div>

            <div className="ga-group">
              <label className="ga-label">ক্রম (Sort Order)</label>
              <input
                className="ga-input"
                type="number"
                value={formSort}
                onChange={(e) => setFormSort(e.target.value)}
              />
            </div>

            <div className="ga-modal-btn-row">
              <button
                className="ga-modal-save"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ"}
              </button>
              <button
                className="ga-modal-cancel"
                onClick={() => setShowForm(false)}
              >
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GamesAdmin;
