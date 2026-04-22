import { useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Flag,
  Leaf,
  Recycle,
  Trash2,
  XCircle
} from "lucide-react";

const UPDATE_INTERVAL_MS = 5 * 60 * 1000;

const statusItems = [
  ["Estado ESP32-CAM", "Online"],
  ["Estado Servomotores", "Activos"],
  ["Estado Modelo IA", "Activo"],
  ["Estado Red", "Conectado"]
];

const controlButtons = [
  { label: "Abrir Orgánico", tone: "bg-eco-200 text-eco-900" },
  { label: "Abrir Inorgánico", tone: "bg-slate-100 text-slate-800" },
  { label: "Abrir Reciclable", tone: "bg-sky-100 text-slate-800" }
];

const barConfigs = [
  {
    key: "reciclable",
    label: "Reciclable",
    base: 50,
    gradient: "from-sky-100 via-sky-200 to-sky-300"
  },
  {
    key: "inorganico",
    label: "Inórganico",
    base: 20,
    gradient: "from-slate-100 via-slate-200 to-slate-300"
  },
  {
    key: "organico",
    label: "Orgánico",
    base: 70,
    gradient: "from-emerald-100 via-lime-200 to-emerald-300"
  }
];

const createInitialLevels = () =>
  Object.fromEntries(barConfigs.map((bar) => [bar.key, bar.base]));

const getNextLevel = (currentLevel) => {
  const variation = Math.floor(Math.random() * 21) - 10;
  return Math.max(10, Math.min(95, currentLevel + variation));
};

const temporalSeries = {
  semanal: [12, 19, 8, 15, 22, 28, 16],
  mensual: [8, 12, 15, 11, 20, 26, 18, 21, 14, 24, 27, 29],
  trimestral: [56, 72, 68]
};

const temporalLabels = {
  semanal: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  mensual: ["E1", "E2", "E3", "E4", "M1", "M2", "M3", "M4", "A1", "A2", "A3", "A4"],
  trimestral: ["Q1", "Q2", "Q3"]
};

const materialDistribution = [
  { label: "Residuos generales", value: 45, color: "#7f7ad6" },
  { label: "Peligrosos", value: 5, color: "#ef4444" },
  { label: "Construcción", value: 10, color: "#f97316" },
  { label: "Orgánicos", value: 15, color: "#f8c75b" },
  { label: "Reciclables", value: 25, color: "#7bc39a" }
];

function App() {
  const [activeView, setActiveView] = useState("reporte");
  const [levels, setLevels] = useState(createInitialLevels);
  const [dashboardPeriod, setDashboardPeriod] = useState("semanal");
  const [cameraError, setCameraError] = useState("");
  const [cameraLoading, setCameraLoading] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setLevels((currentLevels) =>
        Object.fromEntries(
          barConfigs.map((bar) => [bar.key, getNextLevel(currentLevels[bar.key])])
        )
      );
    }, UPDATE_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const stopCamera = () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };

    const startCamera = async () => {
      if (activeView !== "reporte") {
        stopCamera();
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Tu navegador no soporta acceso a webcam.");
        return;
      }

      try {
        setCameraLoading(true);
        setCameraError("");
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        setCameraError("No se pudo acceder a la webcam. Revisa permisos.");
      } finally {
        setCameraLoading(false);
      }
    };

    startCamera();
    return () => stopCamera();
  }, [activeView]);

  const nextUpdateText = useMemo(() => "Actualización automática cada 5 min", []);
  const temporalData = temporalSeries[dashboardPeriod];
  const temporalTicks = temporalLabels[dashboardPeriod];
  const temporalMax = Math.max(...temporalData);
  const avgResponse =
    Math.round((temporalData.reduce((acc, value) => acc + value, 0) / temporalData.length) * 10) /
    10;
  const completedCount = temporalData.reduce((acc, value) => acc + value, 0);
  const errorCount = Math.max(1, Math.round(completedCount * 0.016));
  const distributionGradient = `conic-gradient(${materialDistribution
    .map((item, idx) => {
      const before = materialDistribution
        .slice(0, idx)
        .reduce((acc, entry) => acc + entry.value, 0);
      return `${item.color} ${before}% ${before + item.value}%`;
    })
    .join(", ")})`;

  const menuItems = [
    { icon: Camera, label: "Reporte", key: "reporte" },
    { icon: Flag, label: "Centro", key: "centro" },
    { icon: Recycle, label: "Dashboard", key: "dashboard" }
  ];

  return (
    <div className="min-h-screen bg-slate-200 pb-8 text-slate-900">
      <header className="relative overflow-hidden border-t-4 border-sky-500">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=80')] bg-cover bg-center opacity-40" />
        <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px]" />
        <div className="relative mx-auto max-w-5xl px-4 py-7 text-center">
          <div className="mb-2 flex items-center justify-center gap-4">
            <div className="rounded-lg bg-eco-600 p-2 text-white shadow-soft">
              <Recycle size={28} />
            </div>
            <h1 className="text-3xl font-bold text-eco-700 sm:text-5xl">
              EcoReport
            </h1>
            <div className="rounded-lg bg-eco-600 p-2 text-white shadow-soft">
              <Leaf size={28} />
            </div>
          </div>
          <p className="text-sm text-slate-700 sm:text-lg">
            Visión inteligente para un futuro más limpio.
          </p>
        </div>
      </header>

      <main className="mx-auto mt-8 max-w-5xl px-4">
        <nav className="rounded-xl bg-white px-3 py-3 shadow-soft">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {menuItems.map(({ icon: Icon, label, key }) => (
              <button
                key={label}
                onClick={() => setActiveView(key)}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-semibold transition ${
                  activeView === key
                    ? "bg-eco-600 text-white shadow-soft"
                    : "text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon size={20} />
                {label}
              </button>
            ))}
          </div>
        </nav>

        {activeView === "reporte" && (
          <section className="mt-7 rounded-xl bg-white shadow-soft">
            <div className="flex flex-col gap-3 rounded-t-xl bg-eco-500 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-xl font-semibold">
                <Trash2 size={26} />
                <span className="text-lg sm:text-2xl">Estatus del dispositivo</span>
              </div>
              <button className="inline-flex w-full items-center justify-between rounded-xl bg-white px-4 py-2.5 font-semibold text-slate-800 shadow-soft sm:w-[220px]">
                Locación A
                <ChevronDown size={20} />
              </button>
            </div>

            <div className="grid gap-5 p-5 lg:grid-cols-[1.5fr_1fr]">
              <div className="space-y-4">
                <article className="overflow-hidden rounded-xl border border-slate-200 shadow-soft">
                  <div className="flex items-center justify-between bg-eco-500 px-4 py-2 text-white">
                    <div className="flex items-center gap-2 font-semibold">
                      <Camera size={18} />
                      Cámara en vivo
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-500 px-3 py-1 text-xs font-bold">
                      <span className="h-2 w-2 rounded-full bg-white" />
                      LIVE
                    </span>
                  </div>
                  <div className="relative h-[260px] bg-slate-900 sm:h-[340px]">
                    <video
                      ref={videoRef}
                      autoPlay
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />

                    {cameraLoading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-900/60 text-sm font-semibold text-white">
                        Iniciando webcam...
                      </div>
                    )}

                    {cameraError && (
                      <div className="absolute inset-0">
                        <img
                          src="https://images.unsplash.com/photo-1619876301195-15d87fdd1cb9?auto=format&fit=crop&w=1000&q=80"
                          alt="Fondo de error de escaneo"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-red-200/70" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-white shadow-soft sm:h-16 sm:w-16">
                            <XCircle size={36} />
                          </div>
                          <p className="max-w-[280px] text-2xl font-extrabold leading-tight text-black sm:text-4xl">
                            Error en el escaneo, pasar a control manual
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </article>

                <article className="rounded-xl border border-slate-200 shadow-soft">
                  <h3 className="rounded-t-xl bg-eco-500 px-4 py-2 text-base font-semibold text-white">
                    Porcentaje de llenado del dispositivo
                  </h3>
                  <div className="px-4 pb-4 pt-3">
                    <div className="text-right text-4xl font-extrabold text-slate-900">
                      60%
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-slate-300">
                      <div className="h-full w-3/5 rounded-full bg-eco-500" />
                    </div>
                  </div>
                </article>
              </div>

              <aside className="space-y-5">
                <article className="rounded-xl border border-slate-200 shadow-soft">
                  <h3 className="rounded-t-xl bg-eco-500 px-4 py-3 text-lg font-semibold text-white">
                    Estado del sistema
                  </h3>
                  <div className="space-y-4 px-4 py-4">
                    <ul className="space-y-2">
                      {statusItems.map(([label, state]) => (
                        <li
                          key={label}
                          className="flex items-center justify-between gap-4 text-sm"
                        >
                          <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                            <span className="h-2 w-2 rounded-full bg-eco-300" />
                            {label}
                          </span>
                          <span className="font-semibold text-eco-600">{state}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="space-y-2 pt-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700">
                          Latencia del sistema
                        </span>
                        <span className="font-bold text-eco-600">110 ms</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700">
                          Escaneados totales
                        </span>
                        <span className="font-bold text-slate-700">1250</span>
                      </div>
                      <div className="mt-2 h-1 rounded-full bg-slate-200">
                        <div className="h-full w-[84%] rounded-full bg-eco-400" />
                      </div>
                    </div>
                  </div>
                </article>

                <article className="rounded-xl border border-slate-200 shadow-soft">
                  <h3 className="rounded-t-xl bg-eco-500 px-4 py-3 text-lg font-semibold text-white">
                    Control Manual
                  </h3>
                  <div className="space-y-3 px-3 py-4">
                    {controlButtons.map(({ label, tone }) => (
                      <button
                        key={label}
                        className={`w-full rounded-lg px-3 py-2.5 text-left text-lg font-semibold shadow-sm ${tone}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </article>
              </aside>
            </div>
          </section>
        )}

        {activeView === "centro" && (
          <section className="mt-7 rounded-xl bg-white shadow-soft">
            <div className="flex flex-col gap-3 rounded-t-xl bg-gradient-to-r from-eco-500 via-eco-500 to-emerald-500 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-xl font-semibold">
                <Flag size={24} />
                <span className="text-lg sm:text-2xl">Centro de desechos</span>
              </div>
              <button className="inline-flex w-full items-center justify-between rounded-xl bg-white px-4 py-2.5 font-semibold text-slate-800 shadow-soft sm:w-[220px]">
                Locación A
                <ChevronDown size={20} />
              </button>
            </div>

            <div className="p-5 md:p-6">
              <article className="rounded-xl border border-slate-200 bg-slate-50 p-5 shadow-soft md:p-6">
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <h2 className="text-2xl font-extrabold text-slate-800 sm:text-4xl">
                    Capacidad de llenado
                  </h2>
                  <p className="text-sm font-medium text-slate-500">{nextUpdateText}</p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {barConfigs.map((bar) => (
                    <article
                      key={bar.key}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-soft"
                    >
                      <div className="relative h-[380px] sm:h-[430px] lg:h-[470px]">
                        <div
                          className={`absolute top-0 w-full bg-gradient-to-b ${bar.gradient} transition-all duration-1000 ease-in-out`}
                          style={{ height: `${levels[bar.key]}%` }}
                        >
                          <div className="flex h-full flex-col items-center justify-center px-2 text-center">
                            <span className="text-3xl font-black text-slate-900 sm:text-4xl">
                              {levels[bar.key]}%
                            </span>
                            <span className="mt-1 text-xl font-bold text-slate-800 sm:text-2xl">
                              {bar.label}
                            </span>
                          </div>
                        </div>
                        <div
                          className="absolute bottom-0 w-full bg-slate-400/90 transition-all duration-1000 ease-in-out"
                          style={{ height: `${100 - levels[bar.key]}%` }}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              </article>
            </div>
          </section>
        )}

        {activeView === "dashboard" && (
          <section className="mt-7 rounded-xl bg-white shadow-soft">
            <div className="flex flex-col gap-3 rounded-t-xl bg-gradient-to-r from-eco-500 via-eco-500 to-emerald-500 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 text-xl font-semibold">
                <Recycle size={24} />
                <span className="text-lg sm:text-2xl">Dashboard del Administrador</span>
              </div>
              <button className="inline-flex w-full items-center justify-between rounded-xl bg-white px-4 py-2.5 font-semibold text-slate-800 shadow-soft sm:w-[220px]">
                Locación A
                <ChevronDown size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              <article className="rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-soft">
                <h3 className="mb-4 text-2xl font-extrabold text-slate-800">Resumen del sistema</h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-emerald-400/60 bg-emerald-100/70 p-5 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white">
                      <CheckCircle2 size={24} />
                    </div>
                    <p className="text-5xl font-black text-emerald-700">{completedCount}</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-700">Completados</p>
                  </div>

                  <div className="rounded-xl border border-orange-400/60 bg-orange-100/70 p-5 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-white">
                      <Clock3 size={24} />
                    </div>
                    <p className="text-5xl font-black text-orange-600">{avgResponse}s</p>
                    <p className="mt-1 text-2xl font-bold text-orange-600">Respuesta promedio</p>
                  </div>

                  <div className="rounded-xl border border-red-400/60 bg-red-100/70 p-5 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white">
                      <XCircle size={24} />
                    </div>
                    <p className="text-5xl font-black text-red-600">{errorCount}</p>
                    <p className="mt-1 text-2xl font-bold text-red-600">Errores</p>
                  </div>
                </div>
              </article>

              <div className="grid gap-4 lg:grid-cols-2">
                <article className="rounded-xl border border-slate-200 bg-slate-50 shadow-soft">
                  <div className="flex items-center justify-between rounded-t-xl bg-eco-500 px-4 py-3 text-white">
                    <h3 className="text-lg font-semibold">Análisis Temporal</h3>
                    <select
                      value={dashboardPeriod}
                      onChange={(event) => setDashboardPeriod(event.target.value)}
                      className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 outline-none"
                    >
                      <option value="semanal">Semanal</option>
                      <option value="mensual">Mensual</option>
                      <option value="trimestral">Trimestral</option>
                    </select>
                  </div>

                  <div className="p-4">
                    <div className="h-64 rounded-lg border border-slate-200 bg-gradient-to-b from-white to-slate-100 p-3">
                      <div className="flex h-full items-end gap-2">
                        {temporalData.map((value, idx) => (
                          <div
                            key={`${temporalTicks[idx]}-${value}`}
                            className="flex flex-1 flex-col items-center justify-end gap-2"
                          >
                            <div className="text-xs font-semibold text-slate-500">{value}</div>
                            <div className="flex h-48 w-full items-end rounded-md bg-slate-200/70">
                              <div
                                className="w-full rounded-md bg-gradient-to-t from-emerald-400 to-emerald-300 transition-all duration-500"
                                style={{ height: `${(value / temporalMax) * 100}%` }}
                              />
                            </div>
                            <div className="text-xs font-medium text-slate-500">
                              {temporalTicks[idx]}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>

                <article className="rounded-xl border border-slate-200 bg-slate-50 shadow-soft">
                  <div className="rounded-t-xl bg-eco-500 px-4 py-3 text-white">
                    <h3 className="text-lg font-semibold">Distribución de Materiales</h3>
                  </div>

                  <div className="grid gap-4 p-4 sm:grid-cols-[220px_1fr] sm:items-center">
                    <div className="mx-auto flex h-52 w-52 items-center justify-center rounded-full border-8 border-white shadow-soft">
                      <div
                        className="relative h-44 w-44 rounded-full"
                        style={{ background: distributionGradient }}
                      >
                        <div className="absolute inset-[26%] rounded-full bg-white/90" />
                      </div>
                    </div>

                    <ul className="space-y-2">
                      {materialDistribution.map((item) => (
                        <li
                          key={item.label}
                          className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 shadow-sm"
                        >
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: item.color }}
                            />
                            {item.label}
                          </span>
                          <span className="text-sm font-extrabold text-slate-700">
                            {item.value}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
