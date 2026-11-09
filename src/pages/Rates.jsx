import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  ChevronDown,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  createRateAlert,
  deleteRateAlert,
  getRateAlerts,
  getRateHistory,
  getRates,
  rearmRateAlert,
} from "../services/api";

const NAMES = {
  USD: "US Dollar",
  GBP: "British Pound",
  EUR: "Euro",
  CNY: "Chinese Yuan",
  CAD: "Canadian Dollar",
  AED: "UAE Dirham",
  GHS: "Ghana Cedi",
  ZAR: "South African Rand",
};

const RANGES = [
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
];

function dayLabel(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });
}

function naira(value) {
  return `₦${Number(value).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function Change({ value }) {
  if (value === null || value === undefined) {
    return (
      <span className="rate-change flat">
        <Minus size={14} /> New
      </span>
    );
  }

  if (value === 0) {
    return (
      <span className="rate-change flat">
        <Minus size={14} /> 0%
      </span>
    );
  }

  const up = value > 0;

  return (
    <span className={`rate-change ${up ? "up" : "down"}`}>
      {up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
      {Math.abs(value)}%
    </span>
  );
}

function RateAlerts({ rates }) {
  const [state, setState] = useState(null);
  const [needLogin, setNeedLogin] = useState(false);
  const [currency, setCurrency] = useState("USD");
  const [direction, setDirection] = useState("above");
  const [target, setTarget] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    getRateAlerts()
      .then(setState)
      .catch((err) => {
        if (err.response?.status === 401) setNeedLogin(true);
      });

  useEffect(() => {
    load();
  }, []);

  const current = rates.find((item) => item.currency === currency);
  const targetNumber = parseFloat(target);
  const gap =
    current && targetNumber > 0
      ? ((targetNumber - current.ngn_per_unit) / current.ngn_per_unit) * 100
      : null;

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setSaving(true);

    try {
      await createRateAlert({ currency, direction, target: Number(target) });
      setTarget("");
      await load();
    } catch (err) {
      setMessage(err.response?.data?.error || "Could not save the alert.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    await deleteRateAlert(id).catch(() => {});
    load();
  };

  const rearm = async (id) => {
    setMessage("");
    await rearmRateAlert(id).catch((err) =>
      setMessage(err.response?.data?.error || "Could not turn it on.")
    );
    load();
  };

  const head = (
    <div className="rate-alerts-head">
      <span className="rate-alerts-icon">
        <Bell size={20} />
      </span>
      <div>
        <h2>Rate alerts</h2>
        <p>Get an email when a currency crosses the number you choose.</p>
      </div>
    </div>
  );

  if (needLogin) {
    return (
      <section className="rate-convert rate-alerts" aria-label="Rate alerts">
        {head}
        <p className="rate-alert-empty">Log in to set rate alerts.</p>
      </section>
    );
  }

  if (!state) return null;

  return (
    <section className="rate-convert rate-alerts" aria-label="Rate alerts">
      {head}

      {!state.pro ? (
        <div className="rate-alert-locked">
          <Lock size={18} />
          <span>Rate alerts are a Pro feature. Upgrade to turn them on.</span>
        </div>
      ) : (
        <>
          <form className="rate-alert-form" onSubmit={submit}>
            <div className="rate-alert-select">
              <select
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                aria-label="Currency"
              >
                {rates.map((item) => (
                  <option key={item.currency} value={item.currency}>
                    {item.currency}
                  </option>
                ))}
              </select>
              <ChevronDown size={16} />
            </div>

            <div className="rate-range rate-alert-direction" role="group" aria-label="Direction">
              <button
                type="button"
                className={direction === "above" ? "on" : ""}
                onClick={() => setDirection("above")}
              >
                Rises above
              </button>
              <button
                type="button"
                className={direction === "below" ? "on" : ""}
                onClick={() => setDirection("below")}
              >
                Falls below
              </button>
            </div>

            <label className="rate-alert-amount">
              <span>₦</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="Amount"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                aria-label="Naira amount"
                required
              />
            </label>

            <button type="submit" className="rate-alert-add" disabled={saving}>
              <Plus size={16} />
              {saving ? "Saving..." : "Add alert"}
            </button>
          </form>

          <p className="rate-alert-hint">
            {current && <>{currency} is now {naira(current.ngn_per_unit)}. </>}
            {gap !== null && (
              <>
                You'll be emailed when it {direction === "above" ? "rises above" : "falls below"}{" "}
                {naira(targetNumber)} ({gap > 0 ? "+" : ""}
                {gap.toFixed(1)}% from now).{" "}
              </>
            )}
            Up to {state.limit} alerts.
          </p>

          {message && <p className="rates-note rates-error">{message}</p>}

          {state.alerts.length === 0 ? (
            <p className="rate-alert-empty">No alerts yet. Add your first one above.</p>
          ) : (
            <ul className="rate-alert-list">
              {state.alerts.map((alert) => (
                <li key={alert.id}>
                  <span className="rate-alert-badge">{alert.currency}</span>

                  <div className="rate-alert-info">
                    <strong>
                      {alert.direction === "above" ? "Rises above" : "Falls below"}{" "}
                      {naira(alert.target)}
                    </strong>
                    <span className={`rate-alert-pill ${alert.active ? "waiting" : "sent"}`}>
                      {alert.active
                        ? "Waiting"
                        : `Sent ${new Date(alert.triggered_at).toLocaleDateString("en-NG", {
                            day: "numeric",
                            month: "short",
                          })}`}
                    </span>
                  </div>

                  <div className="rate-alert-actions">
                    {!alert.active && (
                      <button
                        type="button"
                        className="rate-alert-icon-btn"
                        onClick={() => rearm(alert.id)}
                        title="Turn on again"
                        aria-label="Turn on again"
                      >
                        <RotateCcw size={16} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="rate-alert-icon-btn danger"
                      onClick={() => remove(alert.id)}
                      title="Delete alert"
                      aria-label="Delete alert"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

function Rates() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("1");
  const [code, setCode] = useState("USD");
  const [days, setDays] = useState(30);
  const [history, setHistory] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    let active = true;

    setHistoryLoading(true);

    getRateHistory(code, days)
      .then((result) => {
        if (active) setHistory(result);
      })
      .catch(() => {
        if (active) setHistory(null);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [code, days]);

  const points = (history?.points || []).map((point) => ({
    label: dayLabel(point.date),
    value: point.ngn_per_unit,
  }));

  const values = points.map((point) => point.value);
  const spread = values.length ? Math.max(...values) - Math.min(...values) : 0;
  const pad = spread ? spread * 0.2 : (values[0] || 1) * 0.01;
  const yDomain = values.length
    ? [Math.min(...values) - pad, Math.max(...values) + pad]
    : ["auto", "auto"];

  useEffect(() => {
    let active = true;

    getRates()
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setError("Could not load rates. Please try again shortly.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const rates = data?.rates || [];

  const converted = useMemo(() => {
    const rate = rates.find((item) => item.currency === code);
    const number = parseFloat(amount);

    if (!rate || Number.isNaN(number) || number < 0) return null;

    return number * rate.ngn_per_unit;
  }, [rates, code, amount]);

  return (
    <div className="rates-page">
      <div className="rates-head">
        <h1>Currency rates</h1>
        <p>
          Market rate in naira for one unit of each currency.
          {data?.date && ` Updated ${data.date}.`}
        </p>
      </div>

      {loading && <p className="rates-note">Loading rates...</p>}
      {error && <p className="rates-note rates-error">{error}</p>}

      {!loading && !error && rates.length === 0 && (
        <p className="rates-note">No rates yet. Check back soon.</p>
      )}

      {rates.length > 0 && (
        <>
          <div className="rates-grid">
            {rates.map((item) => (
              <button
                type="button"
                key={item.currency}
                className={`rate-card ${code === item.currency ? "selected" : ""}`}
                onClick={() => setCode(item.currency)}
              >
                <span className="rate-code">{item.currency}</span>
                <span className="rate-name">{NAMES[item.currency]}</span>
                <span className="rate-value">{naira(item.ngn_per_unit)}</span>
                <Change value={item.change_percent} />
              </button>
            ))}
          </div>

          <section className="rate-convert" aria-label="Converter">
            <h2>Quick converter</h2>

            <div className="rate-convert-row">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                aria-label="Amount"
              />

              <select
                value={code}
                onChange={(event) => setCode(event.target.value)}
                aria-label="Currency"
              >
                {rates.map((item) => (
                  <option key={item.currency} value={item.currency}>
                    {item.currency}
                  </option>
                ))}
              </select>

              <span className="rate-convert-result">
                = {converted === null ? "-" : naira(converted)}
              </span>
            </div>
          </section>

          <section className="rate-history" aria-label="Rate history">
            <div className="rate-history-head">
              <h2>{code} history</h2>

              <div className="rate-range">
                {RANGES.map((range) => (
                  <button
                    type="button"
                    key={range.days}
                    className={days === range.days ? "on" : ""}
                    onClick={() => setDays(range.days)}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            {historyLoading ? (
              <p className="rates-note">Loading history...</p>
            ) : points.length < 2 ? (
              <p className="rates-note">
                History is still building. Rates are saved once a day, so the
                chart fills in over the next few days.
              </p>
            ) : (
              <>
                <div className="rate-stats">
                  <div>
                    <span>Highest</span>
                    <strong>{naira(history.summary.high)}</strong>
                  </div>
                  <div>
                    <span>Lowest</span>
                    <strong>{naira(history.summary.low)}</strong>
                  </div>
                  <div>
                    <span>Change</span>
                    <strong>
                      {history.summary.change_percent > 0 ? "+" : ""}
                      {history.summary.change_percent}%
                    </strong>
                  </div>
                </div>

                <div className="rate-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={points}
                      margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="rgba(128,128,128,0.25)"
                      />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis
                        domain={yDomain}
                        tick={{ fontSize: 11 }}
                        width={64}
                        tickFormatter={(value) => Math.round(value).toLocaleString("en-NG")}
                      />
                      <Tooltip
                        formatter={(value) => [naira(value), `${code} in naira`]}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#5C3AED"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: "#5C3AED" }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </section>
          <RateAlerts rates={rates} />

          <p className="rates-credit">
            These are market rates, not street or bank rates.{" "}
            <a href={data.credit_url} target="_blank" rel="noopener noreferrer">
              {data.credit}
            </a>
          </p>
        </>
      )}
    </div>
  );
}

export default Rates;