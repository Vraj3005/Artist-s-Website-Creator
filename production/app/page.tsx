import { Press, Examples } from "./press";
import "./press.css";
export const metadata = { title: "Sedani — The portfolio print lab" };
export default function Landing() {
  return (
    <main className="press">
      <header>
        <a className="word" href="/">
          ✺ sedani
        </a>
        <nav>
          <a href="#editions">Templates</a>
          <a href="#edit">Studio</a>
          <a href="#plans">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a href="/access">Sign in</a>
        <a className="ink" href="/access?new=1">
          Start creating ↗
        </a>
        <details className="mobileMenu">
          <summary>Menu</summary>
          <nav>
            {["editions", "edit", "plans", "faq", "access"].map((s, i) => (
              <a key={s} href={i === 4 ? "/access" : "#" + s}>
                {["Templates", "Studio", "Pricing", "FAQ", "Sign in"][i]}
              </a>
            ))}
          </nav>
        </details>
      </header>
      <Press />
      <Examples />
      <section className="spread" id="plans">
        <div>
          <small>04 / OUT OF STUDIO</small>
          <h2>On the move?</h2>
          <p>
            We’re designing WhatsApp updates for busy studios. Send a painting,
            review the placement, then reply “Yes, publish” for that exact
            version. Messaging and connected assistants are offline.
          </p>
        </div>
        <div>
          <small>05 / PRICING</small>
          <h2>From draft to site.</h2>
          <p>
            Studio access for drafting and a publishing plan for hosting are
            under consideration. Plans and prices are provisional. Only local
            test releases are available today.
          </p>
          <a href="/access">Explore local access ↗</a>
        </div>
      </section>
      <section id="faq">
        <h2>Good to know.</h2>
        {[
          [
            "Is this AI?",
            "The studio supports specific written instructions. You review each proposal. Live AI is disabled.",
          ],
          [
            "Can I edit by hand?",
            "Yes. Open the canvas inspector to fine-tune individual placements without altering the original work.",
          ],
          [
            "Can I share a live site?",
            "Only test publication is available. Use synthetic content while testing. Public hosting and custom domains are planned.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <footer>
        <a className="word" href="#">
          ✺ sedani
        </a>
        <a href="/access?new=1" className="ink">
          Start a portfolio ↗
        </a>
        <small>© Sedani Digital · Development edition</small>
      </footer>
    </main>
  );
}
