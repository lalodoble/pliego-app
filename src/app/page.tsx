import Link from "next/link";

export default function HomePage() {
  return (
    <div className="landing">
      <div className="landing-bg" aria-hidden />
      <header className="landing-nav">
        <span className="landing-mark">Pliego</span>
        <Link href="/editor" className="landing-nav-cta">
          Abrir estudio
        </Link>
      </header>

      <main className="landing-hero">
        <p className="landing-brand">Pliego</p>
        <h1 className="landing-headline">
          Maquetación editorial
          <br />
          en el navegador
        </h1>
        <p className="landing-lede">
          Páginas, maestros, grillas tipográficas, estilos reutilizables y fotos
          que se mueven — producción gráfica sin instalar InDesign.
        </p>
        <div className="landing-actions">
          <Link href="/editor" className="landing-cta">
            Empezar a maquetar
          </Link>
          <Link href="/editor" className="landing-ghost">
            Ver revista demo
          </Link>
        </div>
      </main>

      <style>{`
        .landing {
          position: relative;
          min-height: 100dvh;
          overflow: hidden;
          color: #1a2228;
          background: #e8e2d6;
        }
        .landing-bg {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(105deg, rgba(232,226,214,0.92) 0%, rgba(232,226,214,0.72) 38%, rgba(232,226,214,0.2) 70%),
            url("https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=2000&q=80") right center/cover no-repeat;
          transform: scale(1.03);
          animation: landing-ken 20s ease-in-out infinite alternate;
        }
        .landing-nav {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.25rem 1.75rem;
        }
        .landing-mark {
          font-family: var(--font-display), Georgia, serif;
          font-size: 1.45rem;
          letter-spacing: -0.02em;
        }
        .landing-nav-cta {
          color: #1a2228;
          text-decoration: none;
          font-size: 0.8rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border-bottom: 1px solid rgba(26,34,40,0.35);
          padding-bottom: 0.15rem;
        }
        .landing-hero {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          min-height: calc(100dvh - 4.5rem);
          padding: 0 1.75rem 3.25rem;
          max-width: 40rem;
        }
        .landing-brand {
          margin: 0 0 0.65rem;
          font-family: var(--font-display), Georgia, serif;
          font-size: clamp(3.8rem, 11vw, 7rem);
          line-height: 0.88;
          letter-spacing: -0.045em;
          color: #1a2228;
          animation: landing-rise 0.9s ease both;
        }
        .landing-headline {
          margin: 0;
          font-family: var(--font-ui), sans-serif;
          font-weight: 500;
          font-size: clamp(1.15rem, 2.5vw, 1.5rem);
          line-height: 1.25;
          letter-spacing: -0.01em;
          max-width: 16ch;
          animation: landing-rise 0.9s ease 0.12s both;
        }
        .landing-lede {
          margin: 1rem 0 0;
          max-width: 32rem;
          font-size: 1rem;
          line-height: 1.55;
          color: #3a454d;
          animation: landing-rise 0.9s ease 0.22s both;
        }
        .landing-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem 1.1rem;
          margin-top: 1.75rem;
          animation: landing-rise 0.9s ease 0.32s both;
        }
        .landing-cta {
          display: inline-flex;
          align-items: center;
          background: #2f5d50;
          color: #f7f3ec;
          text-decoration: none;
          padding: 0.9rem 1.3rem;
          font-size: 0.95rem;
          font-weight: 600;
          transition: transform 0.25s ease, background 0.25s ease;
        }
        .landing-cta:hover {
          transform: translateY(-2px);
          background: #244a40;
        }
        .landing-ghost {
          display: inline-flex;
          align-items: center;
          color: #1a2228;
          text-decoration: none;
          padding: 0.9rem 0.15rem;
          font-size: 0.95rem;
          border-bottom: 1px solid rgba(26,34,40,0.3);
        }
        @keyframes landing-rise {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes landing-ken {
          from { transform: scale(1.03) translate3d(0,0,0); }
          to { transform: scale(1.08) translate3d(-1%, 0.5%, 0); }
        }
        @media (max-width: 720px) {
          .landing-bg {
            background:
              linear-gradient(180deg, rgba(232,226,214,0.88) 0%, rgba(232,226,214,0.55) 55%, rgba(232,226,214,0.35) 100%),
              url("https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1400&q=80") center/cover no-repeat;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .landing-bg, .landing-brand, .landing-headline, .landing-lede, .landing-actions {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
