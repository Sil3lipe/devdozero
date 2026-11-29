import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

const KEY = "devdozero:aviso-lgpd";

export function AvisoPrivacidade() {
  const [ver, setVer] = useState(false);
  useEffect(() => setVer(!localStorage.getItem(KEY)), []);
  if (!ver) return null;
  return (
    <div className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-lg rounded-xl border bg-card p-4 text-sm shadow-lg">
      <p>Usamos apenas armazenamento essencial para salvar seu progresso e manter você conectado. Sem anúncios nem rastreadores. <Link to="/privacidade" className="underline">Saiba mais</Link>.</p>
      <button onClick={() => { localStorage.setItem(KEY, new Date().toISOString()); setVer(false); }} className="mt-3 rounded-md bg-primary px-4 py-2 text-xs font-medium text-primary-foreground">Entendi</button>
    </div>
  );
}
