"use client";
import React from "react";

export default function CasinoTitleHeaderMobile({
  activeTab = "",
  gameTabLabel = "Game",
  placedBetCount = 0,
  placedBetLabel = "Placed Bet",
  roundId = "",
  onTabChange = () => {},
  tv = false,
  showTvMobile = false,
  onTvToggle = () => {},
}) {
  return (
    <div className={`casino-title-header-mobile d-xl-none ${tv ? "w-100-tabs" : ""}`}>
      <ul className="nav nav-tabs menu-tabs">
        <li className="nav-item p-0">
          <div
            className={`nav-link position-relative ${
              activeTab === gameTabLabel ? "active" : ""
            }`}
            onClick={() => onTabChange(gameTabLabel)}
            style={{ cursor: "pointer" }}
          >
            {gameTabLabel}
          </div>
        </li>
        <li className="nav-item p-0">
          <div
            className={`nav-link position-relative ${
              activeTab === "Placed Bet" ? "active" : ""
            }`}
            onClick={() => onTabChange("Placed Bet")}
            style={{ cursor: "pointer" }}
          >
            {placedBetLabel} ({placedBetCount})
          </div>
        </li>
        {tv && (
          <li className="nav-item p-0 tv-tab-item">
            <div
              className={`nav-link position-relative ${
                showTvMobile ? "active" : ""
              }`}
              onClick={onTvToggle}
              style={{ cursor: "pointer" }}
            >
              <i className="fas fa-tv" style={{ fontSize: "16px" }}></i>
            </div>
          </li>
        )}
      </ul>

      {roundId && (
        <div className="pe-2">
          <span className="casino-rid">
            <span>{roundId}</span>
          </span>
        </div>
      )}
    </div>
  );
}
