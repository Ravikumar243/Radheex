import React from "react";
import "./Poison.css";
import BetLock from "./BetLock";

const Poison = ({ onSelect, data, type, bookBet }) => {
  const subBets = data?.sub || [];

  const spotsData = bookBet?.spotsData?.find(
    (item) => item?.mid == data?.mid
  );

  const getBet = (nat) => {
    const item = subBets?.find((b) => b?.nat === nat);
    if (!item) return { profitLoss: undefined };

    const bets = bookBet?.bets || [];

    if (nat === "Player A" || nat === "Player B") {
      const group = ["Player A", "Player B"];
      let totalPL = 0;
      let hasBetsInGroup = false;

      for (const bet of bets) {
        const betItem = subBets.find((s) => s.sid === bet.sectionId);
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
  const formatProfitLoss = (value) => {
    if (value === undefined || value === null) return "";

    return Number(value)
      .toFixed(3)
      .replace(/\.?0+$/, "");
  };
  const renderBetCell = (nat) => {
    const bet = getBet(nat);

    return (
      <td
        className="back-cell position-relative responsive-w-20 p-0"
        key={nat}
        onClick={() => onSelect({ ...bet, otype: "back" }, data)}
      >
        {bet?.gstatus === "SUSPENDED" && (
          <BetLock content={<div className="lock-img" />} />
        )}

        <div className="common-casino-nation-detail">
          <span className="text-center mx-auto">
            {bet?.b || "0"}
          </span>

          {bet?.profitLoss !== undefined && (
            <div className="casino-nation-book market-nation-book text-center">
              <span
                className={`${bet.profitLoss >= 0
                  ? "text-success"
                  : "text-danger"
                  } market-book mx-auto`}
              >
                {formatProfitLoss(bet.profitLoss)}
              </span>
            </div>
          )}
        </div>
      </td>
    );
  };

  return (
    <div
      className="casino-wrapper d-flex flex-column flex-md-row justify-content-between lock-top bg-table"
      style={{ marginTop: "5px" }}
    >
      <div className="casino-table-left-box">
        <table className="casino-table-poison w-100 casino-table-common common-table-padding">
          <thead>
            <tr>
              <th className="responsive-w-60"></th>
              <th className="back-header responsive-w-20">
                Back
              </th>
              <th className="lay-header responsive-w-20">
                Lay
              </th>
            </tr>
          </thead>

          <tbody>
            {["Player A", "Player B"].map((name) => {
              const bet = getBet(name);

              return (
                <tr key={name}>
                  <td className="text-start responsive-w-60">
                    <div className="common-casino-nation-detail">
                      <span className="white-space-nowrap">
                        {name}
                      </span>

                      {bet?.profitLoss !== undefined && (
                        <div className="casino-nation-book market-nation-book w-auto">
                          <span
                            className={`${bet.profitLoss >= 0
                              ? "text-success"
                              : "text-danger"
                              } market-book w-auto`}
                          >
                            {formatProfitLoss(bet.profitLoss)}
                          </span>
                        </div>
                      )}
                    </div>
                  </td>

                  <td
                    className="back-cell position-relative responsive-w-20"
                    onClick={() =>
                      onSelect(
                        { ...bet, otype: "back" },
                        data
                      )
                    }
                  >
                    {bet?.gstatus === "SUSPENDED" && (
                      <BetLock content={<div className="lock-img" />} />
                    )}

                    {formatProfitLoss(bet?.b || "0")}
                  </td>

                  <td
                    className="lay-cell position-relative responsive-w-20"
                    onClick={() =>
                      onSelect(
                        { ...bet, otype: "lay" },
                        data
                      )
                    }
                  >
                    {bet?.gstatus === "SUSPENDED" && (
                      <BetLock content={<div className="lock-img" />} />
                    )}

                    {formatProfitLoss(bet?.l || "0")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>


      <div className="casino-table-right-box joker-other-odds">
        <table className="casino-table-poison w-100 casino-table-common common-table-padding">
          <thead>
            <tr>
              <th className="responsive-w-20"></th>
              <th className="responsive-w-20">Even</th>
              <th className="responsive-w-20">Odd</th>

              <th className="responsive-w-20">
                Red
                <span className="card-icon ms-1">
                  <span className="card-red">{"{"}</span>
                  <span className="card-red">{"["}</span>
                </span>
              </th>

              <th className="responsive-w-20">
                Black
                <span className="card-icon ms-1">
                  <span className="card-black">{"}"}</span>
                  <span className="card-black">{"]"}</span>
                </span>
              </th>
            </tr>
          </thead>


          <tbody>

            <tr>
              <td className="text-start responsive-w-20">
                {type}
              </td>

              {["Even", "Odd", "Red", "Black"].map((nat) =>
                renderBetCell(`${type} ${nat}`)
              )}

            </tr>
            <tr>
              <td></td>

              <td className="back-cell bg-transparent">
                <span className="card-icon">
                  <span className="card-black">{"}"}</span>
                </span>
              </td>

              <td className="back-cell bg-transparent">
                <span className="card-icon">
                  <span className="card-red">{"{"}</span>
                </span>
              </td>

              <td className="back-cell bg-transparent">
                <span className="card-icon">
                  <span className="card-red">{"["}</span>
                </span>
              </td>

              <td className="back-cell bg-transparent">
                <span className="card-icon">
                  <span className="card-black">{"]"}</span>
                </span>
              </td>
            </tr>
            <tr>
              <td className="text-start responsive-w-20">
                {type}
              </td>

              {["Spade", "Heart", "Diamond", "Club"].map((nat) =>
                renderBetCell(`${type} ${nat}`)
              )}

            </tr>

          </tbody>
        </table>
      </div>

    </div>
  );
};

export default Poison;