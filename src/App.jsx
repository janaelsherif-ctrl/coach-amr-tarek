import { useEffect, useMemo, useState } from "react";
import en from "./locales/en.json";
import ar from "./locales/ar.json";
import Studio from "./Studio.jsx";

const DICTS = { en, ar };
const PROFILE_KEY = "coach-amr-profile";
const PROMO_KEY = "coach-amr-promo-dismissed";
const SOCIAL = {
  instagram: "https://www.instagram.com/coachamrtarek",
  facebook: "https://www.facebook.com/amroo.soleman",
  tiktok: "https://www.tiktok.com/@coachamrtarek",
};

const GALLERY = [
  "image1.jpg",
  "image3.jpg",
  "image4.jpg",
  "image5.jpg",
  "image7.jpg",
  "image8.jpg",
  "group_session.jpeg",
  "one_on_one.jpeg",
  "private_session.jpeg",
  "private_session_2.jpeg",
];

function pub(path) {
  return `${import.meta.env.BASE_URL}${String(path).replace(/^\//, "")}`;
}

function asset(path) {
  if (!path) return "";
  return pub(`images/${path.split("/").pop()}`);
}

function lookup(dict, path) {
  return path.split(".").reduce((node, key) => (node == null ? node : node[key]), dict);
}

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
  } catch {
    return null;
  }
}

function matchesTrack(program, track) {
  const tracks = program.tracks || [];
  if (track === "kids") return tracks.includes("kids");
  if (track === "private") return false;
  return tracks.includes("adults") && !program.isPrivate;
}

function Icon({ name }) {
  const props = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  if (name === "menu") {
    return (
      <svg {...props}>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    );
  }
  if (name === "send") {
    return (
      <svg {...props}>
        <path d="M22 2 11 13" />
        <path d="M22 2 15 22l-4-9-9-4 20-7z" />
      </svg>
    );
  }
  if (name === "instagram") {
    return (
      <svg {...props}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
      </svg>
    );
  }
  if (name === "facebook") {
    return (
      <svg {...props}>
        <path d="M14 8h2V5h-2c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.2l.8-3H13V9c0-.6.4-1 1-1z" />
      </svg>
    );
  }
  if (name === "tiktok") {
    return (
      <svg {...props}>
        <path d="M14 4v10.2a3.2 3.2 0 1 1-2.2-3.05" />
        <path d="M14 7.2c1.2 1.5 2.6 2.3 4.5 2.5" />
      </svg>
    );
  }
  if (name === "globe") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.8 2.5 14.2 0 18M12 3c-2.5 2.8-2.5 14.2 0 18" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  if (route.startsWith("#/studio")) return <Studio />;
  return <Site />;
}

function Site() {
  const saved = useMemo(() => loadProfile(), []);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState(saved?.lang || "en");
  const [track, setTrack] = useState(saved?.track || "adults");
  const [venue, setVenue] = useState(saved?.venue || "gym");
  const [step, setStep] = useState(1);
  const [menu, setMenu] = useState(false);
  const [program, setProgram] = useState(null);
  const [booking, setBooking] = useState(false);
  const [promo, setPromo] = useState(false);

  const dict = DICTS[lang] || en;
  const t = (path) => {
    const value = lookup(dict, path);
    return value == null ? path : value;
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = "AT Knockouts | Professional Kickboxing & Fitness";
  }, [lang]);

  useEffect(() => {
    let settled = false;
    const boot = document.getElementById("boot");
    const finish = () => {
      if (settled) return;
      settled = true;
      const header = 118;
      const height = Math.max(560, window.innerHeight - header);
      document.documentElement.style.setProperty("--hero", `${height}px`);
      if (boot) {
        boot.style.opacity = "0";
        window.setTimeout(() => boot.remove(), 280);
      }
      setLoading(false);
    };
    const cap = window.setTimeout(finish, 2500);
    const hero = new Image();
    hero.src = pub("images/hero_image.jpg");
    const families = [
      document.fonts.load('400 1em "Bebas Neue"'),
      document.fonts.load('500 16px Oswald'),
      document.fonts.load('400 16px Manrope'),
    ];
    if (document.documentElement.lang === "ar") {
      families.push(document.fonts.load('800 16px "Noto Sans Arabic"'));
    }
    const fonts = document.fonts ? Promise.all(families).catch(() => {}) : Promise.resolve();
    const picture = hero.decode ? hero.decode().catch(() => {}) : Promise.resolve();
    Promise.all([fonts, picture]).then(() => {
      window.clearTimeout(cap);
      finish();
    });
    return () => window.clearTimeout(cap);
  }, []);

  useEffect(() => {
    if (loading || step !== 0 || track !== "private") return;
    if (sessionStorage.getItem(PROMO_KEY)) return;
    const timer = window.setTimeout(() => setPromo(true), 400);
    return () => window.clearTimeout(timer);
  }, [loading, step, track]);

  useEffect(() => {
    document.body.style.overflow = loading || menu || program || booking || promo || step > 0 ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [loading, menu, program, booking, promo, step]);

  const programs = dict.programs || [];
  const featured = programs.filter((item) => matchesTrack(item, track));
  const showPrivate = track === "private";

  function finish(next) {
    const profile = {
      lang: next.lang ?? lang,
      track: next.track ?? track,
      venue: next.venue ?? venue,
    };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    setLang(profile.lang);
    setTrack(profile.track);
    setVenue(profile.venue);
    setStep(0);
    if (profile.track === "private") {
      sessionStorage.removeItem(PROMO_KEY);
      setPromo(true);
    } else {
      setPromo(false);
      window.setTimeout(() => {
        document.getElementById("arenas")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  }

  function chooseLanguage(nextLang) {
    setLang(nextLang);
    setStep(2);
  }

  function chooseTrack(nextTrack) {
    setTrack(nextTrack);
    finish({ track: nextTrack, venue: nextTrack === "private" ? "gym" : venue });
  }

  function dismissPromo() {
    sessionStorage.setItem(PROMO_KEY, "1");
    setPromo(false);
  }

  function go(id) {
    setMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const gear = [
    ["glove.png", "eq_glove_title", "eq_glove_desc", "eq_glove_size"],
    ["mouthguard.png", "eq_mouth_title", "eq_mouth_desc", "eq_mouth_size"],
    ["bandage.png", "eq_wrap_title", "eq_wrap_desc", "eq_wrap_size"],
    ["shinguard.png", "eq_shin_title", "eq_shin_desc", "eq_shin_size"],
  ];

  return (
    <>
      {!loading && step > 0 && (
        <Onboarding
          step={step}
          t={t}
          onBack={() => setStep((current) => Math.max(1, current - 1))}
          onLanguage={chooseLanguage}
          onTrack={chooseTrack}
        />
      )}

      <div className="topbar">
        {track === "adults" ? (
          <div className="marquee marquee-red" aria-hidden="true">
            <div className="marquee-track">
              <span>{t("bf_marquee")}</span>
              <span>{t("bf_marquee")}</span>
            </div>
          </div>
        ) : null}
        {showPrivate ? (
          <button className="marquee marquee-gold" onClick={() => setPromo(true)}>
            <div className="marquee-track">
              <span>{t("year_end_promo.marquee")}</span>
              <span>{t("year_end_promo.marquee")}</span>
            </div>
          </button>
        ) : null}
        <header className="nav">
          <button className="logo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="AT Knockouts">
            <img src={pub("logo-mark.png")} alt="" />
          </button>
          <div className="nav-actions">
            <button className="icon-btn solid" aria-label={t("booking.cta")} onClick={() => setBooking(true)}>
              <Icon name="send" />
            </button>
            <button className="icon-btn ghost" aria-label="Menu" onClick={() => setMenu(true)}>
              <Icon name="menu" />
            </button>
          </div>
        </header>
      </div>

      <main>
        <section className="hero" id="hero">
          <img className="hero-media" src={pub("images/hero_image.jpg")} alt="" />
          <div className="hero-shade" />
          <div className="hero-copy">
            <p className="kicker">{t("hero_top")}</p>
            <h1 style={{ whiteSpace: "pre-line" }}>{t("hero_title")}</h1>
            <p className="lede">{t("hero_desc")}</p>
            <button className="btn outline" onClick={() => go("arenas")}>
              <Icon name="chevron" /> {t("cta_btn")}
            </button>
          </div>
        </section>

        {featured.length > 0 && (
          <section className="section" id="arenas">
            <div className="section-head">
              <p className="kicker">{t("choose_arena")}</p>
              <p className="watermark">{t("prog_your_path")}</p>
            </div>
            <div className="scroller">
              {featured.map((item) => (
                <ArenaCard key={item.id} program={item} t={t} onOpen={() => setProgram(item)} />
              ))}
            </div>
          </section>
        )}

        {track === "adults" && (
        <section className="section" id="services">
          <div className="section-head" style={{ textAlign: "center" }}>
            <p className="kicker">{t("srv_header")}</p>
            <h2 style={{ fontSize: "clamp(52px, 10vw, 84px)" }}>{t("srv_title")}</h2>
          </div>
          <div className="services">
            <article className="service-card" style={{ backgroundImage: `url(${pub("images/private_session_2.jpeg")})` }}>
              <p className="sub">{t("srv_private_sub")}</p>
              <h3>{t("srv_private_title")}</h3>
              <p className="desc">{t("srv_private_desc")}</p>
              <ul className="plain-list">
                <li>{t("srv_private_pt1")}</li>
                <li>{t("srv_private_pt2")}</li>
                <li>{t("srv_private_pt3")}</li>
              </ul>
            </article>
            <div className="vs">{t("srv_vs")}</div>
            <article className="service-card" style={{ backgroundImage: `url(${pub("images/group_session.jpeg")})` }}>
              <p className="sub">{t("srv_group_sub")}</p>
              <h3>{t("srv_group_title")}</h3>
              <p className="desc">{t("srv_group_desc")}</p>
              <ul className="plain-list">
                <li>{t("srv_group_pt1")}</li>
                <li>{t("srv_group_pt2")}</li>
                <li>{t("srv_group_pt3")}</li>
              </ul>
            </article>
          </div>
        </section>
        )}

        <section className="section" id="gear">
          <div className="section-head">
            <p className="kicker">{t("eq_top")}</p>
            <h2 style={{ fontSize: "clamp(56px, 12vw, 96px)" }}>{t("eq_title")}</h2>
          </div>
          <div className="gear-grid">
            {gear.map(([image, title, desc, size]) => (
              <article className="gear-card" key={title}>
                <img src={pub(`images/${image}`)} alt="" />
                <h3>{t(title)}</h3>
                <p>{t(desc)}</p>
                <p className="size">{t(size)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="about">
          <div className="about-layout about">
            <img className="about-photo" src={pub("images/about_image.jpg")} alt="Coach Amr Tarek" />
            <div>
              <p className="kicker">{t("about_top")}</p>
              <h2 style={{ whiteSpace: "pre-line" }}>{t("about_name")}</h2>
              <p className="lede" style={{ textTransform: "none", letterSpacing: 0, fontFamily: "var(--body)" }}>
                {t("about_desc")}
              </p>
              <div className="about-stats">
                <div className="stat"><strong>{t("stat_exp_num")}</strong><span>{t("stat_exp_label")}</span></div>
                <div className="stat"><strong>{t("stat_belt_num")}</strong><span>{t("stat_belt_label")}</span></div>
                <div className="stat"><strong>{t("stat_cert_num")}</strong><span>{t("stat_cert_label")}</span></div>
              </div>
            </div>
          </div>
          <div className="feature-grid" style={{ marginTop: 18 }}>
            {[
              ["feat_free", "feat_free_desc"],
              ["feat_home", "feat_home_desc"],
              ["feat_group", "feat_group_desc"],
              ["feat_kids", "feat_kids_desc"],
            ].map(([title, desc]) => (
              <article className="feature" key={title}>
                <h3>{t(title)}</h3>
                <p>{t(desc)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="gallery">
          <p className="fightcraft">{t("gallery_watermark")}</p>
          <p className="kicker">{t("gallery_top")}</p>
          <h2 style={{ fontSize: "clamp(48px, 10vw, 84px)", marginBottom: 18 }}>{t("gallery_title")}</h2>
          <div className="gallery">
            {GALLERY.map((file) => (
              <img key={file} src={pub(`images/${file}`)} alt="" />
            ))}
          </div>
        </section>

        <section className="section" id="ladies">
          <article className="banner">
            <img src={pub("images/ladies_teaser.jpg")} alt="" />
            <div className="shade" />
            <div className="copy">
              <span className="ribbon">{t("ladies_teaser.ribbon")}</span>
              <p className="kicker">{t("ladies_teaser.badge")}</p>
              <h2>{t("ladies_teaser.headline")}</h2>
              <ul className="plain-list">
                <li>{t("ladies_teaser.pillar_1")}</li>
                <li>{t("ladies_teaser.pillar_2")}</li>
                <li>{t("ladies_teaser.pillar_3")}</li>
              </ul>
              <p>{t("ladies_teaser.engagement")}</p>
              <a className="btn" href={SOCIAL.instagram} target="_blank" rel="noreferrer">
                {t("ladies_teaser.cta")}
              </a>
            </div>
          </article>
        </section>

        <section className="section" id="recovery">
          <article className="banner">
            <img src={pub("images/recovery_teaser.jpg")} alt="" />
            <div className="shade" />
            <div className="copy">
              <span className="ribbon">{t("physio.badge")}</span>
              <p className="kicker">{t("physio.discipline")}</p>
              <h2>{t("physio.name")}</h2>
              <p>{t("physio.discount")}</p>
              <p className="kicker">{t("physio.coming_soon")}</p>
            </div>
          </article>
        </section>
      </main>

      <footer className="footer" id="contact">
        <div className="wordmark-plate">
          <img src={pub("logo-wordmark.png")} alt="AT Knockouts" />
        </div>
        <div className="socials">
          <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>
          <a href={SOCIAL.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Icon name="facebook" /></a>
          <a href={SOCIAL.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><Icon name="tiktok" /></a>
        </div>
        <p className="slogan">{t("footer_slogan")}</p>
        <button className="btn" onClick={() => setBooking(true)}>{t("book_btn")}</button>
        <p>{t("rights")}</p>
      </footer>

      <a className="fab" href={SOCIAL.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
        <Icon name="instagram" />
      </a>

      {menu && (
        <div className="overlay">
          <button className="close-x" onClick={() => setMenu(false)} aria-label={t("close")}>×</button>
          <div className="menu-list">
            {featured.length > 0 ? (
              <button onClick={() => go("arenas")}>{t("nav_programs")}</button>
            ) : null}
            {track === "adults" ? (
              <button onClick={() => go("services")}>{t("nav_services")}</button>
            ) : null}
            <button onClick={() => go("gear")}>{t("nav_equipment")}</button>
            <button onClick={() => go("about")}>{t("nav_about")}</button>
          </div>
          <div className="menu-rule" />
          <button
            className="lang-toggle"
            onClick={() => {
              const next = lang === "en" ? "ar" : "en";
              setLang(next);
              const profile = loadProfile() || { track, venue };
              localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...profile, lang: next }));
            }}
          >
            <Icon name="globe" /> {t("lang_btn")}
          </button>
          <button
            className="lang-toggle"
            onClick={() => {
              setMenu(false);
              setStep(1);
            }}
          >
            {t("onboarding.choose_category")}
          </button>
        </div>
      )}

      {promo && <Promo t={t} onClose={dismissPromo} />}
      {booking && <Booking t={t} onClose={() => setBooking(false)} />}
      {program && <ProgramDetail program={program} t={t} onClose={() => setProgram(null)} onBook={() => { setProgram(null); setBooking(true); }} />}
    </>
  );
}

function Onboarding({ step, t, onBack, onLanguage, onTrack }) {
  const total = 2;
  const title = step === 1 ? t("onboarding.choose_language") : t("onboarding.choose_category");
  return (
    <div className="onboarding">
      <img src={pub("images/hero_image.jpg")} alt="" />
      <div className="shade" />
      <div className="onboarding-ui">
        <div className="ob-top">
          {step > 1 ? (
            <button className="icon-btn" onClick={onBack} aria-label="Back">←</button>
          ) : <span />}
          <span>{t("onboarding.step_indicator").replace("{current}", String(step)).replace("{total}", String(total))}</span>
        </div>
        <div className="ob-choices">
          <h2>{title}</h2>
          {step === 1 && (
            <>
              <button className="choice" onClick={() => onLanguage("en")}>{t("onboarding.english")}</button>
              <button className="choice" onClick={() => onLanguage("ar")}>{t("onboarding.arabic")}</button>
            </>
          )}
          {step === 2 && (
            <>
              <button className="choice" onClick={() => onTrack("adults")}>{t("onboarding.adults")}</button>
              <button className="choice" onClick={() => onTrack("kids")}>{t("onboarding.kids")}</button>
              <button className="choice" onClick={() => onTrack("private")}>{t("onboarding.private")}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ArenaCard({ program, t, onOpen }) {
  const prices = program.isBlackFriday && program.bfPrices?.length ? program.bfPrices : program.prices;
  return (
    <button
      className={`arena-card${program.isBlackFriday ? " is-bf" : ""}`}
      style={{ "--brand": program.brandColor || "#ff3b30" }}
      onClick={onOpen}
    >
      <img src={asset(program.image)} alt="" />
      <div className="arena-shade" />
      <div className="arena-body">
        {program.badge ? <span className="arena-badge">{program.badge}</span> : null}
        {program.isBlackFriday ? <span className="bf-kicker">{t("bf_badge")}</span> : null}
        {program.bfSessions ? <span className="bf-kicker">{program.bfSessions}</span> : null}
        <ul className="arena-prices">
          {prices.map((price) => <li key={price}>{price}</li>)}
        </ul>
        <ul className="arena-sch">
          {(program.schedules || []).slice(0, 3).map((line) => <li key={line}>{line}</li>)}
        </ul>
        <h3>{program.title}</h3>
        <p>{program.subtitle}</p>
        <span className="more">{t("card_more_details")} →</span>
      </div>
    </button>
  );
}

function Promo({ t, onClose }) {
  return (
    <div className="modal-back" role="dialog" aria-modal="true" aria-label={t("year_end_promo.headline")}>
      <div className="modal">
        <button className="x" onClick={onClose} aria-label={t("close")}>×</button>
        <div className="eyebrow"><span>🔥 {t("year_end_promo.eyebrow")}</span></div>
        <h2>{t("year_end_promo.headline")}</h2>
        <div className="price-box">
          <p className="was">{t("year_end_promo.before_price")}</p>
          <div className="huge">{t("year_end_promo.price_amount")}</div>
          <p className="unit">{t("year_end_promo.price_unit")}</p>
        </div>
        <div className="gold-note">👑 {t("year_end_promo.validity_hook")}</div>
        <div className="chips">
          <span>⏱ {t("year_end_promo.duration")}</span>
          <span>👤 {t("year_end_promo.capacity")}</span>
        </div>
        <a className="btn block" href={SOCIAL.instagram} target="_blank" rel="noreferrer" onClick={onClose}>
          <Icon name="instagram" /> {t("year_end_promo.cta_primary")}
        </a>
        <button className="btn text block" onClick={onClose}>{t("year_end_promo.cta_dismiss")}</button>
      </div>
    </div>
  );
}

function Booking({ t, onClose }) {
  return (
    <div className="modal-back" role="dialog" aria-modal="true">
      <div className="modal">
        <button className="x" onClick={onClose} aria-label={t("close")}>×</button>
        <p className="kicker" style={{ textAlign: "center" }}>{t("booking.kicker")}</p>
        <h2>{t("booking.headline")}</h2>
        <p style={{ textAlign: "center", color: "rgba(255,255,255,.75)" }}>{t("booking.subtitle")}</p>
        <div className="stack">
          <a className="btn block" href={SOCIAL.instagram} target="_blank" rel="noreferrer">
            <Icon name="instagram" /> {t("booking.cta")}
          </a>
          <a className="btn outline block" href={SOCIAL.facebook} target="_blank" rel="noreferrer">Facebook</a>
          <a className="btn outline block" href={SOCIAL.tiktok} target="_blank" rel="noreferrer">TikTok</a>
        </div>
      </div>
    </div>
  );
}

function ProgramDetail({ program, t, onClose, onBook }) {
  const prices = program.isBlackFriday && program.bfPrices?.length ? program.bfPrices : program.prices;
  return (
    <div className="modal-back" role="dialog" aria-modal="true">
      <div className="modal">
        <button className="x" onClick={onClose} aria-label={t("close")}>×</button>
        <img className="detail-hero" src={asset(program.image)} alt="" />
        {program.badge ? <span className="arena-badge">{program.badge}</span> : null}
        <h2>{program.title}</h2>
        <p className="kicker">{program.subtitle}</p>
        <p className="meta">{program.location}</p>
        <h3 style={{ marginTop: 18 }}>{t("label_schedule")}</h3>
        <ul className="plain-list">
          {(program.schedules || []).map((line) => <li key={line}>{line}</li>)}
        </ul>
        <h3 style={{ marginTop: 18 }}>{t("label_highlights")}</h3>
        <ul className="plain-list">
          {prices.map((line) => <li key={line}>{line}</li>)}
          {(program.features || []).map((line) => <li key={line}>{line}</li>)}
          {program.bfBonus ? <li>{program.bfBonus}</li> : null}
        </ul>
        <div className="stack">
          <button className="btn block" onClick={onBook}>{t("btn_book_now")}</button>
          {program.phone ? <a className="btn outline block" href={`tel:${program.phone}`}>{program.phone}</a> : null}
          {program.mapUrl ? <a className="btn outline block" href={program.mapUrl} target="_blank" rel="noreferrer">{program.location}</a> : null}
          {program.instagram ? <a className="btn outline block" href={program.instagram} target="_blank" rel="noreferrer">Instagram</a> : null}
        </div>
      </div>
    </div>
  );
}
