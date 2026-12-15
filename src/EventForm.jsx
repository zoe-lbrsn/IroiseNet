import { useState, useCallback } from "react";
import { supabase } from "./supabase";
import MapView from "./MapView";

// BONUS US2 : création d'une collecte (sans gestion des droits)
export default function EventForm({ onDone }) {
  const [pt, setPt] = useState(null);
  const [f, setF] = useState({ titre: "", lieu: "", date_collecte: "", heure_rdv: "14:00", nb_min: 5, difficulte: "Facile : accès plat" });
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const onPick = useCallback((p) => setPt(p), []);

  async function submit(e) {
    e.preventDefault();
    if (!pt) return setError("Touchez la carte pour placer le point de rendez-vous.");
    const { error } = await supabase.from("collectes").insert({ ...f, nb_min: +f.nb_min, lat: pt.lat, lng: pt.lng });
    if (error) setError(error.message);
    else onDone();
  }

  return (
    <form onSubmit={submit}>
      <h2>Créer une collecte</h2>
      <p className="sl">Touchez la carte pour placer le point de rendez-vous.</p>
      <MapView events={[]} pick onPick={onPick} />
      <div className="card">
        <p className="sl">{pt ? "Position choisie ✓" : "Aucune position"}</p>
        <label htmlFor="t">Intitulé</label><input id="t" required value={f.titre} onChange={set("titre")} />
        <label htmlFor="l">Lieu</label><input id="l" required value={f.lieu} onChange={set("lieu")} />
        <div className="g2">
          <div><label htmlFor="d">Date</label><input id="d" type="date" required value={f.date_collecte} onChange={set("date_collecte")} /></div>
          <div><label htmlFor="h">Heure de RDV</label><input id="h" type="time" required value={f.heure_rdv} onChange={set("heure_rdv")} /></div>
        </div>
        <div className="g2">
          <div><label htmlFor="n">Participants minimum</label><input id="n" type="number" min="1" value={f.nb_min} onChange={set("nb_min")} /></div>
          <div><label htmlFor="df">Difficulté</label>
            <select id="df" value={f.difficulte} onChange={set("difficulte")}>
              <option>Facile : accès plat</option>
              <option>Moyen : chemin côtier, déchets volumineux</option>
              <option>Difficile : accès escarpé</option>
            </select></div>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="row"><button>Publier la collecte</button><button type="button" className="alt" onClick={onDone}>Annuler</button></div>
      </div>
    </form>
  );
}
