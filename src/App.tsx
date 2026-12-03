import { useEffect, useRef, useState } from "react";

type Screen =
  | "home"
  | "functions"
  | "functionDetail"
  | "search"
  | "results"
  | "audiobookDetail"
  | "player"
  | "options"
  | "saved"
  | "savedFunctions"
  | "savedAudiobooks";

type FunctionItem = {
  id: number;
  date: string;
  time: string;
  title: string;
  text: string;
};

type Audiobook = {
  id: number;
  title: string;
  author: string;
  duration: number;
  description: string;
};

const functions: FunctionItem[] = [
  { id: 1, date: "10/12", time: "15 hs", title: "Cuentos de la selva", text: "Selección de relatos de Horacio Quiroga." },
  { id: 2, date: "12/12", time: "15 hs", title: "Martín Fierro", text: "Fragmentos del poema de José Hernández." },
  { id: 3, date: "17/12", time: "15 hs", title: "Poemas de Alfonsina", text: "Una lectura de poemas de Alfonsina Storni." },
  { id: 4, date: "19/12", time: "15 hs", title: "Azul", text: "Relatos y poemas de Rubén Darío." },
  { id: 5, date: "7/1", time: "15 hs", title: "Facundo", text: "Pasajes de la obra de Domingo F. Sarmiento." },
  { id: 6, date: "9/1", time: "15 hs", title: "María", text: "Fragmentos de la novela de Jorge Isaacs." },
];

const audiobooks: Audiobook[] = [
  { id: 1, title: "Cuentos de la selva", author: "Horacio Quiroga", duration: 48, description: "Ocho relatos en los que los animales y la selva misionera cuentan historias de solidaridad, riesgo y aventura." },
  { id: 2, title: "Martín Fierro", author: "José Hernández", duration: 132, description: "El poema narrativo que relata la vida, las injusticias y los viajes del gaucho Martín Fierro." },
  { id: 3, title: "Azul", author: "Rubén Darío", duration: 95, description: "Una colección de cuentos y poemas fundamental para el modernismo en lengua española." },
  { id: 4, title: "Poemas de Alfonsina", author: "Alfonsina Storni", duration: 62, description: "Una selección de poemas íntimos, directos y luminosos de Alfonsina Storni." },
  { id: 5, title: "Facundo", author: "Domingo F. Sarmiento", duration: 186, description: "Un recorrido por la historia argentina y el conflicto entre civilización y barbarie." },
  { id: 6, title: "María", author: "Jorge Isaacs", duration: 240, description: "Una historia de amor ambientada en los paisajes del valle del Cauca." },
  { id: 7, title: "Anaconda", author: "Horacio Quiroga", duration: 54, description: "Las víboras de la selva se organizan ante la llegada de los seres humanos." },
  { id: 8, title: "Los crepúsculos del jardín", author: "Leopoldo Lugones", duration: 78, description: "Poemas de paisaje, música y misterio de Leopoldo Lugones." },
];

function useLocalIds(key: string) {
  const [ids, setIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(ids)), [ids, key]);
  return [ids, setIds] as const;
}

function useItemsPerPage() {
  const calculate = () => {
    const root = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const available = window.innerHeight - root * 29;
    return Math.max(1, Math.min(3, Math.floor(available / (root * 7.6))));
  };
  const [count, setCount] = useState(3);
  useEffect(() => {
    const update = () => setCount(calculate());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return count;
}

function AppButton({
  children,
  onClick,
  variant = "secondary",
  ariaLabel,
  large = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  ariaLabel?: string;
  large?: boolean;
  disabled?: boolean;
}) {
  const navigationClass =
    children === "Volver"
      ? "control-back"
      : children === "Siguiente"
        ? "control-next"
        : children === "Anterior"
          ? "control-previous"
          : "";
  return (
    <button
      className={`app-button ${variant} ${large ? "large" : ""} ${navigationClass}`}
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

function Pagination({
  page,
  pages,
  setPage,
}: {
  page: number;
  pages: number;
  setPage: (page: number) => void;
}) {
  return (
    <>
      <div className="reserved-control">
        {page < pages - 1 && <AppButton variant="primary" onClick={() => setPage(page + 1)} ariaLabel={`Siguiente, página ${page + 2} de ${pages}`}>Siguiente</AppButton>}
      </div>
      <div className="reserved-control">
        {page > 0 && <AppButton onClick={() => setPage(page - 1)} ariaLabel={`Anterior, página ${page} de ${pages}`}>Anterior</AppButton>}
      </div>
    </>
  );
}

function NavIcon({ name }: { name: "home" | "calendar" | "audio" | "saved" }) {
  const paths = {
    home: <><path d="M4 12 12 5l8 7" /><path d="M6.5 10.5V21h11V10.5" /></>,
    calendar: <><rect x="4" y="5" width="16" height="15" rx="1" /><path d="M8 3v4M16 3v4M4 10h16M8 14h2M14 14h2" /></>,
    audio: <><path d="M5 13v-2a7 7 0 0 1 14 0v2" /><path d="M5 13H3v6h4v-6H5ZM19 13h2v6h-4v-6h2Z" /></>,
    saved: <path d="M6 4h12v17l-6-4-6 4V4Z" />,
  };
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [previous, setPrevious] = useState<Screen>("home");
  const [selectedFunction, setSelectedFunction] = useState(functions[0]);
  const [selectedBook, setSelectedBook] = useState(audiobooks[0]);
  const [functionPage, setFunctionPage] = useState(0);
  const [bookPage, setBookPage] = useState(0);
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("");
  const [savedFunctions, setSavedFunctions] = useLocalIds("saved-functions");
  const [savedBooks, setSavedBooks] = useLocalIds("saved-audiobooks");
  const [playingBook, setPlayingBook] = useState<Audiobook | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const perPage = useItemsPerPage();
  const speeds = [0.75, 1, 1.25, 1.5];

  const titleByScreen: Record<Screen, string> = {
    home: "otro ver",
    functions: "Funciones",
    functionDetail: selectedFunction.title,
    search: "Audiolibros",
    results: "Resultados",
    audiobookDetail: selectedBook.title,
    player: playingBook?.title || "Reproductor",
    options: "Más opciones",
    saved: "Mis guardados",
    savedFunctions: "Funciones guardadas",
    savedAudiobooks: "Audiolibros guardados",
  };

  useEffect(() => {
    document.documentElement.lang = "es-AR";
    titleRef.current?.focus();
  }, [screen, functionPage, bookPage]);

  useEffect(() => {
    if (!isPlaying || !playingBook) return;
    const timer = window.setInterval(() => {
      setElapsed((value) => Math.min(playingBook.duration * 60, value + speeds[speedIndex]));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying, playingBook, speedIndex]);

  const go = (next: Screen) => {
    setPrevious(screen);
    setScreen(next);
    setFunctionPage(0);
    setBookPage(0);
  };

  const announce = (message: string) => setStatus(message);

  const toggleFunction = () => {
    const saved = savedFunctions.includes(selectedFunction.id);
    setSavedFunctions(saved ? savedFunctions.filter((id) => id !== selectedFunction.id) : [...savedFunctions, selectedFunction.id]);
    announce(saved ? "Función quitada de guardados" : "Función guardada");
  };

  const toggleBook = () => {
    const saved = savedBooks.includes(selectedBook.id);
    setSavedBooks(saved ? savedBooks.filter((id) => id !== selectedBook.id) : [...savedBooks, selectedBook.id]);
    announce(saved ? "Audiolibro quitado de guardados" : "Audiolibro guardado");
  };

  const openFunction = (item: FunctionItem, from: Screen = "functions") => {
    setSelectedFunction(item);
    setPrevious(from);
    setScreen("functionDetail");
  };

  const openBook = (item: Audiobook, from: Screen = "results") => {
    setSelectedBook(item);
    setPrevious(from);
    setScreen("audiobookDetail");
  };

  const results = audiobooks.filter((book) =>
    `${book.title} ${book.author}`.toLocaleLowerCase("es-AR").includes(searchTerm.toLocaleLowerCase("es-AR")),
  );

  const runSearch = () => {
    setSearchTerm(query.trim());
    setBookPage(0);
    go("results");
    announce(`${audiobooks.filter((book) => `${book.title} ${book.author}`.toLocaleLowerCase("es-AR").includes(query.trim().toLocaleLowerCase("es-AR"))).length} resultados`);
  };

  const startVoiceSearch = () => {
    const SpeechRecognition = (window as typeof window & { webkitSpeechRecognition?: new () => { lang: string; start: () => void; onresult: (event: { results: { 0: { 0: { transcript: string } } }[] }) => void; onerror: () => void } }).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      announce("La búsqueda por voz no está disponible en este navegador");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "es-AR";
    recognition.onresult = (event) => {
      setQuery(event.results[0][0].transcript);
      announce(`Texto reconocido: ${event.results[0][0].transcript}`);
    };
    recognition.onerror = () => announce("No pudimos reconocer tu voz");
    recognition.start();
    announce("Escuchando");
  };

  const renderBookList = (items: Audiobook[], from: Screen) => {
    const itemsPerPage = from === "results" ? 3 : perPage;
    const pages = Math.max(1, Math.ceil(items.length / itemsPerPage));
    const page = Math.min(bookPage, pages - 1);
    const visible = items.slice(page * itemsPerPage, page * itemsPerPage + itemsPerPage);
    if (!items.length) return null;
    return (
      <>
        <p className="page-position" aria-live="polite">Página {page + 1} de {pages}</p>
        <ul className="station-list">
          {visible.map((book) => (
            <li key={book.id} className={savedBooks.includes(book.id) ? "saved" : ""}>
              <AppButton onClick={() => openBook(book, from)} ariaLabel={`Ver audiolibro: ${book.title}, de ${book.author}, ${book.duration} minutos`}>
                <strong>{book.title}</strong>
                <span>{book.author} · {book.duration} min{savedBooks.includes(book.id) ? " · Guardado" : ""}</span>
              </AppButton>
            </li>
          ))}
        </ul>
        <Pagination page={page} pages={pages} setPage={setBookPage} />
      </>
    );
  };

  const renderFunctionList = (items: FunctionItem[], from: Screen) => {
    const itemsPerPage = from === "functions" ? 3 : perPage;
    const pages = Math.max(1, Math.ceil(items.length / itemsPerPage));
    const page = Math.min(functionPage, pages - 1);
    const visible = items.slice(page * itemsPerPage, page * itemsPerPage + itemsPerPage);
    if (!items.length) return null;
    return (
      <>
        <p className="page-position" aria-live="polite">Página {page + 1} de {pages}</p>
        <ul className="station-list">
          {visible.map((item) => (
            <li key={item.id} className={savedFunctions.includes(item.id) ? "saved" : ""}>
              <AppButton onClick={() => openFunction(item, from)} ariaLabel={`Ver función: ${item.title}, ${item.date}, ${item.time}`}>
                <strong>{item.date}</strong>
                <span>{item.time} · {item.title}{savedFunctions.includes(item.id) ? " · Guardado" : ""}</span>
              </AppButton>
            </li>
          ))}
        </ul>
        <Pagination page={page} pages={pages} setPage={setFunctionPage} />
      </>
    );
  };

  const pageContent = () => {
    if (screen === "home") {
      return (
        <>
          <p className="intro pr-[1px] text-left pl-[16px] pt-0 pb-0">Lecturas al aire libre para escuchar, encontrarse y disfrutar.</p>
          <div className="actions">
            <AppButton variant={playingBook ? "secondary" : "primary"} onClick={() => go("functions")}>Funciones</AppButton>
            <AppButton onClick={() => go("search")}>Audiolibros</AppButton>
            <AppButton onClick={() => go("saved")}>Mis guardados</AppButton>
            {playingBook && <AppButton variant="primary" onClick={() => go("player")} ariaLabel={`Seguir escuchando: ${playingBook.title}`}>Seguir escuchando: {playingBook.title}</AppButton>}
          </div>
        </>
      );
    }

    if (screen === "functions") {
      return <>{renderFunctionList(functions, "functions")}<AppButton onClick={() => go("home")}>Volver</AppButton></>;
    }

    if (screen === "functionDetail") {
      const saved = savedFunctions.includes(selectedFunction.id);
      return (
        <>
          <div className="detail-copy">
            <p><strong>Texto</strong><br />{selectedFunction.text}</p>
            <p><strong>Fecha y hora</strong><br />{selectedFunction.date}, {selectedFunction.time}</p>
            <p><strong>Duración</strong><br />60 minutos</p>
          </div>
          <AppButton variant="primary" onClick={toggleFunction} ariaLabel={`${saved ? "Quitar de guardados" : "Guardar función"}: ${selectedFunction.title}, ${selectedFunction.date}`}>{saved ? "Quitar de guardados" : "Guardar función"}</AppButton>
          <AppButton onClick={() => setScreen(previous)}>Volver</AppButton>
        </>
      );
    }

    if (screen === "search") {
      return (
        <>
          <form className="search-form" onSubmit={(event) => { event.preventDefault(); runSearch(); }}>
            <label htmlFor="search">Buscar por título o autor</label>
            <input id="search" value={query} onChange={(event) => setQuery(event.target.value)} />
            <AppButton variant="primary">Buscar</AppButton>
          </form>
          <AppButton onClick={startVoiceSearch}>Buscar por voz</AppButton>
          <AppButton onClick={() => { setQuery(""); setSearchTerm(""); go("results"); announce(`${audiobooks.length} resultados`); }}>Ver todos los audiolibros</AppButton>
          <AppButton onClick={() => go("home")}>Volver</AppButton>
        </>
      );
    }

    if (screen === "results") {
      return (
        <>
          <p className="result-count" aria-live="polite">{results.length} resultados{searchTerm ? ` para “${searchTerm}”` : ""}</p>
          {results.length ? renderBookList(results, "results") : <p className="empty">No encontramos resultados para “{searchTerm}”.</p>}
          <AppButton onClick={() => go("home")}>Volver</AppButton>
        </>
      );
    }

    if (screen === "audiobookDetail") {
      const saved = savedBooks.includes(selectedBook.id);
      return (
        <>
          <div className="detail-copy">
            <p><strong>Autor</strong><br />{selectedBook.author}</p>
            <p><strong>Duración</strong><br />{selectedBook.duration} minutos</p>
            <p className="description">{selectedBook.description}</p>
          </div>
          <div className="actions audiobook-actions">
            <AppButton variant="primary" onClick={() => { setPlayingBook(selectedBook); setElapsed(0); setIsPlaying(true); go("player"); announce(`Reproduciendo ${selectedBook.title}`); }} ariaLabel={`Escuchar audiolibro: ${selectedBook.title}`}>Escuchar</AppButton>
            <AppButton onClick={toggleBook} ariaLabel={`${saved ? "Quitar de guardados" : "Guardar audiolibro"}: ${selectedBook.title}`}>{saved ? "Quitar de guardados" : "Guardar audiolibro"}</AppButton>
          </div>
          <AppButton onClick={() => setScreen(previous)}>Volver</AppButton>
        </>
      );
    }

    if (screen === "player" && playingBook) {
      return (
        <>
          <p className="player-meta">{playingBook.author}</p>
          <p className="elapsed">{Math.floor(elapsed / 60)} min de {playingBook.duration} min</p>
          <div
            className="audio-progress"
            role="progressbar"
            aria-label={`Progreso de ${playingBook.title}`}
            aria-valuemin={0}
            aria-valuemax={playingBook.duration * 60}
            aria-valuenow={Math.floor(elapsed)}
            aria-valuetext={`${Math.floor(elapsed / 60)} minutos de ${playingBook.duration} minutos`}
          >
            <span style={{ width: `${Math.min(100, (elapsed / (playingBook.duration * 60)) * 100)}%` }} />
          </div>
          <p className="playing-state">{isPlaying ? "Reproduciendo" : "Pausado"}</p>
          <div className="actions">
            <AppButton large variant="primary" onClick={() => { setIsPlaying(!isPlaying); announce(isPlaying ? "Reproducción pausada" : "Reproduciendo"); }}>{isPlaying ? "Pausar" : "Reproducir"}</AppButton>
            <AppButton onClick={() => { setElapsed(Math.max(0, elapsed - 15)); announce("Retrocedimos 15 segundos"); }}>Retroceder 15 segundos</AppButton>
            <AppButton onClick={() => { setElapsed(Math.min(playingBook.duration * 60, elapsed + 15)); announce("Adelantamos 15 segundos"); }}>Adelantar 15 segundos</AppButton>
            <AppButton onClick={() => go("options")}>Más opciones</AppButton>
            <AppButton onClick={() => go("home")}>Volver</AppButton>
          </div>
        </>
      );
    }

    if (screen === "options" && playingBook) {
      const saved = savedBooks.includes(playingBook.id);
      return (
        <div className="actions">
          <AppButton variant="primary" onClick={() => { const next = (speedIndex + 1) % speeds.length; setSpeedIndex(next); announce(`Velocidad ${speeds[next]}x`); }}>Velocidad: {speeds[speedIndex]}x</AppButton>
          <AppButton onClick={() => { setSelectedBook(playingBook); const isSaved = savedBooks.includes(playingBook.id); setSavedBooks(isSaved ? savedBooks.filter((id) => id !== playingBook.id) : [...savedBooks, playingBook.id]); announce(isSaved ? "Audiolibro quitado de guardados" : "Audiolibro guardado"); }}>{saved ? "Quitar de guardados" : "Guardar audiolibro"}</AppButton>
          <AppButton onClick={() => go("player")}>Volver al reproductor</AppButton>
        </div>
      );
    }

    if (screen === "saved") {
      return (
        <div className="actions">
          <AppButton variant="primary" onClick={() => go("savedFunctions")}>Funciones guardadas ({savedFunctions.length})</AppButton>
          <AppButton onClick={() => go("savedAudiobooks")}>Audiolibros guardados ({savedBooks.length})</AppButton>
          <AppButton onClick={() => go("home")}>Volver</AppButton>
        </div>
      );
    }

    if (screen === "savedFunctions") {
      const items = functions.filter((item) => savedFunctions.includes(item.id));
      return (
        <>
          {items.length ? renderFunctionList(items, "savedFunctions") : <><p className="empty">Todavía no guardaste funciones.</p><AppButton variant="primary" onClick={() => go("functions")}>Ir a Funciones</AppButton></>}
          <AppButton onClick={() => go("saved")}>Volver</AppButton>
        </>
      );
    }

    const items = audiobooks.filter((item) => savedBooks.includes(item.id));
    return (
      <>
        {items.length ? renderBookList(items, "savedAudiobooks") : <><p className="empty">Todavía no guardaste audiolibros.</p><AppButton variant="primary" onClick={() => go("search")}>Ir a Audiolibros</AppButton></>}
        <AppButton onClick={() => go("saved")}>Volver</AppButton>
      </>
    );
  };

  return (
    <div className="app-shell">
      <div className="route-line" aria-hidden="true" />
      <main className={screen === "home" ? "home-screen" : ""}>
        <header className="screen-heading">
          <h1 className="pl-[14px] opacity-[1] bg-[rgba(255,_255,_255,_0)]" ref={titleRef} tabIndex={-1}>
            {screen === "home" ? (
              <img className="app-logo" src="/assets/otro-ver-logo.svg" width="146" height="27" alt="Otro ver" />
            ) : titleByScreen[screen]}
          </h1>
        </header>
        <section className="screen-body">{pageContent()}</section>
      </main>
      <p className="status-line" role="status" aria-live="polite" aria-atomic="true">{status}</p>
      <nav className="bottom-nav" aria-label="Navegación principal">
        <button className={screen === "home" ? "active" : ""} onClick={() => go("home")} aria-current={screen === "home" ? "page" : undefined} aria-label="Inicio">
          <NavIcon name="home" />
        </button>
        <button className={screen === "functions" || screen === "functionDetail" ? "active" : ""} onClick={() => go("functions")} aria-current={screen === "functions" || screen === "functionDetail" ? "page" : undefined} aria-label="Funciones">
          <NavIcon name="calendar" />
        </button>
        <button className={["search", "results", "audiobookDetail", "player", "options"].includes(screen) ? "active" : ""} onClick={() => go("search")} aria-current={["search", "results", "audiobookDetail", "player", "options"].includes(screen) ? "page" : undefined} aria-label="Audiolibros">
          <NavIcon name="audio" />
        </button>
        <button className={["saved", "savedFunctions", "savedAudiobooks"].includes(screen) ? "active" : ""} onClick={() => go("saved")} aria-current={["saved", "savedFunctions", "savedAudiobooks"].includes(screen) ? "page" : undefined} aria-label="Guardados">
          <NavIcon name="saved" />
        </button>
      </nav>
    </div>
  );
}
