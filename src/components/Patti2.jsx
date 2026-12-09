import React from "react";
import BetLock from "./BetLock";

const Patti2 = ({ data, onSelect, bookBet }) => {
  const spotsData = bookBet?.spotsData?.find((item) => item?.mid == data?.mid);
  const getItem = (name) => {
    const item = data?.sub?.find((x) => x.nat === name);
    if (!item) return { profitLoss: undefined };

    const bets = bookBet?.bets || [];

    if (name === "Player A" || name === "Player B") {
      const group = ["Player A", "Player B"];
      let totalPL = 0;
      let hasBetsInGroup = false;

      for (const bet of bets) {
        const betItem = data?.sub?.find((s) => s.sid === bet.sectionId);
        if (!betItem) continue;

        if (group.includes(betItem.nat)) {
          hasBetsInGroup = true;
          const betAmount = Number(bet.amount);
          const betOdds = parseFloat(bet.odds || bet.uRate || 0);

          if (betItem.nat === name) {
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
    } else if (name === "Total A" || name === "Total B") {
      const matchingBets = bets.filter((bet) => bet.sectionId == item?.sid);
      if (matchingBets.length > 0) {
        const profitLoss = matchingBets.reduce((sum, bet) => sum + (bet.betType === "lay" ? -Number(bet.amount) : Number(bet.amount) * (parseFloat(bet.odds || bet.uRate || 0) - 1)), 0);
        return { ...item, profitLoss };
      } else {
        return { ...item, profitLoss: undefined };
      }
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
const formatProfitLoss = (value) => {
  if (value === undefined || value === null) return "";

  return Number(value)
    .toFixed(3)
    .replace(/\.?0+$/, "");
};
  const renderRow = (name, colSpan = 1, isTotal = false) => {
    const item = getItem(name);
    const isSuspended = item?.gstatus === "SUSPENDED";

    if (!item) return null;

    return (
      <tr>
        <td className="text-start responsive-w-60">
          <div className="common-casino-nation-detail ">
            <span>{item.nat}</span>

            {item?.profitLoss !== undefined && (
              <div className="casino-nation-book ">
                <span
                  className={`${
                    item?.profitLoss >= 0 ? "text-success" : "text-danger"
                  } market-book `}
                >
                  {formatProfitLoss(item?.profitLoss)}
                </span>
              </div>
            )}
          </div>
        </td>
        {colSpan === 2 ? (
          <td
            className="back-cell text-center position-relative p-0 responsive-w-40 font-18"
            colSpan={2}
            onClick={() => onSelect({ ...item, otype: "back" }, data)}
          >
            {isSuspended && <BetLock content={<div className="lock-img" />} />}
            {item.b}
          </td>
        ) : (
          <>
            <td
              className={`${
                isTotal ? "lay-cell" : "back-cell"
              } position-relative p-0 responsive-w-20 font-18`}
              onClick={() =>
                onSelect({ ...item, otype: isTotal ? "lay" : "back" }, data)
              }
            >
              {isTotal && (
                <span
                  className="d-block"
                  style={{ fontSize: "12px", fontWeight: 100 }}
                >
                  {item.l}
                </span>
              )}
              {isSuspended && (
                <BetLock content={<div className="lock-img" />} />
              )}
              {isTotal ? item?.lbhav : item.b}
            </td>
            <td
              className={`${
                !isTotal ? "lay-cell" : "back-cell"
              } position-relative p-0 responsive-w-20`}
              onClick={() =>
                onSelect({ ...item, otype: !isTotal ? "lay" : "back" }, data)
              }
            >
              {isTotal && (
                <span
                  className="d-block"
                  style={{ fontSize: "12px", fontWeight: 100 }}
                >
                  {item.b}
                </span>
              )}
              {isSuspended && (
                <BetLock content={<div className="lock-img" />} />
              )}
              {isTotal ? item?.bbhav : item.l}
            </td>
          </>
        )}
      </tr>
    );
  };

  const colorItem = getItem("Color Plus");

  return (
    <div className="bg-table" style={{ marginTop: "5px" }}>
      <div className="com-casino-table-box ">
        <div className="com-casino-table-child-box ">
          <table className="casino-table-poison w-100 common-table-padding bg-table-row">
            <tbody>
              {renderRow("Player A")}
              {renderRow("Mini Baccarat A", 2)}
              {renderRow("Total A", 1, true)}
            </tbody>
          </table>
        </div>
        <div className="com-casino-table-child-box ">
          <table className="casino-table-poison w-100 common-table-padding bg-table-row">
            <tbody>
              {renderRow("Player B")}
              {renderRow("Mini Baccarat B", 2)}
              {renderRow("Total B", 1, true)}
            </tbody>
          </table>
        </div>
      </div>

      <div
        className="casino-odds-box back-cell mt-2 position-relative font-18 lock-top"
        onClick={() => onSelect({ ...colorItem, otype: "back" }, data)}
      >
        {colorItem?.gstatus === "SUSPENDED" && (
          <BetLock content={<div className="lock-img" />} />
        )}
        {colorItem?.nat}
        {colorItem?.profitLoss !== undefined && (
          <div>
            <span
              className={`${
                colorItem?.profitLoss >= 0 ? "text-success" : "text-danger"
              } market-book `}
            >
              {formatProfitLoss(colorItem?.profitLoss)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default Patti2;
