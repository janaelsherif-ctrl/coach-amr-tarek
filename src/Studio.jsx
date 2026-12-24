import { useMemo, useState } from "react";
import en from "./locales/en.json";

const EMPTY = {
  id: "new",
  tracks: ["adults"],
  image: "assets/images/hero_image.jpg",
  icon: "fire",
  brandColor: "#FF3B30",
  mapUrl: "",
  phone: "",
  instagram: "",
  isPrivate: false,
  isBlackFriday: false,
  title: "",
  subtitle: "",
  location: "",
  badge: "",
  schedules: [],
  prices: [],
  features: [],
  bfSessions: "",
  bfPrices: [],
  bfBonus: "",
};

function lines(value) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

export default function Studio() {
  const [programs, setPrograms] = useState(() => structuredClone(en.programs || []));
  const [index, setIndex] = useState(0);
  const current = programs[index] || EMPTY;

  const json = useMemo(() => JSON.stringify(programs, null, 2), [programs]);

  function update(patch) {
    setPrograms((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function download() {
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "programs.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="studio">
      <div className="studio-bar">
        <h1>AT KNOCKOUTS</h1>
        <a href="#/home">EXIT</a>
      </div>
      <label htmlFor="program">PROGRAM</label>
      <select id="program" value={index} onChange={(event) => setIndex(Number(event.target.value))}>
        {programs.map((item, i) => (
          <option key={item.id} value={i}>{item.title || item.id}</option>
        ))}
      </select>
      <label className="toggle">
        <input
          type="checkbox"
          checked={Boolean(current.isBlackFriday)}
          onChange={(event) => update({ isBlackFriday: event.target.checked })}
        />
        Black Friday — shows the offer on this program card and its details.
      </label>
      <h2 style={{ color: "#ff3b30", marginTop: 8 }}>ENGLISH</h2>
      <div className="row-2">
        <Field label="TITLE" value={current.title} onChange={(title) => update({ title })} />
        <Field label="SUBTITLE" value={current.subtitle} onChange={(subtitle) => update({ subtitle })} />
        <Field label="LOCATION" value={current.location} onChange={(location) => update({ location })} />
        <Field label="BADGE" value={current.badge} onChange={(badge) => update({ badge })} />
        <Field label="PHONE" value={current.phone} onChange={(phone) => update({ phone })} />
        <Field label="BRAND COLOR" value={current.brandColor} onChange={(brandColor) => update({ brandColor })} />
      </div>
      <Field label="MAP URL" value={current.mapUrl} onChange={(mapUrl) => update({ mapUrl })} />
      <Field label="INSTAGRAM" value={current.instagram} onChange={(instagram) => update({ instagram })} />
      <Area label="SCHEDULE" value={(current.schedules || []).join("\n")} onChange={(value) => update({ schedules: lines(value) })} />
      <Area label="PRICES" value={(current.prices || []).join("\n")} onChange={(value) => update({ prices: lines(value) })} />
      <Area label="FEATURES" value={(current.features || []).join("\n")} onChange={(value) => update({ features: lines(value) })} />
      <Field label="BF SESSIONS" value={current.bfSessions || ""} onChange={(bfSessions) => update({ bfSessions })} />
      <Area label="BF PRICES" value={(current.bfPrices || []).join("\n")} onChange={(value) => update({ bfPrices: lines(value) })} />
      <Field label="BF BONUS" value={current.bfBonus || ""} onChange={(bfBonus) => update({ bfBonus })} />
      <div className="stack">
        <button className="btn block" onClick={download}>GENERATE JSON</button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label>
      {label}
      <input value={value || ""} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Area({ label, value, onChange }) {
  return (
    <label>
      {label}
      <textarea rows={4} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
