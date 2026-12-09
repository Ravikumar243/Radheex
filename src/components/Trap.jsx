import React from "react";
import "./Trap.css";
import BetLock from "./BetLock";
import { calculateExposure, formatProfitLoss } from "@/libs/casinoExposure";

const Trap = ({ data, onSelect, bookBet }) => {
  const spotsData = bookBet?.spotsData?.find((item) => item?.mid == data?.mid);
  const sub = data?.sub || [];

  const playerA = sub?.find((item) => item.nat === "Player A");
  const playerB = sub?.find((item) => item.nat === "Player B");

  const visibleHighLow = sub?.find(
    (item) => item.subtype === "highlow" && item.visible === 1
  );
  const highLowOdds = visibleHighLow?.odds || [];

  const jqkCard = sub?.find(
    (item) => item.subtype === "jqk" && item.visible === 1
  );
  const jqkOdds = jqkCard?.odds?.[0];

  const getExposure = (item, subId) => {
    if (!item) return undefined;
    const spot = spotsData?.sdata?.find((d) =>
      subId
        ? String(d?.subId) === String(subId) && String(d?.sid) === String(item?.sid)
        : String(d?.sid) === String(item?.sid)
    );
    if (spot?.amount !== undefined) return spot.amount;
    const runner = subId ? { ...item, subId, sid: item.sid } : item;
    return calculateExposure(runner, sub, bookBet?.bets);
  };

  const expPlayerA = getExposure(playerA);
  const expPlayerB = getExposure(playerB);
  const lowOdd = highLowOdds?.find((o) => o.nat === "Low");
  const highOdd = highLowOdds?.find((o) => o.nat === "High");
  const expLow = getExposure(visibleHighLow, lowOdd?.sid);
  const expHigh = getExposure(visibleHighLow, highOdd?.sid);
  const expJqk = getExposure(jqkCard, jqkOdds?.sid);

  return (
    <div className="bg-table" style={{ marginTop: "5px" }}>
      <div className="com-casino-table-box ">
        {/* Player A */}
        <div className="com-casino-table-child-box bg-table-row">
          <table className="casino-table-poison w-100 common-table-padding ">
            <tbody>
              <tr>
                <td className="text-start responsive-w-60">
                  <div className="common-casino-nation-detail ">
                    <span>Player A </span>
                    {expPlayerA !== undefined && (
                      <div className="casino-nation-book ">
                        <span
                          className={`${
                            expPlayerA >= 0 ? "text-success" : "text-danger"
                          } market-book `}
                        >
                          {formatProfitLoss(expPlayerA)}
                        </span>
                      </div>
                    )}
                  </div>
                </td>
                <td
                  className="back-cell position-relative responsive-w-20"
                  onClick={() => onSelect({ ...playerA, otype: "back" }, data)}
                >
                  {playerA?.gstatus === "SUSPENDED" && (
                    <BetLock content={<div className="lock-img" />} />
                  )}
                  {playerA?.b || 0}
                </td>
                <td
                  className="lay-cell position-relative responsive-w-20"
                  onClick={() => onSelect({ ...playerA, otype: "lay" }, data)}
                >
                  {playerA?.gstatus === "SUSPENDED" && (
                    <BetLock content={<div className="lock-img" />} />
                  )}
                  {playerA?.l || 0}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Player B */}
        <div className="com-casino-table-child-box bg-table-row">
          <table className="casino-table-poison w-100 common-table-padding ">
            <tbody>
              <tr>
                <td className="text-start responsive-w-60">
                  <div className="common-casino-nation-detail ">
                    <span>Player B </span>
                    {expPlayerB !== undefined && (
                      <div className="casino-nation-book ">
                        <span
                          className={`${
                            expPlayerB >= 0 ? "text-success" : "text-danger"
                          } market-book `}
                        >
                          {formatProfitLoss(expPlayerB)}
                        </span>
                      </div>
                    )}
                  </div>
                </td>
                <td
                  className="back-cell position-relative responsive-w-20"
                  onClick={() => onSelect({ ...playerB, otype: "back" }, data)}
                >
                  {playerB?.gstatus === "SUSPENDED" && (
                    <BetLock content={<div className="lock-img" />} />
                  )}
                  {playerB?.b || 0}
                </td>
                <td
                  className="lay-cell position-relative responsive-w-20"
                  onClick={() => onSelect({ ...playerB, otype: "lay" }, data)}
                >
                  {playerB?.gstatus === "SUSPENDED" && (
                    <BetLock content={<div className="lock-img" />} />
                  )}
                  {playerB?.l || 0}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="com-casino-table-box mt-3">
        {/* High / Low Odds */}
        <div className="com-casino-table-child-box bg-table-row">
          <div className="seven-up-down-box">
            <div
              className={`up-box position-relative cursor-pointer`}
              onClick={() =>
                onSelect(
                  {
                    ...visibleHighLow,
                    nat: `${visibleHighLow?.nat} ${lowOdd?.nat}`,
                    subId: lowOdd?.sid,
                    otype: "back",
                    b: lowOdd?.b,
                  },
                  data
                )
              }
            >
              <div className="me-auto">
                {expLow !== undefined && (
                  <span
                    className={`${
                      expLow >= 0 ? "text-success" : "text-danger"
                    } market-book `}
                  >
                    {formatProfitLoss(expLow)}
                  </span>
                )}
              </div>
              <div className="text-end ">
                {visibleHighLow?.gstatus === "SUSPENDED" && (
                  <BetLock content={<div className="lock-img" />} />
                )}
                <div className="up-down-odds">
                  {lowOdd?.b || 0}
                </div>
                <span>Low</span>
              </div>
            </div>

            <div
              className={`down-box position-relative cursor-pointer`}
              onClick={() =>
                onSelect(
                  {
                    ...visibleHighLow,
                    nat: `${visibleHighLow?.nat} ${highOdd?.nat}`,
                    subId: highOdd?.sid,
                    otype: "back",
                    b: highOdd?.b,
                  },
                  data
                )
              }
            >
              <div className="up-down-book"></div>
              <div className="text-start ">
                {visibleHighLow?.gstatus === "SUSPENDED" && (
                  <BetLock content={<div className="lock-img" />} />
                )}
                <div className="up-down-odds">
                  {highOdd?.b || 0}
                </div>
                <span>High</span>
              </div>
              <div className="ms-auto">
                {expHigh !== undefined && (
                  <span
                    className={`${
                      expHigh >= 0 ? "text-success" : "text-danger"
                    } market-book `}
                  >
                    {formatProfitLoss(expHigh)}
                  </span>
                )}
              </div>
            </div>

            <div className="seven-box">
              <img src="/v91/static/front/img/trape-seven.png" alt="Seven" />
            </div>
          </div>
        </div>

        {/* JQK Odds */}
        <div className="com-casino-table-child-box bg-table-row">
          <table className="casino-table-poison w-100 common-table-padding ">
            <tbody>
              <tr>
                <td className="text-start responsive-w-60">
                  <div className="common-casino-nation-detail ">
                    <div className="d-flex align-items-center trap-card ">
                      <img src="/v91/static/front/img/cards/J.png" alt="J" />
                      <img src="/v91/static/front/img/cards/Q.png" alt="Q" />
                      <img src="/v91/static/front/img/cards/K.png" alt="K" />
                    </div>
                    {expJqk !== undefined && (
                      <div className="casino-nation-book">
                        <span
                          className={`${
                            expJqk >= 0 ? "text-success" : "text-danger"
                          } market-book `}
                        >
                          {formatProfitLoss(expJqk)}
                        </span>
                      </div>
                    )}
                  </div>
                </td>
                <td
                  className="back-cell position-relative responsive-w-20"
                  onClick={() =>
                    onSelect(
                      {
                        ...jqkCard,
                        nat: `${jqkCard?.nat} ${jqkOdds?.nat}`,
                        subId: jqkOdds?.sid,
                        b: jqkOdds?.b,
                        otype: "back",
                      },
                      data
                    )
                  }
                >
                  {jqkCard?.gstatus === "SUSPENDED" && (
                    <BetLock content={<div className="lock-img" />} />
                  )}
                  {jqkOdds?.b || 0}
                </td>
                <td
                  className="lay-cell position-relative responsive-w-20"
                  onClick={() => {
                    onSelect(
                      {
                        ...jqkCard,
                        nat: `${jqkCard?.nat} ${jqkOdds?.nat}`,
                        subId: jqkOdds?.sid,
                        l: jqkOdds?.l,
                        otype: "lay",
                      },
                      data
                    );
                  }}
                >
                  {jqkCard?.gstatus === "SUSPENDED" && (
                    <BetLock content={<div className="lock-img" />} />
                  )}
                  {jqkOdds?.l || 0}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Trap;
