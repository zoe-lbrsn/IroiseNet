import { useEffect, useState, useCallback } from "react";
import { supabase } from "./supabase";
import MapView from "./MapView";
import Auth from "./Auth";
import EventDetail from "./EventDetail";
import EventForm from "./EventForm";

export const fmtDate = (d, h) =>
  new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }) +
  (h ? " à " + h.slice(0, 5) : "");

export default function App() {
  const [session, setSession] = useState(null);
  const [events, setEvents] = useState([]);
  const [mine, setMine] = useState(new Set());
  const [selectedId, setSelectedId] = useState(null);
  const [view, setView] = useState("home"); // home | auth | create
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from("collectes_avec_inscrits")
      .select("*")
      .gte("date_collecte", today)
      .order("date_collecte")
      .order("heure_rdv");
    if (error) return setError(error.message);
    setEvents(data);
    if (session) {
      const { data: ins } = await supabase.from("inscriptions").select("collecte_id").eq("user_id", session.user.id);
      setMine(new Set((ins || []).map((i) => i.collecte_id)));
    } else setMine(new Set());
  }, [session]);

  useEffect(() => { load(); }, [load]);

  async function toggle(id) {
    if (!session) return setView("auth");
    const req = mine.has(id)
      ? supabase.from("inscriptions").delete().eq("collecte_id", id).eq("user_id", session.user.id)
      : supabase.from("inscriptions").insert({ collecte_id: id });
    const { error } = await req;
    if (error) setError(error.message);
    else load(); // le compteur d'inscrits se met à jour
  }

  const selected = events.find((e) => e.id === selectedId);

  return (
    <main>
      <header className="row">
        <div><h1>Iroise Net</h1><p className="sl">L’Iroise propre commence par nous.</p></div>
        {session
          ? <button className="alt" onClick={() => supabase.auth.signOut()}>Déconnexion</button>
          : <button className="alt" onClick={() => setView("auth")}>Se connecter</button>}
      </header>
      {error && <p className="err" role="alert">{error}</p>}

      {view === "auth" && <Auth onDone={() => setView("home")} />}
      {view === "create" && <EventForm onDone={() => { setView("home"); load(); }} />}
      {view === "home" && (
        <>
          <MapView events={events} selectedId={selectedId} onSelect={setSelectedId} />
          <EventDetail
            event={selected}
            session={session}
            registered={selected ? mine.has(selected.id) : false}
            onToggle={toggle}
            onClose={() => setSelectedId(null)}
          />
          <div className="row">
            <h2>Collectes à venir</h2>
            {session && <button onClick={() => setView("create")}>Créer une collecte</button>}
          </div>
          {events.length === 0 && <p className="sl">Aucune collecte à venir.</p>}
          {events.map((e) => (
            <button key={e.id} className={"card item" + (e.id === selectedId ? " sel" : "")} onClick={() => setSelectedId(e.id)}>
              <span className="row"><b>{e.titre}</b><span className="tag">{e.nb_inscrits} inscrits{mine.has(e.id) ? " · vous" : ""}</span></span>
              <span className="sl">{fmtDate(e.date_collecte, e.heure_rdv)} · {e.lieu}</span>
            </button>
          ))}
        </>
      )}
    </main>
  );
}
