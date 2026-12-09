"use client";
import React, { useRef, useEffect, useState } from "react";
import moment from "moment";
import { useParams } from "react-router-dom";
import "./MatchTable.css";
import { renderMinMaxBox, calculateCombinedRunnersStakes } from "@/libs/utils";

const formatRemovedText = (item) => {
  const parts = [];
  if (item?.adfa !== undefined && item?.adfa !== null && item?.adfa !== "") {
    const rawAdfa = String(item.adfa).replace("%", "").trim();
    const num = parseFloat(rawAdfa);
    if (!isNaN(num) && num > 0) {
      parts.push(`${num}%`);
    } else if (rawAdfa && rawAdfa !== "0") {
      parts.push(`${rawAdfa}%`);
    }
  }
  if (item?.rdt) {
    const rawRdt = String(item.rdt).trim();
    if (rawRdt) {
      if (rawRdt.includes("(IST)")) {
        parts.push(rawRdt);
      } else {
        let m = null;
        if (!isNaN(rawRdt) && !rawRdt.includes("-") && !rawRdt.includes("/")) {
          const num = Number(rawRdt);
          m = moment(num > 1e11 ? num : num * 1000);
        } else if (rawRdt.includes("Z") || rawRdt.includes("+") || rawRdt.includes("T")) {
          m = moment(rawRdt).utcOffset("+05:30");
        } else {
          m = moment(rawRdt);
        }
        if (m && m.isValid()) {
          parts.push(`${m.format("M/D/YYYY h:mm:ss A")} (IST)`);
        } else {
          parts.push(`${rawRdt} (IST)`);
        }
      }
    }
  }
  if (parts.length > 0) {
    return `REMOVED - ${parts.join(", ")}`;
  }
  return "REMOVED";
};

const MatchTable = ({
  data,
  gmid: gmidProp,
  onSelect,
  selectedBet,
  stake,
  spotsData,
  isHorseRacing = false,
  selectedRunnerIds = [],
  onToggleRunner,
  showCheckboxes = true,
  // bet_limit,
}) => {
  console.log("fffff", spotsData);
  const { gameId } = useParams() || {};
  const raceGmid = gmidProp || data?.gmid || gameId;
const mid = data.mid
  const isRacing =
    isHorseRacing ||
    Boolean(
      data?.section?.some(
        (s) => s?.jname || s?.tname || s?.hage || s?.himg
      )
    );
  const canShowCheckbox =
    showCheckboxes &&
    isRacing &&
    String(data?.mname || "").toUpperCase().replace(/\s+/g, "_") === "MATCH_ODDS";
  const prevOddsRef = useRef({});
  const [blinkCells, setBlinkCells] = useState({});
  // const minLimit = bet_limit?.min;
  // const maxLimit = bet_limit?.max;
  const toNum = (v, fallback = 0) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };

  /** Get Top 3 Odds (Back / Lay) */
  const getOdds = (item, type) =>
    item.odds
      ?.filter((o) => o.otype === type)
      .sort((a, b) => (type === "back" ? b.tno - a.tno : a.tno - b.tno))
      .slice(0, 3);
  const maxOddsCount = (type) =>
    Math.max(0, ...(data?.section || []).map((item) => getOdds(item, type)?.length || 0));
  const mobileBackOddsCount = maxOddsCount("back");
  const mobileLayOddsCount = maxOddsCount("lay");
  const mobileTotalOddsCount = Math.max(1, mobileBackOddsCount + mobileLayOddsCount);
  const hasMultipleOdds = mobileBackOddsCount > 1 || mobileLayOddsCount > 1;
  const hasThreeOddsEach = mobileBackOddsCount === 3 && mobileLayOddsCount === 3;
  const mobileOddsStyle = {
    "--mobile-odd-cell-width": `${66 / mobileTotalOddsCount}%`,
    "--mobile-back-width": `${(66 * mobileBackOddsCount) / mobileTotalOddsCount}%`,
    "--mobile-lay-width": `${(66 * mobileLayOddsCount) / mobileTotalOddsCount}%`,
  };

  /** Blink When Odds Change */
  useEffect(() => {
    let newBlinks = {};
    data.section.forEach((item, idx) => {
      ["back", "lay"].forEach((type) => {
        const arr = getOdds(item, type) || [];
        arr.forEach((o, i) => {
          const key = `${idx}-${type}-${i}`;
          const prev = prevOddsRef.current[key];

          if (prev !== undefined && Number(prev) !== Number(o.odds)) {
            newBlinks[key] = true;
          }
          prevOddsRef.current[key] = o.odds;
        });
      });
    });

    if (Object.keys(newBlinks).length > 0) {
      setBlinkCells(newBlinks);
      // const timer = setTimeout(() => setBlinkCells({}), 200);
      // return () => clearTimeout(timer);
    }
  }, [data]);
  useEffect(() => {
    if (!Object.keys(blinkCells).length) return;

    const timer = setTimeout(() => {
      setBlinkCells({});
    }, 200);

    return () => clearTimeout(timer);

  }, [blinkCells]);
  /** Check if Market Has Only Single Back */
  const hasOnlySingleBack =
    data?.section?.every((item) => getOdds(item, "lay")?.length === 0) &&
    data?.section
      ?.filter((item) => getOdds(item, "back")?.length > 0)
      .every((item) => getOdds(item, "back")?.length === 1);
  const checkMinMax = () => {
    return renderMinMaxBox(
      data?.min,
      data?.maxb > 0 ? data?.maxb : data?.max,
      false,
    );
  };
  useEffect(() => {
    console.log("blinkCells matchcch", blinkCells);
  }, [blinkCells]);
  const formatProfitLoss = (value) => {
    if (value === undefined || value === null) return "";

    return Number(value)
      .toFixed(3)
      .replace(/\.?0+$/, "");
  };
  return (
    <div
      className={`game-market MatchTableNew ${hasMultipleOdds ? "has-multiple-odds" : ""} ${hasThreeOddsEach ? "has-three-odds-each" : ""}`}
      style={mobileOddsStyle}
    >
      <div className="market-main">
        {/* HEADER */}
        <div className={`${hasOnlySingleBack ? "d-none" : "market-header"}`}>
          <div className="market-nation-detail">
            <span className="market-nation-name">{checkMinMax()}</span>
          </div>

          {/* Empty for spacing like old table */}
          {data?.ocnt > 2 && (
            <>
              <div className="market-odd-box no-border d-none d-md-block empty-box mobile-header-spacer"></div>
              <div className="market-odd-box no-border d-none d-md-block empty-box mobile-header-spacer"></div>
            </>
          )}

          {data?.section?.some((item) => getOdds(item, "back")?.length > 0) && (
            <div className="market-odd-box back">
              <b>Back</b>
            </div>
          )}
          {data?.section?.some((item) => getOdds(item, "lay")?.length > 0) && (
            <div className="market-odd-box lay">
              <b>Lay</b>
            </div>
          )}
          {data?.ocnt > 2 && (
            <>
              {/* <div className="market-odd-box empty-box"></div>
              <div className="market-odd-box no-border empty-box"></div> */}
              <div className="market-odd-box empty-box d-none d-md-block mobile-header-spacer"></div>
              <div className="market-odd-box no-border empty-box d-none d-md-block mobile-header-spacer"></div>
            </>
          )}
        </div>

        {/* Body */}
        <div
          className={hasOnlySingleBack ? "market-single-row" : "market-body"}
          data-title="OPEN"
        >
          {data.section.map((item, idx) => {
            const backOdds = getOdds(item, "back");
            const layOdds = getOdds(item, "lay");

            const isRemoved =
              String(item?.gstatus || "").toUpperCase() === "REMOVED" ||
              String(item?.status || "").toUpperCase() === "REMOVED" ||
              (Boolean(item?.rdt) && Number(item?.adfa) > 0);
            const isSuspended = isRacing
              ? data?.status === "SUSPENDED" ||
                (item?.gstatus?.length > 0
                  ? !["ACTIVE", "OPEN"].includes(item?.gstatus)
                  : false)
              : (item?.gstatus?.length > 0 &&
                !["ACTIVE", "OPEN"].includes(item?.gstatus)) ||
              data?.status === "SUSPENDED";
            const itemStatus = isRacing
              ? data?.status === "SUSPENDED"
                ? "SUSPENDED"
                : item?.gstatus || "SUSPENDED"
              : data?.status === "SUSPENDED"
                ? data.status || item?.gstatus || "SUSPENDED"
                : item?.gstatus || "SUSPENDED";


            /** profitLoss (existing book aggregated for this runner) */

            const profitLoss = (() => {
              // if no spotsData.sdata, keep old behaviour (0)
              if (!Array.isArray(spotsData?.sdata)) return 0;

              // If spotsData includes a market id (mid) and it doesn't match current data.mid,
              // then ignore it (prevents cross-market bleed)
              if (
                spotsData?.mid &&
                data?.mid &&
                String(spotsData.mid) !== String(data.mid)
              ) {
                return 0;
              }

              // aggregate all spots for this runner (defensive Number parsing)
              const sidStr = String(item?.sid);
              const matched = spotsData.sdata.filter(
                (d) => String(d?.sid) === sidStr,
              );
              const raw = matched.reduce(
                (acc, cur) => acc + (Number(cur?.amount) || 0),
                0,
              );
              if (selectedBet?.customBetType === "cashoutBet") {
                const sidNum = toNum(item?.sid, null);
                if (sidNum === null) return 0;

                const matched = spotsData.sdata.filter(
                  (d) => toNum(d?.sid, null) === sidNum,
                );

                const sum = matched.reduce((acc, cur) => {
                  const cleaned = String(cur?.amount ?? "0").replace(
                    /[,₹$£]/g,
                    "",
                  );
                  const val = Number(cleaned);
                  return acc + (Number.isFinite(val) ? val : 0);
                }, 0);

                return Number(sum.toFixed(2));
              }
              // round to 2 decimals to remove float artifacts
              return Number(raw.toFixed(2));
            })();
            console.log("profitLossdsds", profitLoss, item?.sid, selectedBet?.data?.sid, selectedBet?.data?.mid, data?.mid);
            /** Bet Profit / Loss Calculation (normal mode) */
            const stakeNum = toNum(stake, 0);
            const selOddsNum = toNum(selectedBet?.odds?.odds, 0);
            const selOType = String(
              selectedBet?.odds?.otype || "back",
            ).toLowerCase();
            const profitLossNum = toNum(profitLoss, 0);

            // Normal BACK bet logic (as confirmed): win = (odds-1)*stake, loss = -stake
            const winAmount = Number(((selOddsNum - 1) * stakeNum).toFixed(2));
            const lossAmount = -stakeNum;

            // Selected runner shows win (plus existing book) for BACK, or negative for other conventions
            // We add profitLossNum to reflect existing book for display
            const selectedRunnerValue =
              selOType === "back"
                ? Number((profitLossNum + winAmount).toFixed(2))
                : Number((profitLossNum - winAmount).toFixed(2));

            // Other runners show the loss combined with existing book
            const otherRunnerValue =
              selOType === "back"
                ? Number((profitLossNum + lossAmount).toFixed(2))
                : Number((profitLossNum - lossAmount).toFixed(2));

            /** Identify if this row is selected (robust) */
            // Check matching market first
            const selectedMid =
              selectedBet?.data?.mid !== undefined
                ? toNum(selectedBet.data.mid, null)
                : undefined;
            const itemMid =
              data?.mid !== undefined ? toNum(data.mid, null) : undefined;
            const isSameMarket =
              selectedMid !== undefined &&
              itemMid !== undefined &&
              selectedMid === itemMid;

            // Prioritize SID (Selection ID)
            const itemSid = toNum(item?.sid, null);
            const selectedSid =
              selectedBet?.data?.sid !== undefined
                ? toNum(selectedBet.data.sid, null)
                : undefined;
            const fallbackSid =
              selectedBet?.bet?.sid !== undefined
                ? toNum(selectedBet.bet.sid, null)
                : undefined;

            // Fallback to SNO (Selection Number) if SID unavailable or 0
            const itemSno = toNum(item?.sno, null);
            const selectedSno =
              selectedBet?.data?.sno !== undefined
                ? toNum(selectedBet.data.sno, null)
                : undefined;
            const fallbackSno =
              selectedBet?.bet?.sno !== undefined
                ? toNum(selectedBet.bet.sno, null)
                : undefined;

            const isSelectedRunner = (() => {
              if (!isSameMarket) return false;
              // If we have valid SIDs, use them
              if (itemSid && (selectedSid || fallbackSid)) {
                return itemSid === selectedSid || itemSid === fallbackSid;
              }
              // Otherwise fallback to SNO
              return itemSno === selectedSno || itemSno === fallbackSno;
            })();

            let combinedRunnerProfitLoss = null;
            if (
              (selectedBet?.customBetType === "combinedBet" || selectedBet?.isCombined || selectedBet?.bet?.isCombined) &&
              isSameMarket &&
              stakeNum > 0
            ) {
              const combinedRunners = selectedBet?.combinedRunners || [];
              const isIncluded = combinedRunners.some(
                (r) => String(r.sid) === String(item?.sid)
              );
              const sumProb = combinedRunners.reduce(
                (acc, r) => acc + 1 / Number(r.odds),
                0
              );
              const betType = selectedBet?.odds?.otype || "back";

              if (isIncluded) {
                const runnerIndex = combinedRunners.findIndex(
                  (r) => String(r.sid) === String(item?.sid)
                );
                const stakes = calculateCombinedRunnersStakes(combinedRunners, stakeNum);
                const runnerStake = stakes[runnerIndex] || 0;
                const runnerObj = combinedRunners[runnerIndex];
                const runnerOdds = Number(runnerObj?.odds || 1);

                if (betType === "back") {
                  const netWin = runnerStake * runnerOdds - stakeNum;
                  combinedRunnerProfitLoss = Number(
                    (profitLossNum + netWin).toFixed(2)
                  );
                } else {
                  const netLoss =
                    -(runnerStake * (runnerOdds - 1)) + (stakeNum - runnerStake);
                  combinedRunnerProfitLoss = Number(
                    (profitLossNum + netLoss).toFixed(2)
                  );
                }
              } else {
                if (betType === "back") {
                  combinedRunnerProfitLoss = Number(
                    (profitLossNum - stakeNum).toFixed(2)
                  );
                } else {
                  combinedRunnerProfitLoss = Number(
                    (profitLossNum + stakeNum).toFixed(2)
                  );
                }
              }
            }

            const betProfitLoss =
              combinedRunnerProfitLoss !== null
                ? combinedRunnerProfitLoss
                : isSelectedRunner
                ? selectedRunnerValue
                : otherRunnerValue;

            /** ------------------------------
             * Cashout / Hedged display logic
             * If selectedBet.strategy exists (e.g. 'layHigher' / 'backLower') we should
             * display the exact `after` values returned by your cashout engine.
             * That must be shown only for the same market.
             * ------------------------------ */
            const isCashoutMode = !!selectedBet?.strategy && isSameMarket;
            // helper to read after value with string/number keys
            const getAfterValueForSid = (afterObj, sid) => {
              if (!afterObj) return 0;
              // try numeric key, then string key
              const nKey = sid;
              const sKey = String(sid);
              if (Object.prototype.hasOwnProperty.call(afterObj, nKey))
                return toNum(afterObj[nKey], 0);
              if (Object.prototype.hasOwnProperty.call(afterObj, sKey))
                return toNum(afterObj[sKey], 0);
              return 0;
            };

            const afterValue = isCashoutMode
              ? getAfterValueForSid(selectedBet.after || {}, item?.sid)
              : null;
            return (
              <div
                className={
                  hasOnlySingleBack
                    ? "market-1-item position-relative"
                    : "market-row"
                }
                data-title={isRemoved ? "REMOVED" : (item?.gstatus || "ACTIVE")}
                key={idx}
              >
                {/* Label + Books */}
                <div
                  className={` ${backOdds?.length === 1 && layOdds?.length === 0
                    ? "full-w-market-nation-detail"
                    : "market-nation-detail"
                    }`}
                >
                  {item.jname || item.tname || item.hage || item.himg ? (
                    <div className="racing-runner-container">
                      {canShowCheckbox && (
                        <input
                          type="checkbox"
                          className="racing-checkbox"
                          checked={selectedRunnerIds?.includes(String(item.sid))}
                          onChange={() => onToggleRunner?.(String(item.sid))}
                        />
                      )}
                      <div className="racing-left-col">
                        {item.cno && (
                          <span
                            className="racing-cno"
                            style={{
                              fontSize: "11px",
                              fontWeight: "600",
                              lineHeight: 1,
                            }}
                          >
                            {item.cno}
                          </span>
                        )}
                        {item.sdraw && (
                          <span className="racing-draw">({item.sdraw})</span>
                        )}
                      </div>
                      {item.himg && (
                        <img
                          src={
                            String(item.himg).startsWith("http")
                              ? item.himg
                              : `https://sitethemedata.com/race_icons/${item?.gmid || raceGmid}/${item.himg}`
                          }
                          alt=""
                          className="racing-silk-img"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      )}
                      <div className="racing-details-col">
                        <span className="market-nation-name">
                          {item.nat && /^\d+(\.\d+)*\.\s*/.test(item.nat)
                            ? item.nat
                            : item.cno
                            ? `${item.cno}. ${item.nat}`
                            : item.nat}
                        </span>
                        <div className="racing-badges">
                          {item.jname && (
                            <span className="racing-badge">
                              <strong>Jockey:</strong>{item.jname}
                            </span>
                          )}
                          {item.tname && (
                            <span className="racing-badge">
                              <strong>Trainer:</strong>{item.tname}
                            </span>
                          )}
                          {item.hage !== undefined && item.hage !== null && (
                            <span className="racing-badge">
                              <strong>Age:</strong>{item.hage}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <span className="market-nation-name">{item.nat}</span>
                  )}

                  <div className="market-nation-book">
                    {/* EXISTING BOOK (GREEN/RED) */}
                    {spotsData?.sdata  && (
                      <span
                        className={`${profitLoss >= 0 ? "text-success" : "text-danger"
                          } market-book`}
                      >
                        {formatProfitLoss(profitLoss)}
                      </span>
                    )}

                    {/* LIVE BET PROFIT/LOSS or CASHOUT AFTER value */}
                    {isCashoutMode ? (
                      <span
                        className={`${afterValue >= 0 ? "text-success" : "text-danger"
                          } market-live-book d-none d-xl-block`}
                      >
                        {afterValue.toFixed(2).replace(/\.00$/, "")}
                      </span>
                    ) : stake && isSameMarket && !isRacing ? (
                      <span
                        className={`${betProfitLoss >= 0 ? "text-success" : "text-danger"
                          } market-live-book d-none d-xl-block`}
                      >
                        {betProfitLoss.toFixed(2).replace(/\.00$/, "")}
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* REMOVED or SUSPENDED */}
                {isRemoved ? (
                  <div
                    className={`no-border ${hasOnlySingleBack
                      ? "market-odd-box-single-box"
                      : "market-odd-box"
                      }`}
                    style={{
                      flex: hasOnlySingleBack ? "unset" : 1,
                      textAlign: "center",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "#41474e",
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: 700,
                      position: hasOnlySingleBack ? "absolute" : "",
                      left: hasOnlySingleBack ? "0" : "",
                      right: hasOnlySingleBack ? "0" : "",
                      width: hasOnlySingleBack ? "100%" : "",
                      minHeight: hasOnlySingleBack ? "38px" : "",
                      padding: "0 8px",
                      letterSpacing: "0.2px",
                    }}
                  >
                    <span>{formatRemovedText(item)}</span>
                  </div>
                ) : isSuspended ? (
                  <div
                    className={`no-border ${hasOnlySingleBack
                      ? "market-odd-box-single-box"
                      : "market-odd-box"
                      }`}
                    style={{
                      flex: hasOnlySingleBack ? "unset" : 1,
                      textAlign: "center",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "#373636d6",
                      color: isRacing ? "#00ff66" : "#ff0000",
                      position: hasOnlySingleBack ? "absolute" : "",
                      left: hasOnlySingleBack ? "0" : "",
                      right: hasOnlySingleBack ? "0" : "",
                      width: hasOnlySingleBack ? "100%" : "",
                      minHeight: hasOnlySingleBack ? "38px" : "",
                    }}
                  >
                    <b>
                      {hasOnlySingleBack ? (
                        <div className="lock-img" />
                      ) : (
                        itemStatus || "SUSPENDED"
                      )}
                    </b>
                  </div>
                ) : (
                  <>
                    {/* BACK */}
                    {backOdds?.map((o, i) => {
                      const key = `${idx}-back-${i}`;
                      const hasExtra = backOdds.length > 1;
                      const isBestBack = backOdds.length > 1 ? i === backOdds.length - 1 : true;
                      const hasOdds = o?.odds && Number(o.odds) > 0;

                      return (
                        <div
                          key={key}
                          className={`market-odd-box back${hasExtra ? (i === 1 ? "1" : i === 2 ? "" : "2") : ""
                            } ${blinkCells[key] ? "bet-blink" : ""} ${!isBestBack ? "mobile-extra-odd d-none d-md-flex" : ""
                            }`}
                          style={{ cursor: hasOdds ? "pointer" : "default" }}
                          onClick={() =>
                            hasOdds &&
                            (backOdds.length > 1 ? i === 2 : true) &&
                            onSelect(item, o, data)
                          }
                        >
                          <span className="market-odd">{hasOdds ? o.odds : ""}</span>
                          <span className="market-volume">{hasOdds && o.size && Number(o.size) > 0 ? o.size : ""}</span>
                        </div>
                      );
                    })}

                    {/* LAY */}
                    {layOdds?.map((o, i) => {
                      const key = `${idx}-lay-${i}`;
                      const isBestLay = i === 0;
                      const hasOdds = o?.odds && Number(o.odds) > 0;

                      return (
                        <div
                          key={key}
                          className={`market-odd-box lay${i === 1 ? "1" : i === 2 ? "2" : ""
                            } ${blinkCells[key] ? "bet-blink" : ""} ${!isBestLay ? "mobile-extra-odd d-none d-md-flex" : ""
                            }`}
                          style={{ cursor: hasOdds ? "pointer" : "default" }}
                          onClick={() => hasOdds && i === 0 && onSelect(item, o, data)}
                        >
                          <span className="market-odd">{hasOdds ? o.odds : ""}</span>
                          <span className="market-volume">{hasOdds && o.size && Number(o.size) > 0 ? o.size : ""}</span>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MatchTable;
