import React from "react";
import { getSuitSymbol } from "@/libs/utils";
import BetLock from "./BetLock";

const Dt6 = ({ data, onSelect, bookBet }) => {
  const sub = data?.sub || [];
  const spotsData = bookBet?.spotsData?.find((item) => item?.mid == data?.mid);
  const getOdds = (nat) => {
    const item = sub.find((item) => item.nat === nat);
    if (!item) return { profitLoss: undefined };

    const bets = bookBet?.bets || [];

    if (nat === "Dragon" || nat === "Tiger") {
      const group = ["Dragon", "Tiger"];
      let totalPL = 0;
      let hasBetsInGroup = false;

      for (const bet of bets) {
        const betItem = sub.find((s) => s.sid === bet.sectionId);
        if (!betItem) continue;

        if (group.includes(betItem.nat)) {
          hasBetsInGroup = true;
          const betAmount = Number(bet.amount);
          const betOdds = parseFloat(bet.odds || bet.uRate || 0);

          if (betItem.nat === nat) {
            if (bet.betType === "lay") {
              totalPL -= betAmount * (betOdds - 1);
            } else {
              totalPL += betAmount * (betOdds - 1);
            }
          } else {
            if (bet.betType === "lay") {
              totalPL += betAmount;
            } else {
              totalPL -= betAmount;
            }
          }
        }
      }

      const profitLoss = hasBetsInGroup ? totalPL : undefined;
      return { ...item, profitLoss };
    } else {
      const matchingBets = bets.filter((bet) => bet.sectionId == item?.sid);
      if (matchingBets.length > 0) {
        const totalExposure = matchingBets.reduce((sum, bet) => sum - Number(bet.amount), 0);
        return { ...item, profitLoss: totalExposure };
      } else {
        return { ...item, profitLoss: undefined };
      }
    }
  };
  
  const rows = {
    main: ["Dragon", "Tiger"],
    evenOdd: ["Even", "Odd"],
    redBlack: ["Red", "Black"],
    suits: ["Spade", "Heart", "Club", "Diamond"],
  };
const formatProfitLoss = (value) => {
  if (value === undefined || value === null) return "";

  return Number(value)
    .toFixed(3)
    .replace(/\.?0+$/, "");
};

  const renderCell = (nat, type = "b") => {
    const odds = getOdds(nat);
    const value = odds?.[type] ?? "-";
    return (
      <td
        className={`position-relative responsive-w-20 p-0
 ${type === "l" ? "lay-header" : "back-cell"}`}
        onClick={() =>
          onSelect({ ...odds, otype: type === "l" ? "lay" : "back" }, data)
        }
      >
        {odds?.gstatus === "SUSPENDED" && (
          <BetLock content={<div className="lock-img" />} />
        )}
        <div className="common-casino-nation-detail text-center">
          <span className="mx-auto">{value}</span>
          {odds?.etype !== "match" && odds?.profitLoss !== undefined && (
            <span
              className={`${
                odds?.profitLoss >= 0 ? "text-success" : "text-danger"
              } market-book casino-nation-book mx-auto`}
            >
              {formatProfitLoss(odds?.profitLoss)}
            </span>
          )}
        </div>
      </td>
    );
  };

  const renderMainTable = () => (
    <table className="casino-table-poison w-100 common-table-padding bg-table-row">
      <thead>
        <tr>
          <th className="responsive-w-60"></th>
          <th className="back-header responsive-w-20">Back</th>
          <th className="lay-header responsive-w-20">Lay</th>
        </tr>
      </thead>
      <tbody>
        {rows.main.map((side) => (
          <tr key={side}>
            <td className="text-start responsive-w-60">
              <div className="common-casino-nation-detail ">
                <span>{side}</span>
                {getOdds(side)?.profitLoss !== undefined && (
                  <span
                    className={`${
                      getOdds(side)?.profitLoss >= 0
                        ? "text-success"
                        : "text-danger"
                    } market-book casino-nation-book `}
                  >
                    {/* {getOdds(side)?.profitLoss} */}
                    {formatProfitLoss(getOdds(side)?.profitLoss)}
                  </span>
                )}
              </div>
            </td>
            {renderCell(side, "b")}
            {renderCell(side, "l")}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderPairBox = () => (
    <div className="border p-2 text-center bg-table-row">
      <p className="p-0 m-0 ">
        <b>{getOdds("Pair")?.b ?? "-"}</b>
      </p>
      <div
        className="casino-odds-box-theme p-2 position-relative cursor-pointer"
        onClick={() => onSelect({ ...getOdds("Pair"), otype: "back" }, data)}
      >
        {getOdds("Pair")?.gstatus === "SUSPENDED" && (
          <BetLock content={<div className="lock-img" />} />
        )}
        <b>Pair</b>
      </div>
      {getOdds("Pair")?.profitLoss !== undefined && (
        <div>
          <span
            className={`casino-nation-book  ${
              getOdds("Pair")?.profitLoss >= 0 ? "text-success" : "text-danger"
            } market-book `}
          >
            {/* {getOdds("Pair")?.profitLoss} */}
            {formatProfitLoss(getOdds("Pair")?.profitLoss)}
          </span>
        </div>
      )}
    </div>
  );

  const renderEvenOddTable = () => (
    <table className="casino-table-poison w-100 common-table-padding bg-table-row">
      <thead>
        <tr>
          <th className="responsive-w-60"></th>
          {rows.evenOdd.map((label) => (
            <th key={label} className="back-header responsive-w-20">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.main.map((side) => (
          <tr key={side}>
            <td className="text-start responsive-w-60">{side}</td>
            {rows.evenOdd.map((eo) => renderCell(`${side} ${eo}`, "b"))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderRedBlackTable = () => (
    <table className="casino-table-poison w-100 common-table-padding bg-table-row">
      <thead>
        <tr>
          <th className="responsive-w-60"></th>
          <th className="back-header responsive-w-20">
            <span className="me-1">Red</span>
            <span className="card-icon">
              <span className="card-red me-1">{"{"}</span>
              <span className="card-red">{"["}</span>
            </span>
          </th>
          <th className="back-header responsive-w-20">
            <span className="me-1">Black</span>
            <span className="card-icon">
              <span className="card-black me-1">{"}"}</span>
              <span className="card-black">{"]"}</span>
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.main.map((side) => (
          <tr key={side}>
            <td className="text-start responsive-w-20">{side}</td>
            {renderCell(`${side} Red`, "b")}
            {renderCell(`${side} Black`, "b")}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const renderSuitTable = () => (
    <table className="casino-table-poison w-100 common-table-padding bg-table-row">
      <thead>
        <tr>
          <th className="responsive-w-20"></th>
          {rows.suits.map((suit) => (
            <th key={suit} className="responsive-w-20">
              {getSuitSymbol(suit)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.main.map((side) => (
          <tr key={side} className="responsive-w-20">
            <td className="text-start responsive-w-20">{side}</td>
            {rows.suits.map((suit) => renderCell(`${side} ${suit}`, "b"))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <div className="lock-top bg-table" style={{ marginTop: "5px" }}>
      <div className="com-casino-table-box ">
        <div className="com-casino-table-child-box ">{renderMainTable()}</div>
        <div className="com-casino-table-child-box ">{renderPairBox()}</div>
      </div>
      <div className="com-casino-table-box mt-3">
        <div className="com-casino-table-child-box ">
          {renderEvenOddTable()}
        </div>
        <div className="com-casino-table-child-box ">
          {renderRedBlackTable()}
        </div>
      </div>
      <div className="com-casino-table-box mt-3">
        <div className="w-100">{renderSuitTable()}</div>
      </div>
    </div>
  );
};

export default Dt6;
