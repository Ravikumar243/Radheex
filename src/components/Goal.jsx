/* eslint-disable no-unused-vars */
import React from "react";
import Title from "./Title";
import CommonTable from "./CommonTable";
import BetLock from "./BetLock";
import "./Goal.css";
import { formatAmount } from "@/libs/utils";
import { calculateExposure, formatProfitLoss } from "@/libs/casinoExposure";

// Helper to format Back odds and size
const formatBack = (entry, isSuspended, onSelect) => {
  const hasOdds = Number(entry?.b) > 0;
  return (
    <div
      className="back position-relative cursor-pointer common-casino-nation-detail"
      style={{ minWidth: "70px" }}
      onClick={isSuspended || !hasOdds ? undefined : onSelect}
    >
      {isSuspended && <BetLock content={<div className="lock-img" />} />}
      <p className="p-0 m-0 text-center mx-auto">{hasOdds ? entry?.b : "-"}</p>
      <span className="text-center mx-auto">
        {hasOdds ? entry?.bs || "-" : "-"}
      </span>
    </div>
  );
};

// Helper to format Lay odds and size
const formatLay = (entry, isSuspended, onSelect) => {
  const hasOdds = Number(entry?.l) > 0;
  return (
    <div
      className="lay position-relative cursor-pointer common-casino-nation-detail"
      style={{ minWidth: "70px" }}
      onClick={isSuspended || !hasOdds ? undefined : onSelect}
    >
      {isSuspended && <BetLock content={<div className="lock-img" />} />}
      <p className="p-0 m-0 text-center mx-auto">{hasOdds ? entry?.l : "-"}</p>
      <span className="text-center mx-auto">
        {hasOdds ? entry?.ls || "-" : "-"}
      </span>
    </div>
  );
};

// Helper to format Min/Max
const formatMinMax = (entry) => (
  <div className="fancy-min-max text-end ps-1" style={{ maxWidth: "100px" }}>
    <span>Min: {entry?.min != null ? formatAmount(entry.min) : "-"}</span>
    <br />
    <span>Max: {entry?.max != null ? formatAmount(entry.max) : "-"}</span>
  </div>
);

const Goal = ({ data = {}, onSelect, bookBet }) => {
  const rawList =
    Array.isArray(bookBet?.responseDataRaw) && bookBet.responseDataRaw.length > 0
      ? bookBet.responseDataRaw
      : Array.isArray(bookBet?.data?.responseDataRaw) && bookBet.data.responseDataRaw.length > 0
      ? bookBet.data.responseDataRaw
      : null;
  const targetMid = data?.mid ?? data?.t1?.mid ?? data?.t1?.oldgmid ?? data?.gmid;
  const rawSdataList =
    (rawList?.find((item) => targetMid && String(item?.mid) === String(targetMid)))?.sdata ||
    rawList?.[0]?.sdata ||
    null;
  const spotsData = bookBet?.spotsData?.find((item) => item?.mid == data?.mid);

  const subList = Array.isArray(data?.sub) ? data.sub : [];

  const renderRow = (entry, hasLay = false) => {
    const isSuspended =
      entry?.gstatus === "SUSPENDED" || data?.gstatus === "SUSPENDED";
    let spot = spotsData?.sdata?.find((d) => String(d?.sid) === String(entry?.sid));
    if (rawSdataList && rawSdataList.length > 0) {
      const entrySid = entry?.sid != null ? String(entry.sid) : "";
      const rawSpot = rawSdataList.find(
        (d) =>
          entrySid && (String(d?.sid) === entrySid || String(d?.subId) === entrySid)
      );
      if (rawSpot?.amount !== undefined) {
        spot = rawSpot;
      }
    }
    const profitLoss =
      spot?.amount !== undefined
        ? spot.amount
        : calculateExposure(entry, subList, bookBet?.bets);

    const row = {
      "": (
        <div className="common-casino-nation-detail">
          <span>{entry.nat}</span>
          {profitLoss !== undefined && (
            <div className="casino-nation-book market-nation-book text-center w-auto">
              <span
                className={`${
                  profitLoss >= 0
                    ? "text-success"
                    : "text-danger"
                } market-book w-auto`}
              >
                {formatProfitLoss(profitLoss)}
              </span>
            </div>
          )}
        </div>
      ),
      Back: formatBack(entry, isSuspended, () =>
        onSelect({ ...entry, otype: "back" }, data)
      ),
    };

    if (hasLay) {
      row.Lay = formatLay(entry, isSuspended, () =>
        onSelect({ ...entry, otype: "lay" }, data)
      );
    }

    row[" "] = formatMinMax(entry);

    return row;
  };

  const playerList = subList.filter(
    (d) => d.visible !== 0 && d.subtype === "player"
  );
  const playerHasLay = playerList.some((d) => Number(d?.l) > 0);
  const playerColumns = playerHasLay
    ? ["", "Back", "Lay", " "]
    : ["", "Back", " "];
  const playerRows = playerList.map((entry) =>
    renderRow(entry, playerHasLay)
  );

  const goalTypeList = subList.filter(
    (d) =>
      d.visible !== 0 && (d.subtype === "goal" || d.subtype === "method")
  );
  const goalTypeHasLay = goalTypeList.some((d) => Number(d?.l) > 0);
  const goalTypeColumns = goalTypeHasLay
    ? ["", "Back", "Lay", " "]
    : ["", "Back", " "];
  const goalTypeRows = goalTypeList.map((entry) =>
    renderRow(entry, goalTypeHasLay)
  );

  const comboList = subList.filter(
    (d) => d.visible !== 0 && d.subtype === "combo"
  );
  const comboHasLay = comboList.some((d) => Number(d?.l) > 0);
  const comboColumns = comboHasLay
    ? ["", "Back", "Lay", " "]
    : ["", "Back", " "];
  const comboRows = comboList.map((entry) =>
    renderRow(entry, comboHasLay)
  );

  const halfCombo = Math.ceil(comboRows.length / 2);
  const comboCol1 = comboRows.slice(0, halfCombo);
  const comboCol2 = comboRows.slice(halfCombo);

  return (
    <div className="Tie-table goal-main">
      <div className="d-flex flex-wrap justify-content-between">
        {playerRows.length > 0 && (
          <div className="goal-table">
            <Title label="Who Will Goal Next?" className="mt-1" />
            <CommonTable columns={playerColumns} rows={playerRows} />
          </div>
        )}
        {goalTypeRows.length > 0 && (
          <div className="goal-table">
            <Title label="Method Of Next Goal" className="mt-1" />
            <CommonTable columns={goalTypeColumns} rows={goalTypeRows} />
          </div>
        )}
      </div>

      {comboRows.length > 0 && (
        <div className="mt-2">
          <Title label="Combo" className="mt-1" />
          <div className="d-flex flex-wrap justify-content-between">
            <div className="goal-table">
              <CommonTable columns={comboColumns} rows={comboCol1} />
            </div>
            <div className="goal-table">
              <CommonTable columns={comboColumns} rows={comboCol2} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goal;
