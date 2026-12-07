import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="cs cs-404" data-formation="3" data-dim="0.6">
      <p className="hud sec-kicker">404</p>
      <h1 className="cs-title">This node isn’t in the graph.</h1>
      <p>
        <Link className="btn" href="/">
          Back to the index
        </Link>
      </p>
    </main>
  );
}
