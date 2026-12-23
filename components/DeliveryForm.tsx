"use client";

import { useState } from "react";
import { deleteDelivery, saveDelivery, type Delivery } from "@/lib/db";

type Props = {
  initial: Delivery | null;
  onClose: () => void;
};

/** Lo que se guarda: "@usuario" (con o sin @ al tipearlo) o el link tal cual. */
export function socialValue(mode: "user" | "link", raw: string) {
  if (mode === "link") return raw.trim();
  const handle = raw.trim().replace(/^@+/, "").replace(/\s+/g, "");
  return handle ? `@${handle}` : "";
}

export default function DeliveryForm({ initial, onClose }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  // "@usuario" va a Instagram; cualquier otra cosa se guarda como link
  const initialSocial = initial?.social ?? "";
  const [socialMode, setSocialMode] = useState<"user" | "link">(
    initialSocial && !initialSocial.startsWith("@") ? "link" : "user"
  );
  const [social, setSocial] = useState(
    initialSocial.startsWith("@") ? initialSocial.slice(1) : initialSocial
  );
  const [note, setNote] = useState(initial?.note ?? "");
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const openNoteModal = () => {
    setNoteDraft(note);
    setNoteOpen(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Poné el nombre del lugar.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await saveDelivery(initial?.id ?? null, name, phone, socialValue(socialMode, social), note);
      onClose();
    } catch {
      setError("No se pudo guardar. Revisá la conexión.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!initial) return;
    setSaving(true);
    try {
      await deleteDelivery(initial.id);
      onClose();
    } catch {
      setError("No se pudo eliminar. Revisá la conexión.");
      setSaving(false);
    }
  };

  return (
    <>
      <div className="drawer-backdrop" onClick={() => !saving && onClose()} />
      <div className="drawer" role="dialog" aria-label="Delivery">
        <div className="drawer-header">
          <h2 className="drawer-title">
            {initial ? "Editar delivery" : "Nuevo delivery"}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="delivery-name">
            Nombre del lugar
          </label>
          <div className="link-row" style={{ display: "flex", gap: "8px" }}>
            <input
              id="delivery-name"
              className="input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Pizzería Don Luigi"
              style={{ flex: 1 }}
            />
            <button
              type="button"
              className={`link-open${note ? " link-open--active" : ""}`}
              onClick={openNoteModal}
              aria-label="Agregar o editar nota"
              title="Agregar o editar nota"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </button>
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="delivery-phone">
            Número de teléfono (opcional)
          </label>
          <input
            id="delivery-phone"
            className="input"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Ej: 11 4444-5555"
          />
        </div>

        <div className="field">
          <span className="field-label">Red social (opcional)</span>
          <div className="social-mode" role="group" aria-label="Tipo de red social">
            <button
              type="button"
              className={`chip chip-btn${socialMode === "user" ? " chip--selected" : ""}`}
              aria-pressed={socialMode === "user"}
              onClick={() => {
                setSocialMode("user");
                setSocial((v) => v.replace(/^@+/, ""));
              }}
            >
              @ Instagram
            </button>
            <button
              type="button"
              className={`chip chip-btn${socialMode === "link" ? " chip--selected" : ""}`}
              aria-pressed={socialMode === "link"}
              onClick={() => setSocialMode("link")}
            >
              Link
            </button>
          </div>
          {socialMode === "user" ? (
            <label className="input input-prefix">
              <span aria-hidden="true">@</span>
              <input
                id="delivery-social"
                type="text"
                value={social}
                onChange={(e) => setSocial(e.target.value.replace(/^@+/, ""))}
                placeholder="usuario"
                autoCapitalize="none"
                autoCorrect="off"
                aria-label="Usuario de Instagram"
              />
            </label>
          ) : (
            <input
              id="delivery-social"
              className="input"
              type="url"
              value={social}
              onChange={(e) => setSocial(e.target.value)}
              placeholder="https://…"
              aria-label="Link de la red social"
            />
          )}
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="btn-row" style={{ marginTop: 24 }}>
          <button
            type="button"
            className="btn btn--accent btn--block"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? "Guardando…" : "Guardar"}
          </button>
        </div>

        {initial && (
          <button
            type="button"
            className="btn btn--danger btn--block"
            onClick={() => setConfirmOpen(true)}
            disabled={saving}
          >
            Eliminar delivery
          </button>
        )}
      </div>

      {confirmOpen && initial && (
        <div className="modal-backdrop" onClick={() => !saving && setConfirmOpen(false)}>
          <div
            className="modal"
            role="alertdialog"
            aria-modal="true"
            aria-label="Eliminar delivery"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="modal-title">¿Eliminar <u>{initial.name}</u>?</p>
            <p className="modal-text">Esta acción no se puede deshacer.</p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setConfirmOpen(false)}
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn--danger-solid"
                onClick={confirmDelete}
                disabled={saving}
              >
                {saving ? "Eliminando…" : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {noteOpen && (
        <div className="modal-backdrop" onClick={() => setNoteOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Nota del delivery"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="modal-title">Nota del delivery</p>
            <p className="modal-text">Se muestra en la lista. Opcional.</p>
            <input
              className="input"
              type="text"
              placeholder="Ej: pedir la grande de muzza"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setNote(noteDraft.trim());
                  setNoteOpen(false);
                }
              }}
            />
            <div className="modal-actions" style={{ marginTop: 14 }}>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  setNote("");
                  setNoteOpen(false);
                }}
              >
                Eliminar
              </button>
              <button
                type="button"
                className="btn btn--accent"
                onClick={() => {
                  setNote(noteDraft.trim());
                  setNoteOpen(false);
                }}
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
