import { useState } from "react";
import { supabase } from "./supabase";

export default function Auth({ onDone }) {
  const [mode, setMode] = useState("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fn = mode === "signup" ? supabase.auth.signUp : supabase.auth.signInWithPassword;
    const { error } = await fn.call(supabase.auth, { email, password });
    setBusy(false);
    if (error) setError(error.message);
    else onDone();
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>{mode === "signup" ? "Créer un compte" : "Se connecter"}</h2>
      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label htmlFor="pw">Mot de passe (6 caractères min.)</label>
      <input id="pw" type="password" required minLength={6} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="err" role="alert">{error}</p>}
      <div className="row">
        <button disabled={busy}>{mode === "signup" ? "Créer mon compte" : "Me connecter"}</button>
        <button type="button" className="alt" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
          {mode === "signup" ? "J’ai déjà un compte" : "Créer un compte"}
        </button>
        <button type="button" className="alt" onClick={onDone}>Retour</button>
      </div>
    </form>
  );
}
