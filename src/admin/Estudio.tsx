/*
 * El editor del sitio (/admin): la página se ve tal cual está en línea y se
 * edita encima. Clic en un texto para escribirlo, arrastrar secciones para
 * reordenarlas, panel izquierdo para agregar bloques, panel derecho para
 * fotos y ajustes. Precios, promoción, biblioteca e historial se abren como
 * paneles encima del editor.
 */
import "@puckeditor/core/puck.css";
import { Puck, type Data, type Plugin } from "@puckeditor/core";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MemoryRouter } from "react-router-dom";
import { paginaPorDefecto, PAGINAS_EDITABLES } from "../bloques/paginas";
import { BLOQUES, esTipoBloque } from "../bloques/registro";
import type { DatosPagina } from "../bloques/tipos";
import { ProveedorMedios, type MedioUsado } from "../content/medios";
import { type Usuario } from "./api";
import { PanelMedios } from "./editor/PanelMedios";
import { crearConfig, diccionario, viewports } from "./editor/config";
import { EditorPromo } from "./EditorPromo";
import { EditorSeccion } from "./EditorSeccion";
import { Historial } from "./Historial";
import { Medios } from "./Medios";
import { SECCIONES_PRECIOS } from "./registro";
import { useBorrador, type Borrador } from "./useBorrador";

type Panel = null | "precios" | "medios" | "historial";

/** Completa con los valores por defecto los campos que falten (bloques guardados antes de que existiera un campo). */
function completar(datos: DatosPagina, ruta: string): Data {
  return {
    root: {
      props: {
        ...(paginaPorDefecto(ruta).root?.props ?? {}),
        ...(datos.root?.props ?? {}),
      },
    },
    content: datos.content
      .filter((b) => esTipoBloque(b.type))
      .map((b) => ({
        type: b.type,
        props: {
          ...structuredClone(BLOQUES[b.type as keyof typeof BLOQUES].defecto),
          ...b.props,
        },
      })),
  } as Data;
}

/* La pestaña "Fotos y videos" vive dentro de Puck: lee el estado del estudio por contexto. */
const ContextoPanelMedios = createContext<{
  usados: MedioUsado[];
  reemplazos: Record<string, string>;
  alCambiar: (clave: string, url: string | null) => void;
}>({ usados: [], reemplazos: {}, alCambiar: () => {} });

function PestanaMedios() {
  return <PanelMedios {...useContext(ContextoPanelMedios)} />;
}

const PLUGINS: Plugin[] = [
  {
    name: "medios",
    label: "Fotos y videos",
    icon: (
      <svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="16" rx="2.5" />
        <circle cx="9" cy="10" r="1.8" />
        <path d="m21 16-5-5-8 8" />
      </svg>
    ),
    render: () => <PestanaMedios />,
  },
];

export function Estudio({
  usuario,
  alSalir,
}: {
  usuario: Usuario;
  alSalir: () => void;
}) {
  const b = useBorrador(usuario, alSalir);
  const [ruta, setRuta] = useState(PAGINAS_EDITABLES[0].ruta);
  const [panel, setPanel] = useState<Panel>(null);

  const paginas = (b.borrador.paginas ?? {}) as Record<string, DatosPagina>;
  // Solo cambia al cargar, recuperar una versión o cambiar de página: Puck
  // toma `data` como valor inicial y desde ahí lleva su propio estado.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const datosIniciales = useMemo(
    () => completar(paginas[ruta] ?? paginaPorDefecto(ruta), ruta),
    [ruta, b.revision],
  );

  const config = useMemo(() => crearConfig(ruta), [ruta]);
  const { cambiar } = b;

  /*
   * Multimedia: el lienzo pinta con los reemplazos del borrador (se ven antes
   * de publicar) y avisa qué medios usa la página, para la pestaña "Fotos y
   * videos". La lista se arma de nuevo al cambiar de página.
   */
  const reemplazos = useMemo(
    () => (b.borrador.medios ?? {}) as Record<string, string>,
    [b.borrador.medios],
  );
  const [usados, setUsados] = useState<MedioUsado[]>([]);
  const vistos = useRef(new Map<string, MedioUsado>());
  const pendienteAviso = useRef<number | undefined>(undefined);
  useEffect(() => {
    vistos.current = new Map();
    setUsados([]);
  }, [ruta]);
  const registrar = useCallback((m: MedioUsado) => {
    if (vistos.current.has(m.clave)) return;
    vistos.current.set(m.clave, m);
    window.clearTimeout(pendienteAviso.current);
    pendienteAviso.current = window.setTimeout(
      () => setUsados([...vistos.current.values()]),
      150,
    );
  }, []);
  const cambiarMedio = useCallback(
    (clave: string, url: string | null) => {
      const nuevos = { ...reemplazos };
      if (url) nuevos[clave] = url;
      else delete nuevos[clave];
      cambiar("medios", nuevos);
    },
    [reemplazos, cambiar],
  );
  const panelMedios = useMemo(
    () => ({ usados, reemplazos, alCambiar: cambiarMedio }),
    [usados, reemplazos, cambiarMedio],
  );
  const alCambiar = useCallback(
    (data: Data) => {
      const actual = (b.borrador.paginas ?? {}) as Record<string, DatosPagina>;
      if (JSON.stringify(actual[ruta]) === JSON.stringify(data)) return;
      cambiar("paginas", { ...actual, [ruta]: data });
    },
    [b.borrador.paginas, cambiar, ruta],
  );

  if (b.errorCarga)
    return (
      <div className="grid min-h-dvh place-items-center bg-hueso">
        <div className="flex flex-col items-center gap-3 text-ink">
          <p>{b.errorCarga}</p>
          <button
            type="button"
            className="rounded-btn bg-ink px-4 py-2 font-semibold text-white"
            onClick={() => location.reload()}
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  if (!b.estado)
    return (
      <div className="grid min-h-dvh place-items-center bg-hueso text-ink/60">
        Cargando el sitio…
      </div>
    );

  const nombrePagina =
    PAGINAS_EDITABLES.find((p) => p.ruta === ruta)?.nombre ?? ruta;

  return (
    <>
      <ProveedorMedios reemplazos={reemplazos} registrar={registrar}>
        <ContextoPanelMedios.Provider value={panelMedios}>
          <MemoryRouter initialEntries={[ruta]}>
            <Puck
              plugins={PLUGINS}
              key={`${ruta}-${b.revision}`}
              config={config}
              metadata={{ ruta }}
              data={datosIniciales}
              onChange={alCambiar}
              dictionary={diccionario}
              viewports={viewports}
              iframe={{ enabled: true, waitForStyles: true }}
              headerTitle={`Editando: ${nombrePagina}`}
              height="100dvh"
              overrides={{
                headerActions: () => (
                  <AccionesEncabezado
                    b={b}
                    usuario={usuario}
                    ruta={ruta}
                    setRuta={setRuta}
                    abrir={setPanel}
                  />
                ),
              }}
            />
          </MemoryRouter>
        </ContextoPanelMedios.Provider>
      </ProveedorMedios>

      {panel && (
        <PanelEncima panel={panel} b={b} cerrar={() => setPanel(null)} />
      )}
      <Aviso b={b} />
    </>
  );
}

function IndicadorGuardado({ estado }: { estado: Borrador["guardado"] }) {
  const texto = {
    guardado: "Guardado",
    pendiente: "Sin guardar…",
    guardando: "Guardando…",
    error: "No se guardó",
  }[estado];
  return (
    <span
      aria-live="polite"
      className={`text-[13px] whitespace-nowrap ${estado === "error" ? "font-semibold text-blush-600" : "text-neutral-500"}`}
    >
      {texto}
    </span>
  );
}

const botonSecundario =
  "inline-flex h-9 items-center rounded-md border border-black/10 bg-white px-3 text-[13px] font-semibold whitespace-nowrap text-ink hover:bg-neutral-50";

function AccionesEncabezado({
  b,
  usuario,
  ruta,
  setRuta,
  abrir,
}: {
  b: Borrador;
  usuario: Usuario;
  ruta: string;
  setRuta: (r: string) => void;
  abrir: (p: Panel) => void;
}) {
  const [menu, setMenu] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <IndicadorGuardado estado={b.guardado} />
      {PAGINAS_EDITABLES.length > 1 && (
        <select
          aria-label="Página"
          value={ruta}
          onChange={(e) => setRuta(e.target.value)}
          className={botonSecundario}
        >
          {PAGINAS_EDITABLES.map((p) => (
            <option key={p.ruta} value={p.ruta}>
              {p.nombre}
            </option>
          ))}
        </select>
      )}
      <button
        type="button"
        className={botonSecundario}
        onClick={() => abrir("precios")}
      >
        Precios y promoción
      </button>
      <div className="relative">
        <button
          type="button"
          className={botonSecundario}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          Más ▾
        </button>
        {menu && (
          <div
            className="absolute right-0 z-50 mt-1 flex w-56 flex-col rounded-lg border border-black/10 bg-white p-1 shadow-lg"
            onMouseLeave={() => setMenu(false)}
          >
            {(
              [
                ["medios", "Fotos y videos"],
                ["historial", "Historial de versiones"],
              ] as const
            ).map(([p, t]) => (
              <button
                key={p}
                type="button"
                className="rounded-md px-3 py-2 text-left text-[14px] text-ink hover:bg-neutral-100"
                onClick={() => {
                  setMenu(false);
                  abrir(p);
                }}
              >
                {t}
              </button>
            ))}
            <a
              href={ruta}
              target="_blank"
              rel="noreferrer"
              className="rounded-md px-3 py-2 text-[14px] text-ink hover:bg-neutral-100"
            >
              Ver el sitio en línea ↗
            </a>
            <hr className="my-1 border-black/10" />
            <p className="px-3 pt-1 text-[12px] text-neutral-500">
              {usuario.nombre}
            </p>
            <button
              type="button"
              className="rounded-md px-3 py-2 text-left text-[14px] text-ink hover:bg-neutral-100"
              onClick={b.salir}
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
      <button
        type="button"
        disabled={b.publicando || !b.hayPendiente}
        onClick={b.publicar}
        className="inline-flex h-9 items-center rounded-md bg-ink px-4 text-[13px] font-semibold whitespace-nowrap text-white hover:bg-ink-soft disabled:cursor-not-allowed disabled:bg-ink/35"
      >
        {b.publicando
          ? "Publicando…"
          : b.hayPendiente
            ? "Publicar"
            : "Publicado"}
      </button>
    </div>
  );
}

function Aviso({ b }: { b: Borrador }) {
  if (!b.mensaje) return null;
  const ok = b.mensaje.tipo === "ok";
  return (
    <div
      role={ok ? "status" : "alert"}
      className={`fixed bottom-5 left-1/2 z-[900] flex w-[min(40rem,calc(100%-2rem))] -translate-x-1/2 items-start gap-3 rounded-xl px-5 py-3.5 text-[14px] shadow-xl ${ok ? "bg-ink text-white" : "bg-blush-50 text-blush-900 ring-1 ring-blush-200"}`}
    >
      <p className="flex-1">{b.mensaje.texto}</p>
      <button
        type="button"
        aria-label="Cerrar aviso"
        className="text-[18px] leading-none opacity-70 hover:opacity-100"
        onClick={() => b.setMensaje(null)}
      >
        ×
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Paneles encima del editor                                                  */
/* -------------------------------------------------------------------------- */

function PanelEncima({
  panel,
  b,
  cerrar,
}: {
  panel: Exclude<Panel, null>;
  b: Borrador;
  cerrar: () => void;
}) {
  const [seccion, setSeccion] = useState<string>("promo");
  const titulo = {
    precios: "Precios y promoción",
    medios: "Fotos y videos",
    historial: "Historial de versiones",
  }[panel];

  return (
    <div className="fixed inset-0 z-[800] flex flex-col bg-hueso text-ink">
      <header className="flex items-center gap-3 border-b border-linea bg-white px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={cerrar}
          className="rounded-md px-2 py-1 text-[14px] font-semibold text-ink/70 hover:bg-ink/5 hover:text-ink"
        >
          ← Volver al editor
        </button>
        <h1 className="flex-1 font-display text-[18px] font-medium">
          {titulo}
        </h1>
        <IndicadorGuardado estado={b.guardado} />
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:py-10">
          {panel === "precios" && (
            <div className="grid gap-6 lg:grid-cols-[17rem_1fr] lg:gap-10">
              <label className="flex flex-col gap-1 lg:hidden">
                <span className="text-[12px] font-semibold tracking-wide text-ink/50 uppercase">
                  Sección
                </span>
                <select
                  className="rounded-lg border border-linea bg-white px-3 py-3 text-[15px] font-semibold"
                  value={seccion}
                  onChange={(e) => setSeccion(e.target.value)}
                >
                  <option value="promo">Promoción de temporada</option>
                  {SECCIONES_PRECIOS.map((s) => (
                    <option key={s.clave} value={s.clave}>
                      {s.titulo}
                    </option>
                  ))}
                </select>
              </label>
              <nav
                className="hidden flex-col gap-1 lg:flex"
                aria-label="Secciones de precios"
              >
                {[
                  { clave: "promo", titulo: "Promoción de temporada" },
                  ...SECCIONES_PRECIOS,
                ].map((s) => (
                  <button
                    key={s.clave}
                    type="button"
                    onClick={() => setSeccion(s.clave)}
                    aria-current={seccion === s.clave ? "page" : undefined}
                    className={`rounded-lg px-3 py-2 text-left text-[14px] transition ${seccion === s.clave ? "bg-ink font-semibold text-white" : "text-ink/80 hover:bg-ink/5"}`}
                  >
                    {s.titulo}
                  </button>
                ))}
              </nav>
              <main
                key={`${seccion}-${b.revision}`}
                className="max-w-3xl min-w-0"
              >
                {seccion === "promo" ? (
                  <EditorPromo borrador={b.borrador} alCambiar={b.cambiar} />
                ) : (
                  <EditorSeccion
                    seccion={SECCIONES_PRECIOS.find(
                      (s) => s.clave === seccion,
                    )!}
                    borrador={b.borrador}
                    alCambiar={b.cambiar}
                  />
                )}
                <p className="mt-8 rounded-lg bg-morado-50 px-4 py-3 text-[14px] text-morado-700">
                  Los precios se ven en el sitio al publicar. En el editor
                  visual se muestran los precios publicados.
                </p>
              </main>
            </div>
          )}
          {panel === "medios" && (
            <div className="max-w-5xl">
              <Medios />
            </div>
          )}
          {panel === "historial" && (
            <div className="max-w-3xl">
              <Historial
                alRestaurar={async (id) => {
                  await b.restaurar(id);
                  cerrar();
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
