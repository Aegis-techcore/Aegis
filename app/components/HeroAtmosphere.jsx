import FluxField from "./FluxField";

/** Decorative light, backdrop motion and a short first-paint introduction. */
export default function HeroAtmosphere() {
  return (
    <div className="hero-atmosphere" aria-hidden="true">
      <div className="hero-atmosphere__grid" />
      <div className="hero-atmosphere__light hero-atmosphere__light--one" />
      <div className="hero-atmosphere__light hero-atmosphere__light--two" />
      <div className="hero-atmosphere__ribbon hero-atmosphere__ribbon--first" />
      <div className="hero-atmosphere__ribbon hero-atmosphere__ribbon--second" />
      <div className="hero-atmosphere__beam" />
      <div className="hero-atmosphere__intro" />
    </div>
  );
}

export function HeroOrbit() {
  return (
    <div className="hero-orbit" aria-hidden="true">
      <div className="hero-orbit__halo" />
      <FluxField />
      <div className="hero-orbit__ring hero-orbit__ring--outer"><i /><i /></div>
      <div className="hero-orbit__ring hero-orbit__ring--middle"><i /></div>
      <div className="hero-orbit__ring hero-orbit__ring--inner"><i /></div>
      <div className="hero-orbit__scan" />
      <div className="hero-orbit__axis hero-orbit__axis--horizontal" />
      <div className="hero-orbit__axis hero-orbit__axis--vertical" />
    </div>
  );
}

export function SectionAtmosphere({ variant = "benefits" }) {
  return <div aria-hidden="true" className={`section-atmosphere section-atmosphere--${variant}`}><i /><i /><i /></div>;
}
