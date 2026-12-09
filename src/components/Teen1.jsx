import React from "react";
import "./Trap.css";
import BetLock from "./BetLock";
import { calculateExposure } from "@/libs/casinoExposure";

const Teen1 = ({ data, onSelect, bookBet }) => {
  if (!data || !data.sub) return null;
  const spotsData = bookBet?.spotsData?.find((item) => item?.mid == data?.mid);

  const getExposure = (item) => {
    if (!item) return undefined;
    const spot = spotsData?.sdata?.find((d) => String(d?.sid) === String(item?.sid));
    return spot?.amount !== undefined ? spot.amount : calculateExposure(item, data?.sub, bookBet?.bets);
  };

  const getBet = (name) => data.sub.find((item) => item.nat === name);

  const player = getBet("Player");
  const dealer = getBet("Dealer");

  const upDownPlayerUp = getBet("7 Up Player");
  const upDownPlayerDown = getBet("7 Down Player");
  const upDownDealerUp = getBet("7 Up Dealer");
  const upDownDealerDown = getBet("7 Down Dealer");

  const isPlayerUpBet = Math.abs(getExposure(upDownPlayerUp) || 0) > 0;
  const isPlayerDownBet = Math.abs(getExposure(upDownPlayerDown) || 0) > 0;
  const isDealerUpBet = Math.abs(getExposure(upDownDealerUp) || 0) > 0;
  const isDealerDownBet = Math.abs(getExposure(upDownDealerDown) || 0) > 0;

  const formatProfitLoss = (value) => {
    if (value === undefined || value === null) return "";

    return Number(value)
      .toFixed(3)
      .replace(/\.?0+$/, "");
  };

  const renderTable = (title, back, lay, status, item, profitLoss) => (
    <table className="casino-table-poison w-100 common-table-padding ">
      <tbody>
        <tr>
          <td className="text-start responsive-w-60">
            <div className="common-casino-nation-detail ">
              <span> {title} </span>
              {profitLoss !== undefined && (
                <div className="casino-nation-book ">
                  <span
                    className={`${
                      profitLoss >= 0 ? "text-success" : "text-danger"
                    } market-book `}
                  >
                    {formatProfitLoss(profitLoss)}
                  </span>
                </div>
              )}
            </div>
          </td>
          <td
            className="back-cell position-relative responsive-w-20"
            onClick={() => onSelect({ ...item, otype: "back" })}
          >
            {status === "SUSPENDED" && (
              <BetLock content={<div className="lock-img" />} />
            )}
            {back}
          </td>
          <td
            className="lay-cell position-relative responsive-w-20"
            onClick={() => onSelect({ ...item, otype: "lay" })}
          >
            {status === "SUSPENDED" && (
              <BetLock content={<div className="lock-img" />} />
            )}
            {lay}
          </td>
        </tr>
      </tbody>
    </table>
  );

  const renderUpDownBox = (up, down, isUpDisabled, isDownDisabled) => {
    const downExp = getExposure(down);
    const upExp = getExposure(up);

    return (
      <div className="seven-up-down-box">
        <div
          className={`up-box position-relative ${
            isDownDisabled ? "cursor-not-allowed" : "cursor-pointer"
          }`}
          onClick={() => {
            if (isDownDisabled) return;
            onSelect({ ...down, otype: "back" });
          }}
        >
          {down?.gstatus === "SUSPENDED" && (
            <BetLock content={<div className="lock-img" />} />
          )}
          <div className="me-auto">
            {downExp !== undefined && (
              <span
                className={`${
                  downExp >= 0 ? "text-success" : "text-danger"
                } market-book `}
              >
                {formatProfitLoss(downExp)}
              </span>
            )}
          </div>
          <div className="text-end ">
            <div className="up-down-odds">{down?.b || "-"}</div>
            <span>DOWN</span>
          </div>
        </div>

        <div
          className={`down-box position-relative ${
            isUpDisabled ? "cursor-not-allowed" : "cursor-pointer"
          }`}
          onClick={() => {
            if (isUpDisabled) return;
            onSelect({ ...up, otype: "back" });
          }}
        >
          {up?.gstatus === "SUSPENDED" && (
            <BetLock content={<div className="lock-img" />} />
          )}
          <div className="text-start ">
            <div className="up-down-odds">{up?.b || "-"}</div>
            <span>UP</span>
          </div>
          <div className="ms-auto">
            {upExp !== undefined && (
              <span
                className={`${
                  upExp >= 0 ? "text-success" : "text-danger"
                } market-book `}
              >
                {formatProfitLoss(upExp)}
              </span>
            )}
          </div>
        </div>

        <div className="seven-box">
          <img src="/v91/static/front/img/trape-seven.png" alt="Seven" />
        </div>
      </div>
    );
  };

  return (
    <div className="bg-table" style={{ marginTop: "5px" }}>
      <div className="com-casino-table-box ">
        <div className="com-casino-table-child-box bg-table-row">
          {renderTable(
            "Player",
            player?.b,
            player?.l,
            player?.gstatus,
            player,
            getExposure(player)
          )}
        </div>
        <div className="com-casino-table-child-box bg-table-row">
          {renderTable(
            "Dealer",
            dealer?.b,
            dealer?.l,
            dealer?.gstatus,
            dealer,
            getExposure(dealer)
          )}
        </div>
      </div>
      <div className="com-casino-table-box mt-3">
        <div className="com-casino-table-child-box bg-table-row">
          <h4 class="d-md-none mb-2">Player</h4>
          {renderUpDownBox(
            upDownPlayerUp,
            upDownPlayerDown,
            isPlayerDownBet,
            isPlayerUpBet
          )}
        </div>
        <div className="com-casino-table-child-box bg-table-row">
          <h4 class="d-md-none mb-2">Dealer</h4>
          {renderUpDownBox(
            upDownDealerUp,
            upDownDealerDown,
            isDealerDownBet,
            isDealerUpBet
          )}
        </div>
      </div>
    </div>
  );
};

export default Teen1;
