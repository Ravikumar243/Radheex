import React from "react";
import "./MatchTable.css";

const CombinedTable = ({
  runners = [],
  market,
  onSelect,
  selectedBet,
}) => {
  if (!runners || runners.length < 2) return null;

  const combinedLabel = runners
    .map((r) => r.cno || r.sno || r.nat?.split(".")?.[0]?.trim() || "")
    .filter(Boolean)
    .join(" + ");

  const getBestBackOdds = (runner) => {
    const back1 = runner?.odds?.find(
      (o) => o.oname === "back1" || (o.otype === "back" && o.tno === 0)
    );
    if (back1 && Number(back1.odds) > 1) {
      return { odds: Number(back1.odds), size: back1.size };
    }
    const backOdds = runner?.odds
      ?.filter((o) => o.otype === "back" && Number(o.odds) > 1)
      ?.sort((a, b) => b.odds - a.odds);
    if (backOdds?.length) {
      return { odds: Number(backOdds[0].odds), size: backOdds[0].size };
    }
    return null;
  };

  const getBestLayOdds = (runner) => {
    const lay1 = runner?.odds?.find(
      (o) => o.oname === "lay1" || (o.otype === "lay" && o.tno === 0)
    );
    if (lay1 && Number(lay1.odds) > 1) {
      return { odds: Number(lay1.odds), size: lay1.size };
    }
    const layOdds = runner?.odds
      ?.filter((o) => o.otype === "lay" && Number(o.odds) > 1)
      ?.sort((a, b) => a.odds - b.odds);
    if (layOdds?.length) {
      return { odds: Number(layOdds[0].odds), size: layOdds[0].size };
    }
    return null;
  };

  const allHaveBack = runners.every((r) => getBestBackOdds(r) !== null);
  let combinedBackOdds = null;
  if (allHaveBack) {
    const sumProb = runners.reduce(
      (sum, r) => sum + 1 / getBestBackOdds(r).odds,
      0
    );
    if (sumProb > 0) {
      combinedBackOdds = Number((1 / sumProb).toFixed(2));
    }
  }

  const allHaveLay = runners.every((r) => getBestLayOdds(r) !== null);
  let combinedLayOdds = null;
  if (allHaveLay) {
    const sumProb = runners.reduce(
      (sum, r) => sum + 1 / getBestLayOdds(r).odds,
      0
    );
    if (sumProb > 0) {
      combinedLayOdds = Number((1 / sumProb).toFixed(2));
    }
  }

  const handleSelect = (type, combinedOdds) => {
    if (!combinedOdds || !onSelect) return;
    const runnerDetails = runners.map((r) => {
      const best = type === "back" ? getBestBackOdds(r) : getBestLayOdds(r);
      return {
        sid: r.sid,
        sno: r.sno,
        cno: r.cno,
        nat: r.nat,
        odds: best.odds,
        size: best.size,
        runner: r,
      };
    });

    const baseMin = 100;
    const minCombinedStake = runners.length * baseMin;

    onSelect(
      {
        nat: combinedLabel,
        sid: "combined",
        isCombined: true,
        min: minCombinedStake,
        max: 100000,
      },
      {
        odds: combinedOdds,
        otype: type,
        size: "-",
      },
      market,
      {
        customBetType: "combinedBet",
        isCombined: true,
        combinedRunners: runnerDetails,
        combinedOdds: combinedOdds,
        minCombinedStake: minCombinedStake,
      }
    );
  };

  const isBackSelected =
    (selectedBet?.customBetType === "combinedBet" || selectedBet?.isCombined) &&
    selectedBet?.odds?.otype === "back" &&
    String(selectedBet?.data?.mid) === String(market?.mid);

  const isLaySelected =
    (selectedBet?.customBetType === "combinedBet" || selectedBet?.isCombined) &&
    selectedBet?.odds?.otype === "lay" &&
    String(selectedBet?.data?.mid) === String(market?.mid);

  return (
    <div className="game-market MatchTableNew combined-market">
      <div className="market-main">
        {/* Header */}
        <div className="market-header">
          <div className="market-nation-detail">
            <span className="market-nation-name"></span>
          </div>

          <div className="market-odd-box no-border d-none d-md-block empty-box"></div>
          <div className="market-odd-box no-border d-none d-md-block empty-box"></div>

          <div className="market-odd-box back">
            <b>Back</b>
          </div>
          <div className="market-odd-box lay">
            <b>Lay</b>
          </div>

          <div className="market-odd-box empty-box d-none d-md-block"></div>
          <div className="market-odd-box no-border empty-box d-none d-md-block"></div>
        </div>

        {/* Body */}
        <div className="market-body" data-title="OPEN">
          <div className="market-row" style={{ minHeight: "38px" }}>
            <div
              className="market-nation-detail"
              style={{ display: "flex", alignItems: "center", paddingLeft: "10px" }}
            >
              <span
                className="market-nation-name"
                style={{ fontWeight: 600, fontSize: "13px" }}
              >
                {combinedLabel}
              </span>
            </div>

            <div className="market-odd-box back2 d-none d-md-flex">
              <span className="market-odd"></span>
            </div>
            <div className="market-odd-box back1 d-none d-md-flex">
              <span className="market-odd"></span>
            </div>
            <div
              className={`market-odd-box back ${
                isBackSelected ? "selected-bet" : ""
              }`}
              style={{
                cursor: combinedBackOdds ? "pointer" : "default",
              }}
              onClick={() => handleSelect("back", combinedBackOdds)}
            >
              <span className="market-odd">
                {combinedBackOdds ? combinedBackOdds : ""}
              </span>
            </div>

            <div
              className={`market-odd-box lay ${
                isLaySelected ? "selected-bet" : ""
              }`}
              style={{
                cursor: combinedLayOdds ? "pointer" : "default",
              }}
              onClick={() => handleSelect("lay", combinedLayOdds)}
            >
              <span className="market-odd">
                {combinedLayOdds ? combinedLayOdds : ""}
              </span>
            </div>
            <div className="market-odd-box lay1 d-none d-md-flex">
              <span className="market-odd"></span>
            </div>
            <div className="market-odd-box lay2 d-none d-md-flex">
              <span className="market-odd"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CombinedTable;
