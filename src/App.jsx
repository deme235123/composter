import React, { useState, useEffect } from 'react';
import ChatWidget from './ChatWidget.jsx';

const PRICE = Number(import.meta.env.VITE_CHECKOUT_PRICE || 690);
const CURRENCY = (import.meta.env.VITE_CHECKOUT_CURRENCY || 'gel').toUpperCase();
const PRICE_LABEL = CURRENCY === 'GEL' ? `${PRICE} ₾` : `${PRICE} ${CURRENCY}`;

// Estimates: the page promises 90% less volume, so about 10% of the weight is left as compost.
// Keeping 1 kg of food waste out of landfill saves roughly 0.5 kg of CO2 equivalent.
const COMPOST_RATIO = 0.1;
const CO2_PER_KG = 0.5;

async function postJson(url, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.message || 'სერვერთან კავშირი ვერ მოხერხდა'), { status: res.status });
  }
  return data;
}

const MODES = [
  {
    id: 'fast',
    name: 'Fast Cycle',
    duration: '4 საათი',
    temp: 68,
    humidity: 35,
    desc: 'სწრაფი გამოშრობა და დაქუცმაცება ყოველდღიური ნარჩენებისთვის.'
  },
  {
    id: 'eco',
    name: 'Smart Eco',
    duration: '12 საათი',
    temp: 55,
    humidity: 48,
    desc: 'ოპტიმალური ბალანსი ენერგოეფექტურობისა და ნოყიერი სასუქის მისაღებად.'
  },
  {
    id: 'night',
    name: 'Silent Night',
    duration: '24 საათი',
    temp: 45,
    humidity: 52,
    desc: 'ულტრა-ჩუმი რეჟიმი (< 28 dB) ღამის საათებისთვის.'
  }
];

const FEATURES = [
  {
    icon: '🌿',
    title: '0% უსიამოვნო სუნი',
    desc: 'ორმაგი აქტიური ნახშირის ფილტრი სრულად ანეიტრალებს სუნს გადამუშავების ნებისმიერ ეტაპზე.'
  },
  {
    icon: '⚡',
    title: '90%-ით ნაკლები მოცულობა',
    desc: 'საკვების ნარჩენებს რამდენიმე საათში აქცევს მშრალ, ნოყიერ ორგანულ სასუქად.'
  },
  {
    icon: '📱',
    title: 'IoT სმარტ მართვა',
    desc: 'აკონტროლე ტემპერატურა, ტენიანობა, ფილტრის რესურსი და ციკლის სტატუსი სმარტფონიდან.'
  },
  {
    icon: '🔇',
    title: 'ჩუმი მუშაობა (30 dB)',
    desc: 'ინვერტორული ძრავი მუშაობს ჩურჩულზე უფრო ჩუმად, იდეალურია სამზარეულოსთვის.'
  }
];

const COLORS = {
  white: '#FFFFFF',
  green: '#2EE59D',
  blue: '#38BDF8',
  bg: '#081014',
  cardBg: '#0E1B22',
  border: '#19323E'
};

const S = {
  page: {
    minHeight: '100vh',
    width: '100%',
    backgroundColor: COLORS.bg,
    color: COLORS.white,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    margin: 0,
    padding: 0,
    overflowX: 'hidden',
    boxSizing: 'border-box'
  },
  fullContainer: {
    width: '100%',
    padding: '0 4vw',
    boxSizing: 'border-box'
  },
  nav: {
    width: '100%',
    borderBottom: `1px solid ${COLORS.border}`,
    backgroundColor: 'rgba(8, 16, 20, 0.95)',
    position: 'sticky',
    top: 0,
    zIndex: 40,
    backdropFilter: 'blur(8px)'
  },
  navInner: {
    minHeight: '72px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '16px',
    paddingTop: '8px',
    paddingBottom: '8px'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontWeight: 800,
    fontSize: '22px',
    color: COLORS.white,
    textDecoration: 'none'
  },
  logoDot: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    backgroundColor: COLORS.green,
    color: '#081014',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 900,
    fontSize: '16px'
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    flexWrap: 'wrap'
  },
  navLink: {
    color: COLORS.blue,
    textDecoration: 'none',
    fontSize: '14px',
    fontWeight: 600
  },
  primaryBtn: {
    backgroundColor: COLORS.green,
    color: '#081014',
    border: 'none',
    borderRadius: '10px',
    padding: '12px 22px',
    fontSize: '13px',
    fontWeight: 800,
    cursor: 'pointer'
  },
  blueOutlineBtn: {
    backgroundColor: 'transparent',
    color: COLORS.blue,
    border: `1px solid ${COLORS.blue}`,
    borderRadius: '10px',
    padding: '11px 20px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer'
  },
  hero: {
    minHeight: 'calc(100vh - 72px)',
    padding: '48px 0',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '48px',
    alignItems: 'center'
  },
  badge: {
    display: 'inline-block',
    backgroundColor: '#0E242E',
    border: `1px solid ${COLORS.blue}`,
    color: COLORS.blue,
    fontSize: '12px',
    fontWeight: 700,
    padding: '6px 14px',
    borderRadius: '9999px',
    letterSpacing: '0.06em',
    marginBottom: '20px'
  },
  h1: {
    fontSize: '46px',
    lineHeight: 1.15,
    fontWeight: 800,
    margin: '0 0 20px 0',
    letterSpacing: '-0.02em',
    color: COLORS.white
  },
  lead: {
    fontSize: '16px',
    lineHeight: 1.65,
    color: COLORS.blue,
    margin: '0 0 30px 0'
  },
  deviceCard: {
    backgroundColor: COLORS.cardBg,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '24px',
    padding: '36px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 24px 60px rgba(0,0,0,0.55)'
  },
  deviceBody: {
    width: '230px',
    height: '280px',
    borderRadius: '28px',
    background: 'linear-gradient(180deg, #132833 0%, #0B171E 100%)',
    border: `2px solid ${COLORS.blue}`,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '24px 20px',
    boxSizing: 'border-box'
  },
  section: {
    padding: '64px 0',
    borderTop: `1px solid ${COLORS.border}`
  },
  sectionTitle: {
    fontSize: '30px',
    fontWeight: 800,
    margin: '0 0 10px 0',
    color: COLORS.white
  },
  sectionSub: {
    fontSize: '15px',
    color: COLORS.blue,
    margin: '0 0 32px 0'
  },
  grid4: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px'
  },
  card: {
    backgroundColor: COLORS.cardBg,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '18px',
    padding: '26px'
  },
  dashWrapper: {
    backgroundColor: COLORS.cardBg,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '22px',
    padding: '36px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '36px'
  },
  statBox: {
    backgroundColor: COLORS.bg,
    border: `1px solid ${COLORS.border}`,
    borderRadius: '14px',
    padding: '20px'
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    padding: '16px'
  },
  modalBox: {
    backgroundColor: COLORS.cardBg,
    border: `1px solid ${COLORS.blue}`,
    borderRadius: '20px',
    padding: '28px',
    maxWidth: '440px',
    width: '100%'
  },
  input: {
    width: '100%',
    backgroundColor: COLORS.bg,
    border: `1px solid ${COLORS.blue}`,
    borderRadius: '10px',
    padding: '12px 14px',
    color: COLORS.white,
    fontSize: '14px',
    boxSizing: 'border-box',
    outline: 'none'
  }
};

export default function App() {
  const [selectedMode, setSelectedMode] = useState(MODES[1]);
  const [isRunning, setIsRunning] = useState(true);
  const [progress, setProgress] = useState(64);
  const [weeklyWaste, setWeeklyWaste] = useState(8);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState('Matte Ocean');
  const [customerEmail, setCustomerEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isNewAccount, setIsNewAccount] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [orders, setOrders] = useState([]);
  const [orderError, setOrderError] = useState('');
  const [busy, setBusy] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState(() =>
    new URLSearchParams(window.location.search).get('checkout')
  );
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.backgroundColor = COLORS.bg;

    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Demo cycle: progress grows while running and starts over after 100%
  useEffect(() => {
    if (!isRunning) return undefined;
    const timer = setInterval(() => setProgress((p) => (p >= 100 ? 0 : p + 1)), 1000);
    return () => clearInterval(timer);
  }, [isRunning]);

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setOrders([]);
  };

  useEffect(() => {
    if (!orderModalOpen || !token) return;
    fetch('/api/orders/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (res.status === 401) return logout();
        if (res.ok) setOrders(await res.json());
      })
      .catch(() => {});
  }, [orderModalOpen, token]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const yearlyCompostKg = Math.round(weeklyWaste * 52 * COMPOST_RATIO);
  const yearlyCo2Saved = Math.round(weeklyWaste * 52 * CO2_PER_KG);

  // Log in (or register), then send the buyer to Stripe's payment page
  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setOrderError('');
    setBusy(true);
    try {
      let accessToken = token;
      if (!accessToken) {
        const body = { email: customerEmail, password };
        if (isNewAccount) body.name = customerEmail.split('@')[0];
        ({ accessToken } = await postJson(`/api/auth/${isNewAccount ? 'register' : 'login'}`, body));
        localStorage.setItem('token', accessToken);
        setToken(accessToken);
      }
      const { url } = await postJson('/api/payments/create-checkout-session', { color: selectedColor }, accessToken);
      window.location.assign(url);
    } catch (err) {
      if (err.status === 401 && token) logout();
      setOrderError(err.message);
      setBusy(false);
    }
  };

  const closeCheckoutResult = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setCheckoutResult(null);
  };

  return (
    <div style={S.page}>
      {checkoutResult && (
        <div
          role="status"
          style={{ background: '#112933', color: COLORS.green, padding: '12px 4vw', display: 'flex', justifyContent: 'space-between', gap: '12px' }}
        >
          <span>{checkoutResult === 'success' ? 'გადახდა მიღებულია. მადლობა შეკვეთისთვის!' : 'გადახდა გაუქმდა.'}</span>
          <button onClick={closeCheckoutResult} style={{ background: 'none', border: 'none', color: COLORS.blue, cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* NAVBAR */}
      <header style={S.nav}>
        <div style={{ ...S.fullContainer, ...S.navInner }}>
          <a href="#top" style={S.logo}>
            <span style={S.logoDot}>E</span>
            <span style={{ color: COLORS.white }}>
              Eco<span style={{ color: COLORS.green }}>Pulse</span>
            </span>
          </a>

          <nav style={S.navLinks}>
            <a href="#features" style={S.navLink}>მახასიათებლები</a>
            <a href="#dashboard" style={S.navLink}>Live სიმულატორი</a>
            <a href="#calculator" style={S.navLink}>ეკო-კალკულატორი</a>
            <button onClick={toggleFullscreen} style={S.blueOutlineBtn}>
              {isFullscreen ? '🗗 Exit Fullscreen' : '⛶ Fullscreen'}
            </button>
            <button onClick={() => setOrderModalOpen(true)} style={S.primaryBtn}>
              წინასწარი შეკვეთა
            </button>
          </nav>
        </div>
      </header>

      <main id="top" style={S.fullContainer}>
        {/* HERO SECTION */}
        <section style={S.hero}>
          <div>
            <span style={S.badge}>SMART HOME • ZERO WASTE 2026</span>
            <h1 style={S.h1}>
              აქციე საკვების ნარჩენები <span style={{ color: COLORS.green }}>ნოყიერ სასუქად</span>{' '}
              <span style={{ color: COLORS.blue }}>4 საათში</span>
            </h1>
            <p style={S.lead}>
              EcoPulse არის სმარტ კომპოსტერი ავტომატური ტემპერატურის კონტროლით,
              ნახშირის ფილტრაციითა და მობილური აპლიკაციით — ყოველგვარი სუნისა და ხმაურის გარეშე.
            </p>

            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <button onClick={() => setOrderModalOpen(true)} style={S.primaryBtn}>
                შეუკვეთე ახლავე — {PRICE_LABEL}
              </button>
              <a href="#dashboard" style={{ ...S.blueOutlineBtn, textDecoration: 'none' }}>
                ნახე როგორ მუშაობს ↓
              </a>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '36px',
                marginTop: '36px',
                borderTop: `1px solid ${COLORS.border}`,
                paddingTop: '24px',
                flexWrap: 'wrap'
              }}
            >
              <div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: COLORS.green }}>4 სთ</div>
                <div style={{ fontSize: '13px', color: COLORS.blue }}>სწრაფი ციკლი</div>
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: COLORS.green }}>3.5 ლ</div>
                <div style={{ fontSize: '13px', color: COLORS.blue }}>კამერის მოცულობა</div>
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: COLORS.green }}>0.8 kWh</div>
                <div style={{ fontSize: '13px', color: COLORS.blue }}>ენერგომოხმარება</div>
              </div>
            </div>
          </div>

          {/* DEVICE MOCKUP */}
          <div style={S.deviceCard}>
            <div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '24px',
                fontSize: '13px'
              }}
            >
              <span style={{ color: COLORS.blue, fontWeight: 700 }}>MODEL: EP-X1 PRO</span>
              <span style={{ color: isRunning ? COLORS.green : COLORS.blue, fontWeight: 800 }}>
                ● {isRunning ? 'ACTIVE' : 'STANDBY'}
              </span>
            </div>

            <div style={S.deviceBody}>
              <div
                style={{
                  width: '150px',
                  height: '10px',
                  borderRadius: '99px',
                  backgroundColor: COLORS.blue
                }}
              />

              <div
                style={{
                  width: '124px',
                  height: '124px',
                  borderRadius: '50%',
                  border: `4px solid ${isRunning ? COLORS.green : COLORS.blue}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: COLORS.bg
                }}
              >
                <span style={{ fontSize: '26px', fontWeight: 800, color: COLORS.white }}>
                  {isRunning ? `${progress}%` : 'OFF'}
                </span>
                <span style={{ fontSize: '12px', color: COLORS.green, fontWeight: 700, marginTop: '4px' }}>
                  {selectedMode.temp}°C
                </span>
              </div>

              <div
                style={{
                  fontSize: '12px',
                  letterSpacing: '0.18em',
                  color: COLORS.white,
                  fontWeight: 800
                }}
              >
                ECOPULSE
              </div>
            </div>

            <p style={{ fontSize: '13px', color: COLORS.blue, marginTop: '22px', marginBottom: 0 }}>
              სენსორული LED დისპლეი • ავტომატური გაგრილება
            </p>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" style={S.section}>
          <h2 style={S.sectionTitle}>რატომ Smart Composter?</h2>
          <p style={S.sectionSub}>სრულად ავტომატიზებული პროცესი სენსორების კონტროლით</p>

          <div style={S.grid4}>
            {FEATURES.map((f) => (
              <div key={f.title} style={S.card}>
                <div style={{ fontSize: '30px', marginBottom: '14px' }}>{f.icon}</div>
                <h3 style={{ fontSize: '17px', fontWeight: 700, margin: '0 0 10px 0', color: COLORS.white }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: '14px', color: COLORS.blue, lineHeight: 1.6, margin: 0 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* INTERACTIVE IOT DASHBOARD */}
        <section id="dashboard" style={S.section}>
          <h2 style={S.sectionTitle}>ინტერაქტიული მართვის პანელი (Live Demo)</h2>
          <p style={S.sectionSub}>გამოსცადე რეჟიმები და ნახე როგორ იცვლება სენსორების მონაცემები რეალურ დროში</p>

          <div style={S.dashWrapper}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: COLORS.green }}>
                1. აირჩიე გადამუშავების რეჟიმი:
              </div>

              {MODES.map((mode) => {
                const active = selectedMode.id === mode.id;
                return (
                  <button
                    key={mode.id}
                    onClick={() => setSelectedMode(mode)}
                    style={{
                      textAlign: 'left',
                      padding: '18px',
                      borderRadius: '14px',
                      backgroundColor: active ? '#112933' : COLORS.bg,
                      border: active ? `1px solid ${COLORS.green}` : `1px solid ${COLORS.border}`,
                      color: COLORS.white,
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 700, fontSize: '15px', color: COLORS.white }}>{mode.name}</span>
                      <span style={{ fontSize: '13px', color: COLORS.green, fontWeight: 700 }}>{mode.duration}</span>
                    </div>
                    <div style={{ fontSize: '13px', color: COLORS.blue }}>{mode.desc}</div>
                  </button>
                );
              })}

              <button
                onClick={() => setIsRunning((running) => !running)}
                style={{
                  ...S.primaryBtn,
                  backgroundColor: isRunning ? COLORS.blue : COLORS.green,
                  color: '#081014',
                  marginTop: '6px'
                }}
              >
                {isRunning ? '⏹ ციკლის შეჩერება' : '▶ ციკლის დაწყება'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: COLORS.green }}>
                2. სენსორების ტელემეტრია:
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={S.statBox}>
                  <div style={{ fontSize: '12px', color: COLORS.blue }}>კამერის ტემპერატურა</div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: COLORS.white, marginTop: '6px' }}>
                    {isRunning ? `${selectedMode.temp}°C` : '22°C'}
                  </div>
                </div>

                <div style={S.statBox}>
                  <div style={{ fontSize: '12px', color: COLORS.blue }}>ტენიანობა</div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: COLORS.white, marginTop: '6px' }}>
                    {isRunning ? `${selectedMode.humidity}%` : '40%'}
                  </div>
                </div>

                <div style={S.statBox}>
                  <div style={{ fontSize: '12px', color: COLORS.blue }}>ნახშირის ფილტრი</div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: COLORS.green, marginTop: '6px' }}>94%</div>
                </div>

                <div style={S.statBox}>
                  <div style={{ fontSize: '12px', color: COLORS.blue }}>სუნის დონე</div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: COLORS.green, marginTop: '6px' }}>0 ppm</div>
                </div>
              </div>

              <div style={S.statBox}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '10px' }}>
                  <span style={{ color: COLORS.blue }}>გადამუშავების პროგრესი ({selectedMode.name})</span>
                  <span style={{ fontWeight: 700, color: COLORS.green }}>
                    {isRunning ? `${progress}%` : 'შეჩერებულია'}
                  </span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: '12px',
                    backgroundColor: '#132630',
                    borderRadius: '99px',
                    overflow: 'hidden'
                  }}
                >
                  <div
                    style={{
                      width: `${isRunning ? progress : 0}%`,
                      height: '100%',
                      backgroundColor: COLORS.green
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ECO CALCULATOR */}
        <section id="calculator" style={S.section}>
          <div
            style={{
              ...S.card,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '36px',
              alignItems: 'center'
            }}
          >
            <div>
              <h2 style={{ fontSize: '26px', fontWeight: 800, margin: '0 0 10px 0', color: COLORS.white }}>
                დაითვალე შენი ეკო-ეფექტი
              </h2>
              <p style={{ fontSize: '14px', color: COLORS.blue, margin: '0 0 24px 0' }}>
                აირჩიე, საშუალოდ რამდენ კილოგრამ საკვების ნარჩენს აგროვებს შენი ოჯახი კვირაში:
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '15px',
                  fontWeight: 700,
                  marginBottom: '10px'
                }}
              >
                <span style={{ color: COLORS.white }}>კვირის ნარჩენი:</span>
                <span style={{ color: COLORS.green }}>{weeklyWaste} კგ / კვირაში</span>
              </div>
              <input
                type="range"
                min="2"
                max="25"
                value={weeklyWaste}
                onChange={(e) => setWeeklyWaste(Number(e.target.value))}
                style={{ width: '100%', accentColor: COLORS.green, cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={S.statBox}>
                <div style={{ fontSize: '13px', color: COLORS.blue }}>მიღებული სასუქი წელიწადში</div>
                <div style={{ fontSize: '32px', fontWeight: 800, color: COLORS.green, marginTop: '8px' }}>
                  {yearlyCompostKg} კგ
                </div>
              </div>
              <div style={S.statBox}>
                <div style={{ fontSize: '13px', color: COLORS.blue }}>დაზოგილი CO₂ ემისია</div>
                <div style={{ fontSize: '32px', fontWeight: 800, color: COLORS.white, marginTop: '8px' }}>
                  {yearlyCo2Saved} კგ
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer style={{ borderTop: `1px solid ${COLORS.border}`, padding: '28px 0', fontSize: '13px' }}>
        <div
          style={{
            ...S.fullContainer,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px'
          }}
        >
          <span style={{ color: COLORS.white }}>© 2026 EcoPulse Smart Composter. ყველა უფლება დაცულია.</span>
          <span style={{ color: COLORS.green }}>დამზადებულია მდგრადი მომავლისთვის 🌱</span>
        </div>
      </footer>

      {/* PRE-ORDER MODAL */}
      {orderModalOpen && (
        <div style={S.modalOverlay} onClick={() => setOrderModalOpen(false)}>
          <div style={S.modalBox} onClick={(e) => e.stopPropagation()}>
            <form
              onSubmit={handleOrderSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '18px', color: COLORS.white }}>
                  EcoPulse X1 — წინასწარი შეკვეთა
                </h3>
                <button
                  type="button"
                  onClick={() => setOrderModalOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: COLORS.blue,
                    fontSize: '18px',
                    cursor: 'pointer'
                  }}
                >
                  ✕
                </button>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: COLORS.blue, marginBottom: '8px' }}>
                  აირჩიე კორპუსის ფერი:
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['Matte Ocean', 'Arctic White', 'Deep Forest'].map((color) => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      style={{
                        flex: 1,
                        padding: '9px',
                        fontSize: '12px',
                        fontWeight: 700,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        backgroundColor: selectedColor === color ? '#112933' : COLORS.bg,
                        border:
                          selectedColor === color
                            ? `1px solid ${COLORS.green}`
                            : `1px solid ${COLORS.border}`,
                        color: selectedColor === color ? COLORS.green : COLORS.white
                      }}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {!token ? (
                <>
                  <div>
                    <label htmlFor="order-email" style={{ display: 'block', fontSize: '13px', color: COLORS.blue, marginBottom: '8px' }}>
                      თქვენი ელ-ფოსტა:
                    </label>
                    <input
                      id="order-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="name@example.com"
                      style={S.input}
                    />
                  </div>
                  <div>
                    <label htmlFor="order-password" style={{ display: 'block', fontSize: '13px', color: COLORS.blue, marginBottom: '8px' }}>
                      პაროლი (მინიმუმ 8 სიმბოლო):
                    </label>
                    <input
                      id="order-password"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={S.input}
                    />
                  </div>
                  <label style={{ fontSize: '13px', color: COLORS.white }}>
                    <input type="checkbox" checked={isNewAccount} onChange={(e) => setIsNewAccount(e.target.checked)} />{' '}
                    ახალი ანგარიშის შექმნა
                  </label>
                </>
              ) : (
                <div style={{ fontSize: '13px', color: COLORS.blue }}>
                  <button type="button" onClick={logout} style={{ background: 'none', border: 'none', color: COLORS.blue, cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>
                    ანგარიშიდან გასვლა
                  </button>
                  {orders.length > 0 && (
                    <ul style={{ color: COLORS.white, maxHeight: '90px', overflowY: 'auto', paddingLeft: '18px' }}>
                      {orders.map((order) => (
                        <li key={order._id}>
                          {new Date(order.createdAt).toLocaleDateString('ka-GE')} · {order.items[0]?.title} · {order.total} {CURRENCY}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '15px',
                  fontWeight: 700,
                  paddingTop: '6px'
                }}
              >
                <span style={{ color: COLORS.white }}>სულ გადასახდელი:</span>
                <span style={{ color: COLORS.green }}>{PRICE_LABEL}</span>
              </div>

              {orderError && <div role="alert" style={{ color: '#FF7B7B', fontSize: '13px' }}>{orderError}</div>}

              <button type="submit" disabled={busy} style={{ ...S.primaryBtn, width: '100%', padding: '14px' }}>
                {busy ? 'იტვირთება...' : 'გადახდაზე გადასვლა'}
              </button>
            </form>
          </div>
        </div>
      )}

      <ChatWidget />
    </div>
  );
}