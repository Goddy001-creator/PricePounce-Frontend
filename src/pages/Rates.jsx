import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getRateHistory, getRates } from "../services/api";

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