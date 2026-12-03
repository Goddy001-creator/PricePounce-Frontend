import { useCallback, useEffect, useState } from "react";

import { actOnStore, getAdminStores } from "../../services/api";

const PLATFORM = {
  shopify: "Shopify",
  woocommerce: "WooCommerce",
  other: "Other",
};

const STATUS_LABEL = {
  unverified: "Not confirmed",
  pending: "Needs review",
  approved: "Listed",
  rejected: "Rejected",
  removed: "Removed",
};

const VIEWS = [
  { key: "pending", label: "Needs review", statuses: ["pending"] },
  { key: "approved", label: "Listed", statuses: ["approved"] },
  { key: "unverified", label: "Not confirmed", statuses: ["unverified"] },
  { key: "closed", label: "Closed", statuses: ["rejected", "removed"] },
];

function AdminStores() {
  const [view, setView] = useState("pending");
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAdminStores();
      setStores(result.stores);
    } catch (err) {
      setError(err.response?.data?.error || "Could not load stores.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(store, action) {
    if (
      action === "remove" &&
      !window.confirm(
        `Remove ${store.store_name} and delete all its products from PricePounce?`
      )
    ) {
      return;
    }

    setBusyId(store.id);
    setError("");

    try {
      await actOnStore(store.id, action);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || "Action failed.");
    } finally {
      setBusyId(null);
    }
  }

  const current = VIEWS.find((item) => item.key === view);
  const shown = stores.filter((store) => current.statuses.includes(store.status));

  const count = (item) =>
    stores.filter((store) => item.statuses.includes(store.status)).length;

  return (
    <div className="mod-wrap">
      <div className="segmented mod-switch">
        {VIEWS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={view === item.key ? "active" : ""}
            onClick={() => setView(item.key)}
          >
            {item.label} ({count(item)})
          </button>
        ))}
      </div>

      {error && <p className="mod-error">{error}</p>}
      {loading && <div className="loading-state">Loading stores...</div>}

      {!loading && shown.length === 0 && (
        <div className="content-card mod-empty">
          {view === "pending"
            ? "No stores waiting for review."
            : "Nothing here yet."}
        </div>
      )}

      {!loading &&
        shown.map((store) => {
          const approved = store.status === "approved";
          const bad = store.status === "rejected" || store.status === "removed";

          return (
            <div className="content-card mod-card" key={store.id}>
              <div className="mod-top">
                <span className="mod-type">{PLATFORM[store.platform]}</span>
                <span className={`mod-state ${bad ? "hidden" : "shown"}`}>
                  {STATUS_LABEL[store.status]}
                </span>
                <span className={`mod-reason ${store.domain_match ? "" : "warn"}`}>
                  {store.domain_match
                    ? "Email matches website"
                    : "Email differs from website"}
                </span>
              </div>

              <div className="mod-content">
                <strong>{store.store_name}</strong>
                <div>
                  <a
                    href={`https://${store.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mod-view"
                  >
                    {store.domain}
                  </a>
                </div>
                <div className="mod-author">
                  {store.contact_name} · {store.email}
                  {store.phone ? ` · ${store.phone}` : ""} · sent{" "}
                  {new Date(store.created_at).toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
                {store.import_note && (
                  <div className="mod-author">Import: {store.import_note}</div>
                )}
              </div>

              <div className="mod-actions">
                {(store.status === "pending" || store.status === "rejected") && (
                  <button
                    type="button"
                    className="primary-button"
                    disabled={busyId === store.id}
                    onClick={() => act(store, "approve")}
                  >
                    Approve
                  </button>
                )}

                {store.status === "pending" && (
                  <button
                    type="button"
                    className="secondary-button"
                    disabled={busyId === store.id}
                    onClick={() => act(store, "reject")}
                  >
                    Reject
                  </button>
                )}

                {approved && (
                  <button
                    type="button"
                    className="secondary-button"
                    disabled={busyId === store.id}
                    onClick={() => act(store, "remove")}
                  >
                    Remove and delete products
                  </button>
                )}

                {store.status === "unverified" && (
                  <span className="mod-hint">
                    Waiting for the owner to confirm their email.
                  </span>
                )}
              </div>
            </div>
          );
        })}
    </div>
  );
}

export default AdminStores;