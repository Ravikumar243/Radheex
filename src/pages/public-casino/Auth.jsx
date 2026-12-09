import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Dices, Spade, Trophy, TvMinimalPlay } from "lucide-react";
import { getBanner } from "@/services/layout";
import "./Auth.css";

const STORAGE_URL = import.meta.env.VITE_API_STORAGE;

const gameCategories = [
  { title: "Sports", detail: "Live matches and markets", icon: Trophy, theme: "sports" },
  { title: "Live Casino", detail: "Real tables, live dealers", icon: Spade, theme: "live" },
  { title: "Online Games", detail: "Cards, slots and more", icon: Dices, theme: "games" },
  { title: "Live Shows", detail: "Discover featured games", icon: TvMinimalPlay, theme: "shows" },
];

const getImageUrl = (path, isThirdParty) => {
  if (!path) return "";
  return isThirdParty ? path : `${STORAGE_URL}${path}`;
};

function Auth() {
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    let active = true;

    getBanner("welcomeBanner")
      .then((response) => {
        if (active) setBanner(response);
      })
      .catch((error) => {
        console.error("Failed to load the guest homepage banner:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const bannerImage = getImageUrl(banner?.image_path, banner?.isThirdParty);
  const mobileBannerImage = getImageUrl(
    banner?.mobile_image_path,
    banner?.isThirdParty
  );

  return (
    <main className="guest-home-page">
      <section className={`guest-hero ${bannerImage ? "has-banner-image" : ""}`}>
        {bannerImage ? (
          <picture className="guest-hero-picture">
            {mobileBannerImage && (
              <source media="(max-width: 700px)" srcSet={mobileBannerImage} />
            )}
            <img
              src={bannerImage}
              alt="Featured games"
              className="guest-hero-image"
            />
          </picture>
        ) : (
          <div className="guest-hero-art" aria-hidden="true">
            <span className="guest-hero-orb guest-hero-orb-one" />
            <span className="guest-hero-orb guest-hero-orb-two" />
            <div className="guest-hero-playing-cards">
              <span>A<span className="guest-card-suit">♠</span></span>
              <span>K<span className="guest-card-suit red-suit">♥</span></span>
              <span>7<span className="guest-card-suit">♣</span></span>
            </div>
            <Dices className="guest-hero-dice" aria-hidden="true" />
          </div>
        )}
        {!bannerImage && (
          <div className="guest-hero-copy">
            <span className="guest-hero-eyebrow">SPORTS • CASINO • LIVE GAMES</span>
            <h1>Make every moment a game.</h1>
            <p>Explore your favorite games and live events in one place.</p>
            <Link to="/login" className="guest-hero-cta">
              Log in to get started
            </Link>
          </div>
        )}
        {bannerImage && (
          <Link
            to="/login"
            className="guest-banner-login-link"
            aria-label="Log in to explore games"
          />
        )}
        <div className="guest-hero-indicators" aria-hidden="true">
          <span className="is-active" />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      </section>

      <section className="guest-category-section" aria-label="Explore categories">
        <div className="guest-category-grid">
          {gameCategories.map(({ title, detail, icon: Icon, theme }) => (
            <Link
              key={title}
              to="/login"
              className={`guest-category-card guest-category-${theme}`}
            >
              <span className="guest-category-icon">
                <Icon size={28} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <span className="guest-category-copy">
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
              <span className="guest-category-arrow" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Auth;