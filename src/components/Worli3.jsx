import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Worli3.css";
import BetLock from "./BetLock";
import { getWorliMatkaData } from "@/services/dashboard";
import { showToast } from "@/libs/toast-utilis";
import { playCoinSound } from "@/libs/sound";

const WORLI3_TABS = [
  { id: "jodi", label: "Jodi", sid: 0 },
  { id: "single", label: "Single", sid: 1 },
  { id: "pana", label: "Pana", sid: 2 },
  { id: "sp", label: "SP", sid: 3 },
  { id: "dp", label: "DP", sid: 4 },
  { id: "trio", label: "Trio", sid: 5 },
  { id: "cycle", label: "Cycle", sid: 6 },
  { id: "motorsp", label: "Motor SP", sid: 7 },
  { id: "chart56", label: "56 Charts", sid: 8 },
  { id: "chart64", label: "64 Charts", sid: 9 },
  { id: "abr", label: "ABR", sid: 10 },
  { id: "commonsp", label: "Common SP", sid: 11 },
  { id: "commondp", label: "Common DP", sid: 12 },
  { id: "colordp", label: "Color DP", sid: 13 },
];

const LOCATIONS = [
  "Diamond",
  "World",
  "Taj",
  "Lords",
  "Riga",
  "Asia",
  "Gulf",
];

const CHIP_VALUES = [
  { label: "25", val: 25 },
  { label: "50", val: 50 },
  { label: "100", val: 100 },
  { label: "200", val: 200 },
  { label: "500", val: 500 },
  { label: "1K", val: 1000 },
];

const MAX_LIMIT = 1000;

// Vector Casino Poker Chip Component
const CasinoChip = ({
  value,
  isPurple = false,
  isSelected = false,
  onClick,
}) => {
  const baseFill = isPurple ? "#7a1f8c" : "#0f7684";
  const innerFill = isPurple ? "#4a1259" : "#0a5661";
  const ringAccent = isPurple ? "#9c27b0" : "#0097a7";

  return (
    <div
      className={`worli3-casino-chip ${isPurple ? "chip-purple" : "chip-teal"} ${isSelected ? "chip-active-glow" : ""
        }`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      title={isPurple ? `Coin Amount: ${value}` : `Add ${value}`}
    >
      <svg
        viewBox="0 0 44 44"
        width="40"
        height="40"
        className="worli3-chip-svg"
      >
        {isSelected && (
          <circle
            cx="22"
            cy="22"
            r="20.5"
            fill="none"
            stroke="#00e676"
            strokeWidth="3"
            className="worli3-chip-glow-circle"
          />
        )}
        <circle cx="22" cy="22" r="19" fill={baseFill} />
        {/* Perimeter white notches */}
        <circle
          cx="22"
          cy="22"
          r="16.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4.8"
          strokeDasharray="4.2 6.5"
        />
        <circle
          cx="22"
          cy="22"
          r="13"
          fill={innerFill}
          stroke={ringAccent}
          strokeWidth="1"
        />
        <circle
          cx="22"
          cy="22"
          r="11"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="0.8"
          strokeDasharray="2 2"
        />
        <text
          x="22"
          y="26.5"
          textAnchor="middle"
          fill="#ffffff"
          fontFamily="'Roboto Condensed', -apple-system, BlinkMacSystemFont, Arial, sans-serif"
          fontWeight="bold"
          fontSize={
            String(value).length > 4
              ? "8.5px"
              : String(value).length > 3
                ? "10px"
                : String(value).length > 2
                  ? "11.5px"
                  : "13px"
          }
        >
          {value}
        </text>
      </svg>
    </div>
  );
};

const Worli3 = ({
  data,
  selectedMarket,
  gameEtId = "worli3",
  onSelect,
  stake = 0,
  setStake = () => { },
  selectedBet,
  lastResultData,
}) => {
  const [activeTab, setActiveTab] = useState("single");
  const [coinAmount, setCoinAmount] = useState(0);
  const [activeChip, setActiveChip] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState("Diamond");
  const [selectedCell, setSelectedCell] = useState(null);
  const [ratesData, setRatesData] = useState(null);

  // Initialize stake to 0 on mount
  useEffect(() => {
    setStake?.(0);
  }, [setStake]);

  // Derive the active market object
  const currentMarket = {
    ...(selectedMarket || (Array.isArray(data) ? data[0] : data) || {}),
    max: MAX_LIMIT,
  };
  const isSuspended = currentMarket?.mtype === "CLOSED";

  // Fetch section rates when tab changes
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const tabObj = WORLI3_TABS.find((t) => t.id === activeTab);
        const res = await getWorliMatkaData({
          sid: tabObj?.sid ?? 1,
          gType: "worli3",
        });
        setRatesData(res?.Table?.[0]);
      } catch {
        // Fallback or silent
      }
    };
    fetchRates();
  }, [activeTab]);

  // Handle Coin Click in 1-Click Bet Bar
  const handleChipClick = (amount) => {
    const nextAmount = (coinAmount || 0) + amount;
    if (nextAmount > MAX_LIMIT) {
      showToast.error("Maximum limit is 1k");
      return;
    }
    playCoinSound();
    setActiveChip(amount);
    setCoinAmount(nextAmount);
    setStake(nextAmount);
  };

  // Reset Coin Amount
  const handleResetCoins = () => {
    setCoinAmount(0);
    setStake(0);
    setActiveChip(null);
  };

  // Selection Handler for Betting
  const handleCellSelect = (value, label, multiple = 1, subtype = "single") => {
    if (isSuspended) return;

    if (!coinAmount || coinAmount <= 0) {
      showToast.error("Please select coin!!!");
      return;
    }

    if (coinAmount > MAX_LIMIT) {
      showToast.error("Maximum limit is 1k");
      return;
    }

    if (coinAmount * multiple > MAX_LIMIT) {
      showToast.error("Maximum limit is 1k");
      return;
    }

    const currentOdds =
      subtype === "single"
        ? ratesData?.single || 9.5
        : subtype === "multi"
          ? ratesData?.multi || 9.5
          : ratesData?.sp || 9.5;

    const selectedData = {
      value: [value],
      clear: () => setSelectedCell(null),
    };
    setSelectedCell(selectedData);

    const betItem = {
      ...currentMarket,
      sid: WORLI3_TABS.find((t) => t.id === activeTab)?.sid ?? 1,
      otype: "back",
      nat: `${label} ${activeTab.toUpperCase()}`,
      b: currentOdds,
      subtype: subtype,
      stakeMultiple: multiple,
      coinAmount: coinAmount,
      amount: coinAmount * multiple,
      max: MAX_LIMIT,
    };

    onSelect(betItem, currentMarket, null, selectedData);
  };

  // Render content depending on active tab
  const renderTabContent = () => {
    switch (activeTab) {
      case "single":
        return (
          <div className="worli3-single-grid">
            {/* Row 1: 1, 2, 3, 4, 5, Line 1, ODD */}
            <div className="worli3-single-row">
              {[1, 2, 3, 4, 5].map((num) => {
                const isCellSelected = selectedCell?.value?.includes(num);
                return (
                  <div
                    key={num}
                    className={`worli3-cell ${isCellSelected ? "selected" : ""}`}
                    onClick={() => handleCellSelect(num, num, 1, "single")}
                  >
                    <span className="worli3-cell-3d">{num}</span>
                  </div>
                );
              })}
              <div
                className={`worli3-cell worli3-cell-action ${selectedCell?.value?.includes("Line 1") ? "selected" : ""
                  }`}
                onClick={() =>
                  handleCellSelect("Line 1", "Line 1", 5, "multi")
                }
              >
                <span className="worli3-cell-title">LINE 1</span>
                <span className="worli3-cell-sub">1|2|3|4|5</span>
              </div>
              <div
                className={`worli3-cell worli3-cell-action ${selectedCell?.value?.includes("ODD") ? "selected" : ""
                  }`}
                onClick={() => handleCellSelect("ODD", "ODD", 5, "multi")}
              >
                <span className="worli3-cell-title">ODD</span>
                <span className="worli3-cell-sub">1|3|5|7|9</span>
              </div>
            </div>

            {/* Row 2: 6, 7, 8, 9, 0, Line 2, EVEN */}
            <div className="worli3-single-row">
              {[6, 7, 8, 9, 0].map((num) => {
                const isCellSelected = selectedCell?.value?.includes(num);
                return (
                  <div
                    key={num}
                    className={`worli3-cell ${isCellSelected ? "selected" : ""}`}
                    onClick={() => handleCellSelect(num, num, 1, "single")}
                  >
                    <span className="worli3-cell-3d">{num}</span>
                  </div>
                );
              })}
              <div
                className={`worli3-cell worli3-cell-action ${selectedCell?.value?.includes("Line 2") ? "selected" : ""
                  }`}
                onClick={() =>
                  handleCellSelect("Line 2", "Line 2", 5, "multi")
                }
              >
                <span className="worli3-cell-title">LINE 2</span>
                <span className="worli3-cell-sub">6|7|8|9|0</span>
              </div>
              <div
                className={`worli3-cell worli3-cell-action ${selectedCell?.value?.includes("EVEN") ? "selected" : ""
                  }`}
                onClick={() => handleCellSelect("EVEN", "EVEN", 5, "multi")}
              >
                <span className="worli3-cell-title">EVEN</span>
                <span className="worli3-cell-sub">2|4|6|8|0</span>
              </div>
            </div>
          </div>
        );

      case "jodi":
        return (
          <div className="worli3-jodi-grid">
            {Array.from({ length: 100 }, (_, i) => {
              const str = i.toString().padStart(2, "0");
              const isCellSelected = selectedCell?.value?.includes(str);
              return (
                <div
                  key={str}
                  className={`worli3-jodi-cell ${isCellSelected ? "selected" : ""
                    }`}
                  onClick={() => handleCellSelect(str, str, 1, "jodi")}
                >
                  {str}
                </div>
              );
            })}
          </div>
        );

      default:
        // Generic fallback grid for other matka categories
        return (
          <div className="worli3-single-grid">
            <div className="worli3-single-row">
              {[1, 2, 3, 4, 5].map((num) => (
                <div
                  key={num}
                  className={`worli3-cell ${selectedCell?.value?.includes(num) ? "selected" : ""
                    }`}
                  onClick={() => handleCellSelect(num, num, 1, activeTab)}
                >
                  <span className="worli3-cell-3d">{num}</span>
                </div>
              ))}
            </div>
            <div className="worli3-single-row">
              {[6, 7, 8, 9, 0].map((num) => (
                <div
                  key={num}
                  className={`worli3-cell ${selectedCell?.value?.includes(num) ? "selected" : ""
                    }`}
                  onClick={() => handleCellSelect(num, num, 1, activeTab)}
                >
                  <span className="worli3-cell-3d">{num}</span>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="worli3-main-container">
      {/* 1-Click Bet Bar */}
      <div className="worli3-coin-bar">
        <div className="worli3-coin-label">
          SET YOUR COIN AMOUNT<br />AND START 1-CLICK BET!
        </div>

        <button
          type="button"
          className="worli3-reset-btn"
          onClick={handleResetCoins}
        >
          Reset
        </button>

        {/* Purple Coin for selected / total stake */}
        <CasinoChip
          value={coinAmount}
          isPurple={true}
          isSelected={false}
          onClick={() => { }}
        />

        <span className="worli3-equal-sign">=</span>

        <div className="worli3-chip-group">
          {CHIP_VALUES.map((chip) => (
            <div key={chip.label} className="worli3-chip-item-wrap">
              <span className="worli3-chip-plus">+</span>
              <CasinoChip
                value={chip.label}
                isPurple={false}
                isSelected={activeChip === chip.val}
                onClick={() => handleChipClick(chip.val)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="worli3-body-layout">
        {/* Left Vertical Tabs */}
        <div className="worli3-sidebar-tabs">
          {WORLI3_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`worli3-tab-item ${isActive ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSelectedCell(null);
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right Content Area */}
        <div className="worli3-content-area position-relative">
          {isSuspended && <BetLock content={<div className="lock-img" />} />}
          {renderTabContent()}
        </div>
      </div>

      {/* Bottom Last Result Section */}
      <div className="worli3-bottom-result">
        <div className="worli3-result-header">
          <span>Last Result</span>
          <Link to="/casino-results?type=worli3" className="worli3-result-link">
            View All
          </Link>
        </div>

        <div className="worli3-location-buttons">
          {LOCATIONS.map((loc) => {
            const isLocActive = selectedLocation === loc;
            return (
              <button
                key={loc}
                type="button"
                className={`worli3-location-btn ${isLocActive ? "active" : ""}`}
                onClick={() => setSelectedLocation(loc)}
              >
                {loc}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Worli3;

