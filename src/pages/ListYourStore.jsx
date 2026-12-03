import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BellRing,
  Check,
  ExternalLink,
  Mail,
  Send,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";

import { LEGAL } from "../config/legal";
import { submitStore } from "../services/api";

const PLATFORMS = [
  { value: "shopify", label: "Shopify" },
  { value: "woocommerce", label: "WooCommerce" },
  { value: "other", label: "Something else" },
];

const BENEFITS = [
  {
    icon: Store,
    title: "Free to list",
    text: "Put your products in front of shoppers who compare prices before they buy.",
  },
  {
    icon: BellRing,
    title: "Price-drop alerts",
    text: "Shoppers follow your products and get an alert when a price drops.",
  },
  {
    icon: ExternalLink,
    title: "Every click goes to you",
    text: "Each product links back to your own website. Customers buy from you.",
  },
  {
    icon: ShieldCheck,
    title: "You stay in control",
    text: "Ask us to remove your store at any time and we will, the same day.",
  },
];

const STEPS = [
  { title: "Tell us about your store", text: "Fill in the short form below." },
  { title: "Confirm by email", text: "We send you a link to confirm the request is really from you." },
  { title: "We review and list it", text: "We check every store by hand, then show your products." },
];

const EMPTY = {
  store_name: "",
  website: "",
  contact_name: "",
  email: "",
  phone: "",
  platform: "shopify",
  consent: false,
  company_site: "",
};

export default function ListYourStore() {
  const [params] = useSearchParams();
  const verified = params.get("verified");

  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `List your store | ${LEGAL.brand}`;
  }, []);

  const set = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.consent) {
      setError("Please tick the box to confirm you are allowed to list this store.");
      return;
    }

    setStatus("sending");

    try {
      await submitStore(form);
      setStatus("done");
      window.scrollTo(0, 0);
    } catch (err) {
      setStatus("idle");
      setError(
        err.response?.status === 429
          ? "Too many attempts. Please try again in an hour."
          : err.response?.data?.error || "Something went wrong. Please try again."
      );
    }
  };

  return (
    <div className="ls-page">
      <header className="ls-header">
        <Link to="/" className="ls-brand">
          {LEGAL.brand}
        </Link>
        <Link to="/" className="ls-back">
          Back to home
        </Link>
      </header>

      <main className="ls-main">
        {verified === "1" && (
          <div className="ls-banner ok">
            <Check size={18} />
            <span>
              Thank you, your store is confirmed. We will review it and be in touch.
            </span>
          </div>
        )}

        {verified === "0" && (
          <div className="ls-banner bad">
            <X size={18} />
            <span>
              That confirmation link is invalid or has expired. Please submit your
              store again below.
            </span>
          </div>
        )}

        <section className="ls-hero">
          <span className="ls-badge">For Nigerian online stores</span>
          <h1>Get your products in front of shoppers who track prices</h1>
          <p>
            List your store on {LEGAL.brand} for free. Shoppers follow your
            prices and get alerts when they drop, and every product links back
            to your website.
          </p>
          <a href="#list-form" className="ls-cta">
            List my store
          </a>
        </section>

        <section className="ls-benefits" aria-label="Benefits">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div className="ls-benefit" key={title}>
              <span className="ls-icon">
                <Icon size={20} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </section>

        <section className="ls-steps" aria-label="How it works">
          <h2>How it works</h2>
          <ol>
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="ls-step-no">{index + 1}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="ls-card" id="list-form">
          {status === "done" ? (
            <div className="ls-done">
              <span className="ls-done-icon">
                <Mail size={28} />
              </span>
              <h2>Check your email</h2>
              <p>
                We sent a confirmation link to <strong>{form.email}</strong>. Click
                it to confirm that this request is from you. After that, we review
                your store by hand.
              </p>
              <p className="ls-muted">
                Nothing in your inbox? Check your spam folder, or submit the form
                again.
              </p>
              <Link to="/" className="ls-cta">
                Back to home
              </Link>
            </div>
          ) : (
            <>
              <h2>List your store</h2>
              <p className="ls-muted">It takes about a minute. No payment needed.</p>

              <form className="ls-form" onSubmit={submit} noValidate>
                <div className="ls-field">
                  <label htmlFor="ls-store">Store name</label>
                  <input
                    id="ls-store"
                    value={form.store_name}
                    onChange={set("store_name")}
                    maxLength={120}
                    placeholder="Ade Fashion House"
                    required
                  />
                </div>

                <div className="ls-field">
                  <label htmlFor="ls-site">Store website</label>
                  <input
                    id="ls-site"
                    value={form.website}
                    onChange={set("website")}
                    placeholder="mystore.com.ng"
                    inputMode="url"
                    autoCapitalize="none"
                    required
                  />
                </div>

                <div className="ls-field">
                  <label htmlFor="ls-name">Your name</label>
                  <input
                    id="ls-name"
                    value={form.contact_name}
                    onChange={set("contact_name")}
                    maxLength={120}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="ls-field">
                  <label htmlFor="ls-email">Email address</label>
                  <input
                    id="ls-email"
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    autoComplete="email"
                    placeholder="you@mystore.com.ng"
                    required
                  />
                </div>

                <div className="ls-field">
                  <label htmlFor="ls-phone">
                    WhatsApp number <span className="ls-optional">(optional)</span>
                  </label>
                  <input
                    id="ls-phone"
                    value={form.phone}
                    onChange={set("phone")}
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={40}
                  />
                </div>

                <div className="ls-field">
                  <span className="ls-label">Your store runs on</span>
                  <div className="ls-segment" role="group" aria-label="Platform">
                    {PLATFORMS.map((item) => (
                      <button
                        type="button"
                        key={item.value}
                        className={form.platform === item.value ? "on" : ""}
                        onClick={() => setForm((c) => ({ ...c, platform: item.value }))}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hidden field. People never see it; spam bots fill it in. */}
                <div className="ls-trap" aria-hidden="true">
                  <label htmlFor="ls-trap">Leave this empty</label>
                  <input
                    id="ls-trap"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.company_site}
                    onChange={set("company_site")}
                  />
                </div>

                <label className="ls-consent">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(event) =>
                      setForm((c) => ({ ...c, consent: event.target.checked }))
                    }
                  />
                  <span className="ls-checkbox">
                    <Check size={14} />
                  </span>
                  <span>
                    I own this store, or I am allowed to list it. I agree that{" "}
                    {LEGAL.brand} may read the public product list on this website
                    (names, prices, images and availability) and show it with a link
                    back to my store. I can ask for my store to be removed at any
                    time.
                  </span>
                </label>

                {error && <p className="ls-error">{error}</p>}

                <button type="submit" className="ls-submit" disabled={status === "sending"}>
                  <Send size={16} />
                  {status === "sending" ? "Sending..." : "Submit my store"}
                </button>
              </form>
            </>
          )}
        </section>

        <section className="ls-fine">
          <h3>What we show, and what we don't</h3>
          <p>
            We show only what is already public on your website: product name,
            price, image and availability. We read your public product list slowly,
            about once a day, and we never touch customer data, orders or payments.
            {" "}
            {LEGAL.brand} is independent and is not affiliated with your store.
            Questions or removal requests:{" "}
            <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
          </p>
        </section>
      </main>

      <footer className="ls-footer">
        © {new Date().getFullYear()} {LEGAL.brand}
      </footer>
    </div>
  );
}