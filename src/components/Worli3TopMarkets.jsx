import React, { useRef, useState, useEffect } from "react";
import "./Worli3TopMarkets.css";

const DEFAULT_MARKETS = [
  { mid: "m1", mname: "LORDS CLOSE", ptime: "00:34:57", mtime: "09 SEP 26 12:00 PM" },
  { mid: "m2", mname: "RIGA OPEN", ptime: "01:34:57", mtime: "09 SEP 26 01:00 PM" },
  { mid: "m3", mname: "RIGA CLOSE", ptime: "02:34:57", mtime: "09 SEP 26 02:00 PM" },
  { mid: "m4", mname: "ASIA OPEN", ptime: "03:34:57", mtime: "09 SEP 26 03:00 PM" },
  { mid: "m5", mname: "ASIA CLOSE", ptime: "04:34:57", mtime: "09 SEP 26 04:00 PM" },
  { mid: "m6", mname: "TAJ OPEN", ptime: "05:34:57", mtime: "09 SEP 26 05:00 PM" },
  { mid: "m7", mname: "TAJ CLOSE", ptime: "06:34:57", mtime: "09 SEP 26 06:00 PM" },
  { mid: "m8", mname: "GULF OPEN", ptime: "07:34:57", mtime: "09 SEP 26 07:00 PM" },
  { mid: "m9", mname: "GULF CLOSE", ptime: "08:34:57", mtime: "09 SEP 26 08:00 PM" },
];

// Helper to convert "HH:MM:SS" string to total seconds
const parseTimeToSeconds = (timeStr) => {
  if (!timeStr || typeof timeStr !== "string") return 0;
  const parts = timeStr.split(":").map((p) => parseInt(p, 10) || 0);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return parseInt(timeStr, 10) || 0;
};

// Helper to format total seconds back to "HH:MM:SS"
const formatSecondsToTime = (totalSec) => {
  if (totalSec <= 0) return "00:00:00";
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return [
    hours.toString().padStart(2, "0"),
    minutes.toString().padStart(2, "0"),
    seconds.toString().padStart(2, "0"),
  ].join(":");
};

const Worli3TopMarkets = ({
  markets = [],
  selectedMarket = null,
  onSelectMarket = () => {},
  onRulesClick = () => {},
}) => {
  const scrollRef = useRef(null);
  const [countdownOffsets, setCountdownOffsets] = useState(0);

  // Use provided markets or fallback to reference markets
  const displayMarkets = markets && markets.length > 0 ? markets : DEFAULT_MARKETS;

  // Ticking countdown effect every 1 second
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownOffsets((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Scroll carousel horizontally
  const handleScroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === "right" ? 280 : -280;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div className="worli3-top-markets-container">
      <div className="worli3-top-header">
        <div className="d-flex align-items-center">
          <span className="worli3-header-title">MATKA MARKET</span>
          <span
            className="worli3-rules-btn"
            onClick={onRulesClick}
            role="button"
            tabIndex={0}
          >
            Rules
          </span>
        </div>
      </div>

      <div className="worli3-cards-wrapper">
        <div className="worli3-cards-scroll" ref={scrollRef}>
          {displayMarkets.map((m, idx) => {
            const isSelected =
              (selectedMarket && String(selectedMarket?.mid) === String(m?.mid)) ||
              (!selectedMarket && idx === 0);

            const initialSec = parseTimeToSeconds(m?.ptime || m?.remtime || "00:30:00");
            const currentSec = Math.max(0, initialSec - countdownOffsets);
            const displayTimer = formatSecondsToTime(currentSec);

            return (
              <div
                key={m?.mid || idx}
                className={`worli3-market-card ${isSelected ? "active" : ""}`}
                onClick={() => onSelectMarket(m)}
              >
                <div className="worli3-market-name" title={m?.mname}>
                  {m?.mname || "Market"}
                </div>
                <div className="worli3-market-timer">
                  <svg
                    className="worli3-stopwatch-icon"
                    viewBox="0 0 24 24"
                    width="13"
                    height="13"
                    fill="none"
                    stroke="#ffd600"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="13" r="8" />
                    <line x1="12" y1="1" x2="12" y2="5" />
                    <line x1="12" y1="13" x2="15" y2="10" />
                    <line x1="10" y1="1" x2="14" y2="1" />
                  </svg>
                  <span>{displayTimer}</span>
                </div>
                <div className="worli3-market-time" title={m?.mtime}>
                  {m?.mtime || "-"}
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="worli3-scroll-btn"
          onClick={() => handleScroll("right")}
          aria-label="Scroll right"
        >
          <svg
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Worli3TopMarkets;

