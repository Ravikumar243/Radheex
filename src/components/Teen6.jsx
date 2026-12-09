import React from "react";
import "./Teen.css";
import { getSuitSymbol } from "@/libs/utils";
import BetLock from "./BetLock";

const Teen6 = ({ data, onSelect, bookBet }) => {
  const spotsData = bookBet?.spotsData?.find((item) => item?.mid == data?.mid);
  const getOddsValue = (subtype, natContains) => {
    const item = data?.sub?.find(
      (item) => item.subtype === subtype && item.nat.includes(natContains)
    );
    if (!item) return { profitLoss: undefined };

    const bets = bookBet?.bets || [];

    if (subtype === "teen6") {
      const group = ["Player A", "Player B"];
      let totalPL = 0;
      let hasBetsInGroup = false;

      for (const bet of bets) {
        const betItem = data?.sub?.find((s) => s.sid === bet.sectionId);
        if (!betItem) continue;

        if (betItem.subtype === "teen6") {
          hasBetsInGroup = true;
          const betAmount = Number(bet.amount);
          const betOdds = parseFloat(bet.odds || bet.uRate || 0);

          if (betItem.nat === item.nat) {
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
  const getCardOdds = (subtype) => {
    const item = data?.sub.find(
      (item) => item.subtype === subtype && item?.odds?.length > 0
    );
    return { ...item };
  };

  const renderSuitBoxes = () => {
    const item = getCardOdds("suit");
    return item?.odds?.map((odd) => (
      <div className="teen2other-child">
        <div
          className="casino-odds-box back d-flex justify-content-between position-relative"
          style={{ padding: "5px 10px" }}
          key={odd.sid}
          onClick={() =>
            onSelect({
              ...item,
              otype: "back",
              nat: `${item?.nat}/${odd?.nat}`,
              subId: odd?.sid,
              b: odd.b,
            })
          }
        >
          {item?.gstatus === "SUSPENDED" && (
            <BetLock content={<div className="lock-img" />} />
          )}
          <span>{getSuitSymbol(odd.nat)}</span>
          <div className="">
            <span>{odd.b}</span>
            {spotsData?.sdata?.find(
              (data) => data?.subId === odd?.sid && item?.sid === data?.sid
            ) && (
              <div className="casino-nation-book  text-center">
                <span
                  className={`${
                    spotsData?.sdata?.find(
                      (data) =>
                        data?.subId === odd?.sid && item?.sid === data?.sid
                    )?.amount >= 0
                      ? "text-success"
                      : "text-danger"
                  } market-book `}
                >
                  {
                    spotsData?.sdata?.find(
                      (data) =>
                        data?.subId === odd?.sid && item?.sid === data?.sid
                    )?.amount
                  }
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    ));
  };

  const renderOddEvenBoxes = () => {
    const item = getCardOdds("oddeven");
    return item?.odds?.map((odd) => (
      <div className="teen2other-child">
        <div
          className="casino-odds-box back  d-flex justify-content-between p-2 position-relative"
          style={{ padding: "5px 10px" }}
          onClick={() =>
            onSelect({
              ...item,
              otype: "back",
              nat: `${item?.nat}/${odd?.nat}`,
              subId: odd?.sid,
              b: odd.b,
            })
          }
          key={odd.sid}
        >
          {item?.gstatus === "SUSPENDED" && (
            <BetLock content={<div className="lock-img" />} />
          )}
          <span>{odd.nat}</span>
          <div>
            <span>{odd.b}</span>
            {spotsData?.sdata?.find(
              (data) => data?.subId === odd?.sid && item?.sid === data?.sid
            ) && (
              <div className="casino-nation-book  text-center">
                <span
                  className={`${
                    spotsData?.sdata?.find(
                      (data) =>
                        data?.subId === odd?.sid && item?.sid === data?.sid
                    )?.amount >= 0
                      ? "text-success"
                      : "text-danger"
                  } market-book `}
                >
                  {
                    spotsData?.sdata?.find(
                      (data) =>
                        data?.subId === odd?.sid && item?.sid === data?.sid
                    )?.amount
                  }
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    ));
  };

  const renderCardImages = () => {
    const cardData = getCardOdds("cards");
    return cardData?.odds?.map((item, idx) => {
      const cardLabel =
        item.nat.replace("Card ", "") === "A"
          ? "A"
          : item.nat.replace("Card ", "");
      return (
        <div className="card-odd-box-ab cursor-pointer" key={idx}>
          <div className="casino-nation-book text-center">
            <strong>{item.b}</strong>
          </div>
          <div
            className="position-relative"
            onClick={() =>
              onSelect({
                ...cardData,
                otype: "back",
                nat: `${cardData?.nat}/${item?.nat}`,
                subId: item?.sid,
                b: item.b,
              })
            }
          >
            {cardData?.gstatus === "SUSPENDED" && (
              <BetLock content={<div className="lock-img" />} />
            )}
            <img
              src={`/v91/static/front/img/cards/${cardLabel}.png`}
              alt={`Card ${cardLabel}`}
            />
          </div>
          <div className="text-center">
            <span
              className={`${
                spotsData?.sdata?.find(
                  (data) =>
                    data?.subId === item?.sid && cardData?.sid === data?.sid
                )?.amount >= 0
                  ? "text-success"
                  : "text-danger"
              } market-book `}
            >
              {
                spotsData?.sdata?.find(
                  (data) =>
                    data?.subId === item?.sid && cardData?.sid === data?.sid
                )?.amount
              }
            </span>
          </div>
        </div>
      );
    });
  };

  const renderMainTable = (player) => {
    const main = getOddsValue("teen6", player);
    return (
      <table className="casino-table-poison w-100 common-table-padding ">
        <thead>
          <tr>
            <th className="text-star responsive-w-60 text-start">{player} </th>
            <th className="back-header responsive-w-20">Back</th>
            <th className="lay-header responsive-w-20">Lay</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="text-start responsive-w-60">
              <div className="common-casino-nation-detail">
                <span>Main</span>
                {main?.profitLoss !== undefined && (
                  <div className="casino-nation-book ">
                    <span
                      className={`${
                        main?.profitLoss >= 0 ? "text-success" : "text-danger"
                      } market-book `}
                    >
                      {formatProfitLoss(main?.profitLoss)}
                    </span>
                  </div>
                )}
              </div>
            </td>
            <td
              className="back-cell position-relative responsive-w-20"
              onClick={() => onSelect({ ...main, otype: "back" })}
            >
              {" "}
              {main?.gstatus === "SUSPENDED" && (
                <BetLock content={<div className="lock-img" />} />
              )}
              {main?.b || 0}
            </td>
            <td
              className="lay-cell position-relative responsive-w-20"
              onClick={() => onSelect({ ...main, otype: "lay" })}
            >
              {" "}
              {main?.gstatus === "SUSPENDED" && (
                <BetLock content={<div className="lock-img" />} />
              )}
              {main?.l || 0}
            </td>
          </tr>
        </tbody>
      </table>
    );
  };

  const renderOverUnder = (player) => {
    const under = getOddsValue("uo", `${player} Under`);
    const over = getOddsValue("uo", `${player} Over`);
    return (
      <div className="com-casino-table-box  under-over-row pe-0">
        <div className="uo-box">
          <table className="casino-table-poison w-100 common-table-padding ">
            <tbody>
              <tr>
                <td className="text-start responsive-w-70">
                  <div className="common-casino-nation-detail ">
                    <span> Under 21</span>
                    {under?.profitLoss !== undefined && (
                      <div className="casino-nation-book ">
                        <span
                          className={`${
                            under?.profitLoss >= 0
                              ? "text-success"
                              : "text-danger"
                          } market-book `}
                        >
                          {formatProfitLoss(under?.profitLoss)}
                        </span>
                      </div>
                    )}
                  </div>
                </td>
                <td
                  className="back-cell position-relative responsive-w-30"
                  onClick={() => onSelect({ ...under, otype: "back" })}
                >
                  {" "}
                  {under?.gstatus === "SUSPENDED" && (
                    <BetLock content={<div className="lock-img" />} />
                  )}
                  {under?.b || "0"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="uo-box">
          <table className="casino-table-poison w-100 common-table-padding ">
            <tbody>
              <tr>
                <td className="text-start responsive-w-70">
                  <div className="common-casino-nation-detail ">
                    <span> Over 22</span>
                    {over?.profitLoss !== undefined && (
                      <div className="casino-nation-book ">
                        <span
                          className={`${
                            over?.profitLoss >= 0
                              ? "text-success"
                              : "text-danger"
                          } market-book `}
                        >
                          {formatProfitLoss(over?.profitLoss)}
                        </span>
                      </div>
                    )}
                  </div>
                </td>
                <td
                  className="back-cell position-relative responsive-w-30"
                  onClick={() => onSelect({ ...over, otype: "back" })}
                >
                  {" "}
                  {over?.gstatus === "SUSPENDED" && (
                    <BetLock content={<div className="lock-img" />} />
                  )}
                  {over?.b || "0"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-table" style={{ marginTop: "5px" }}>
      <div className="com-casino-table-box">
        <div className="com-casino-table-child-box bg-table-row">
          {renderMainTable("Player A")}
          {renderOverUnder("Player A")}
        </div>
        <div className="com-casino-table-child-box mt-2 mt-md-0 bg-table-row">
          {renderMainTable("Player B")}
          {renderOverUnder("Player B")}
        </div>
      </div>
      <div className="teen2other mt-3 ">
        {renderSuitBoxes()}
        {renderOddEvenBoxes()}
      </div>
      <div
        className="d-flex justify-content-center flex-wrap mt-3 bg-table-row"
        style={{ padding: "10px 10px 0px 10px" }}
      >
        {renderCardImages()}
      </div>
    </div>
  );
};

export default Teen6;
