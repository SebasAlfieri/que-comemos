"use client";

import { useEffect, useState } from "react";
import DeliveryForm from "@/components/DeliveryForm";
import {
  FacebookIcon,
  InstagramIcon,
  LinkIcon,
  PencilIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/ContactIcons";
import {
  phoneHref,
  socialHref,
  socialKind,
  whatsappHref,
  watchDeliveries,
  type Delivery,
} from "@/lib/db";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toLocaleUpperCase())
    .join("");
}

const SOCIAL_LABEL = { instagram: "Instagram", facebook: "Facebook", link: "Abrir link" };

function SocialIcon({ social, size }: { social: string; size?: number }) {
  const kind = socialKind(social);
  if (kind === "instagram") return <InstagramIcon size={size} />;
  if (kind === "facebook") return <FacebookIcon size={size} />;
  return <LinkIcon size={size} />;
}

export default function DeliveryPage() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Delivery | null>(null);
  const [detail, setDetail] = useState<Delivery | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [callTarget, setCallTarget] = useState<Delivery | null>(null);

  useEffect(
    () =>
      watchDeliveries(
        (items) => {
          setDeliveries(items);
          setLoading(false);
        },
        () => {
          setError(true);
          setLoading(false);
        }
      ),
    []
  );

  const openForm = (delivery: Delivery | null) => {
    setDetail(null);
    setEditing(delivery);
    setFormOpen(true);
  };

  const copy = async (field: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(field);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* sin permiso de portapapeles: no pasa nada */
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" aria-hidden="true" />
        Cargando deliveries…
      </div>
    );
  }

  const actionCount = detail
    ? (detail.phone ? 2 : 0) + (detail.social ? 1 : 0)
    : 0;

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Delivery 🛵</h1>
        <p className="page-subtitle">Los lugares a los que siempre pedimos.</p>
      </header>

      <button
        type="button"
        className="btn btn--accent btn--block"
        style={{ margin: "16px 0" }}
        onClick={() => openForm(null)}
      >
        + Nuevo delivery
      </button>

      {error && (
        <div className="error-box">
          <p className="error-box-title">⚠️ Sin conexión a la base</p>
          <p>Revisá que las reglas de Firestore permitan la colección deliveries.</p>
        </div>
      )}

      {deliveries.length === 0 && !error ? (
        <div className="empty">
          <span className="empty-icon">🛵</span>
          <p className="empty-title">Todavía no hay deliveries</p>
          <p>Cargá los lugares a los que suelen pedir.</p>
        </div>
      ) : (
        deliveries.map((d) => (
          <article
            key={d.id}
            className="list-item list-item--open delivery-row"
            onClick={() => setDetail(d)}
          >
            <div className="list-item-main">
              <div className="delivery-name">{d.name}</div>
              {d.note && <span className="dish-note">{d.note}</span>}
            </div>
            {(d.phone || d.social) && (
              <div className="delivery-actions" onClick={(e) => e.stopPropagation()}>
                {d.phone && (
                  <button
                    type="button"
                    className="contact-btn"
                    onClick={() => setCallTarget(d)}
                    aria-label={`Llamar a ${d.name}`}
                    title="Llamar"
                  >
                    <PhoneIcon size={17} />
                  </button>
                )}
                {d.social && (
                  <a
                    className="contact-btn"
                    href={socialHref(d.social)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Red social de ${d.name}`}
                    title={d.social}
                  >
                    <SocialIcon social={d.social} size={17} />
                  </a>
                )}
                {d.phone && (
                  <a
                    className="contact-btn contact-btn--wsp"
                    href={whatsappHref(d.phone)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`WhatsApp a ${d.name}`}
                    title="WhatsApp"
                  >
                    <WhatsAppIcon size={18} />
                  </a>
                )}
              </div>
            )}
          </article>
        ))
      )}

      {detail && (
        <>
          <div className="drawer-backdrop" onClick={() => setDetail(null)} />
          <div className="drawer delivery-sheet" role="dialog" aria-label={detail.name}>
            <div className="delivery-sheet-head">
              <div className="delivery-avatar" aria-hidden="true">
                {initials(detail.name)}
              </div>
              <div className="delivery-sheet-title">
                <h2 className="drawer-title">{detail.name}</h2>
                {detail.note && <span className="dish-note">{detail.note}</span>}
              </div>
              <button
                type="button"
                className="link-open delivery-edit"
                onClick={() => openForm(detail)}
                aria-label={`Editar ${detail.name}`}
                title="Editar"
              >
                <PencilIcon />
              </button>
            </div>

            {actionCount > 0 && (
              <div
                className="delivery-tiles"
                style={{ gridTemplateColumns: `repeat(${actionCount}, minmax(0, 1fr))` }}
              >
                {detail.phone && (
                  <button
                    type="button"
                    className="delivery-tile"
                    onClick={() => setCallTarget(detail)}
                  >
                    <PhoneIcon size={24} />
                    Llamar
                  </button>
                )}
                {detail.social && (
                  <a
                    className="delivery-tile"
                    href={socialHref(detail.social)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <SocialIcon social={detail.social} size={24} />
                    {SOCIAL_LABEL[socialKind(detail.social)]}
                  </a>
                )}
                {detail.phone && (
                  <a
                    className="delivery-tile delivery-tile--wsp"
                    href={whatsappHref(detail.phone)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <WhatsAppIcon size={24} />
                    WhatsApp
                  </a>
                )}
              </div>
            )}

            {actionCount > 0 && (
              <div className="delivery-data">
                {detail.phone && (
                  <div className="delivery-data-row">
                    <div className="delivery-data-text">
                      <span className="delivery-data-label">Teléfono</span>
                      <span className="delivery-data-value">{detail.phone}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => copy("phone", detail.phone)}
                    >
                      {copied === "phone" ? "Copiado ✓" : "Copiar"}
                    </button>
                  </div>
                )}
                {detail.social && (
                  <div className="delivery-data-row">
                    <div className="delivery-data-text">
                      <span className="delivery-data-label">Red social</span>
                      <span className="delivery-data-value">{detail.social}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => copy("social", detail.social)}
                    >
                      {copied === "social" ? "Copiado ✓" : "Copiar"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {callTarget && (
        <div className="modal-backdrop" onClick={() => setCallTarget(null)}>
          <div
            className="modal"
            role="alertdialog"
            aria-modal="true"
            aria-label={`Llamar a ${callTarget.name}`}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="modal-title">¿Llamar a <u>{callTarget.name}</u>?</p>
            <p className="modal-text">{callTarget.phone}</p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setCallTarget(null)}
              >
                Cancelar
              </button>
              <a
                className="btn btn--accent"
                href={phoneHref(callTarget.phone)}
                onClick={() => setCallTarget(null)}
              >
                Llamar
              </a>
            </div>
          </div>
        </div>
      )}

      {formOpen && (
        <DeliveryForm initial={editing} onClose={() => setFormOpen(false)} />
      )}
    </>
  );
}
