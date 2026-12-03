const JUMIA_LINK = "https://jforce.jumia.com.ng/s/Do6bpnJ";
const SUPPORT_EMAIL = "support@pricepounce.app";

const FEATURES = [
  {
    title: "Price history",
    text: "See how a product's price has moved over time, not just today's number.",
  },
  {
    title: "Deal insights",
    text: "Spot genuine bargains and know when a price is near its lowest.",
  },
  {
    title: "Price alerts",
    text: "Get an email when a product you're watching drops in price.",
  },
];

export default function ComingSoon() {
  return (
    <div className="coming-soon">
      <main className="coming-soon-main">
        <div className="coming-soon-brand">PricePounce</div>

        <h1>Smarter shopping in Nigeria is on its way.</h1>

        <p className="coming-soon-lead">
          PricePounce tracks prices on products from online stores in Nigeria,
          so you can see price history, spot real deals and never miss a drop.
        </p>

        <div className="coming-soon-grid">
          {FEATURES.map((feature) => (
            <div className="coming-soon-card" key={feature.title}>
              <h2>{feature.title}</h2>
              <p>{feature.text}</p>
            </div>
          ))}
        </div>

          <section className="coming-soon-partner" aria-label="Partner offer">
          <a
            href={JUMIA_LINK}
            target="_blank"
            rel="sponsored noopener noreferrer"
          >
            <img
              src="/partners/jumia-black-friday.jpg.gif"
              alt="Jumia Black Friday: shop now"
              loading="lazy"
            />
          </a>

          <p className="coming-soon-disclosure">
            Affiliate link: PricePounce may earn a commission if you buy through
            it, at no extra cost to you. PricePounce is independent and not
            endorsed by Jumia.
          </p>
        </section>

        <section className="cs-store">
          <p>Own an online store?</p>
          <a href="/list-your-store" className="cs-store-button">
            List your store on PricePounce
          </a>
        </section>

        <p className="coming-soon-contact">
          We're getting ready to launch. Questions?{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
        </p>
      </main>

      <footer className="coming-soon-footer">
        © {new Date().getFullYear()} PricePounce. An independent service, not
        affiliated with any store.
      </footer>
    </div>
  );
}