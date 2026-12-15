import { fmtDate } from "./App";

export default function EventDetail({ event, session, registered, onToggle, onClose }) {
  if (!event) return <p className="sl">Touchez un marqueur ou une collecte pour voir le détail.</p>;
  const manque = event.nb_inscrits < event.nb_min;
  return (
    <div className="card" aria-live="polite">
      <div className="row">
        <h2>{event.titre}</h2>
        <button className="alt" onClick={onClose} aria-label="Fermer le détail">✕</button>
      </div>
      <p className="sl">{fmtDate(event.date_collecte, event.heure_rdv)}</p>
      <p><b>Point de rendez-vous :</b> {event.lieu}</p>
      <p><b>Difficulté :</b> {event.difficulte}</p>
      <p>
        <b>{event.nb_inscrits}</b> inscrit{event.nb_inscrits > 1 ? "s" : ""} (minimum souhaité : {event.nb_min})
        {manque && <span className="tag"> besoin de monde</span>}
      </p>
      <button className={registered ? "alt" : ""} onClick={() => onToggle(event.id)}>
        {registered ? "Me désinscrire" : session ? "Je m’inscris" : "Se connecter pour s’inscrire"}
      </button>
    </div>
  );
}
