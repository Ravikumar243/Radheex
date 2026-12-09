import React from "react";
import "./Teen33.css";
import BetLock from "./BetLock";
import { calculateExposure } from "@/libs/casinoExposure";

const Card32eu = ({ data, onSelect, bookBet }) => {
  const sub = data?.sub || [];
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

  const getByName = (name) => {
    const item = sub.find((item) => item.nat === name);
    if (!item) return { profitLoss: undefined };

    if (rawSdataList && rawSdataList.length > 0) {
      const itemSid = item?.sid != null ? String(item.sid) : "";
      const nat = String(name || "").toLowerCase();
      let mappedSid = "";
      if (nat === "player 8" || nat.includes("player 8")) mappedSid = "1";
      else if (nat === "player 9" || nat.includes("player 9")) mappedSid = "2";
      else if (nat === "player 10" || nat.includes("player 10")) mappedSid = "3";
      else if (nat === "player 11" || nat.includes("player 11")) mappedSid = "4";

      const spot = rawSdataList.find(
        (d) =>
          (itemSid && (String(d?.sid) === itemSid || String(d?.subId) === itemSid)) ||
          (mappedSid && (String(d?.sid) === mappedSid || String(d?.subId) === mappedSid))
      );
      if (spot?.amount !== undefined) {
        return { ...item, profitLoss: spot.amount };
      }
    }
    const profitLoss = calculateExposure(item, sub, bookBet?.bets);
    return { ...item, profitLoss };
  };
const formatProfitLoss = (value) => {
  if (value === undefined || value === null) return "";

  return Number(value)
    .toFixed(3)
    .replace(/\.?0+$/, "");
};
  const renderStatus = (item, value) => (
    <>
      {item?.gstatus === "SUSPENDED" && (
        <BetLock content={<div className="lock-img" />} />
      )}
      {value}
    </>
  );

  return (
    <div className="bg-table" style={{ marginTop: "5px" }}>
      <div className="com-casino-table-box ">
        <div className="com-casino-table-child-box bg-table-row">
          <table className="casino-table-poison w-100 common-table-padding ">
            <thead>
              <tr>
                <th className="text-start responsive-w-60"></th>
                <th className="back-header responsive-w-20">Back</th>
                <th className="lay-header responsive-w-20">Lay</th>
              </tr>
            </thead>
            <tbody>
              {[8, 9, 10, 11].map((p) => {
                const item = getByName(`Player ${p}`);
                return (
                  <tr key={p}>
                    <td className="text-start responsive-w-60">
                      <div className="common-casino-nation-detail ">
                        <span>Player {p}</span>
                        {item?.profitLoss !== undefined && (
                          <span
                            className={`${
                              item?.profitLoss >= 0
                                ? "text-success"
                                : "text-danger"
                            } market-book casino-nation-book `}
                          >
                            {formatProfitLoss(item?.profitLoss)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td
                      className="back-cell position-relative responsive-w-20"
                      onClick={() => onSelect({ ...item, otype: "back" }, data)}
                    >
                      {renderStatus(item, item?.b || 0)}
                    </td>
                    <td
                      className="lay-cell position-relative responsive-w-20"
                      onClick={() => onSelect({ ...item, otype: "lay" }, data)}
                    >
                      {renderStatus(item, item?.l || 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="com-casino-table-child-box bg-table-row">
          <table className="casino-table-poison w-100 common-table-padding ">
            <thead>
              <tr>
                <th className="text-start responsive-w-60"></th>
                <th className="back-header responsive-w-20">Odd</th>
                <th className="back-header responsive-w-20">Even</th>
              </tr>
            </thead>
            <tbody>
              {[8, 9, 10, 11].map((p) => {
                const oddItem = getByName(`Player ${p} Odd`);
                const evenItem = getByName(`Player ${p} Even`);
                return (
                  <tr key={p}>
                    <td className="text-start responsive-w-60">Player {p}</td>
                    <td
                      className="back-cell position-relative responsive-w-20 p-0"
                      onClick={() =>
                        onSelect({ ...oddItem, otype: "back" }, data)
                      }
                    >
                      <div className="common-casino-nation-detail text-center">
                        <span className="mx-auto">
                          {renderStatus(oddItem, oddItem?.b || 0)}
                        </span>
                        {oddItem?.profitLoss !== undefined && (
                          <span
                            className={`${
                              oddItem?.profitLoss >= 0
                                ? "text-success"
                                : "text-danger"
                            } market-book casino-nation-book mx-auto`}
                          >
                            {formatProfitLoss(oddItem?.profitLoss)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td
                      className="back-cell position-relative responsive-w-20 p-0"
                      onClick={() =>
                        onSelect({ ...evenItem, otype: "back" }, data)
                      }
                    >
                      <div className="common-casino-nation-detail ">
                        <span className="mx-auto">
                          {renderStatus(evenItem, evenItem?.b || 0)}
                        </span>

                        {evenItem?.profitLoss !== undefined && (
                          <span
                            className={`${
                              evenItem?.profitLoss >= 0
                                ? "text-success"
                                : "text-danger"
                            } market-book casino-nation-book mx-auto`}
                          >
                            {formatProfitLoss(evenItem?.profitLoss)}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="com-casino-table-box mt-3">
        <div className="com-casino-table-child-box bg-table-row">
          <table className="casino-table-poison w-100 common-table-padding ">
            <thead>
              <tr>
                <th className="text-start responsive-w-60"></th>
                <th className="back-header responsive-w-20">Back</th>
                <th className="lay-header responsive-w-20">Lay</th>
              </tr>
            </thead>
            <tbody>
              {[
                "Any Three Card Black",
                "Any Three Card Red",
                "Two Black Two Red",
              ].map((label) => {
                const item = getByName(label);
                return (
                  <tr key={label}>
                    <td className="text-start responsive-w-60">
                      <div className="common-casino-nation-detail ">
                        <span>{label}</span>

                        {item?.profitLoss !== undefined && (
                          <span
                            className={`${
                              item?.profitLoss >= 0
                                ? "text-success"
                                : "text-danger"
                            } market-book casino-nation-book `}
                          >
                            {formatProfitLoss(item?.profitLoss)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td
                      className="back-cell position-relative responsive-w-20"
                      onClick={() => onSelect({ ...item, otype: "back" }, data)}
                    >
                      {renderStatus(item, item?.b || 0)}
                    </td>
                    <td
                      className="lay-cell position-relative responsive-w-20"
                      onClick={() => onSelect({ ...item, otype: "lay" }, data)}
                    >
                      {renderStatus(item, item?.l || 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="com-casino-table-child-box bg-table-row">
          <table className="casino-table-poison w-100 common-table-padding ">
            <thead>
              <tr>
                <th className="text-start responsive-w-60"></th>
                <th className="back-header responsive-w-40">Back</th>
              </tr>
            </thead>
            <tbody>
              {["8 & 9 Total", "10 & 11 Total"].map((label) => {
                const item = getByName(label);
                return (
                  <tr key={label}>
                    <td className="text-start responsive-w-60">{label}</td>
                    <td
                      className="back-cell position-relative responsive-w-40 p-0"
                      onClick={() => onSelect({ ...item, otype: "back" }, data)}
                    >
                      <div className="common-casino-nation-detail ">
                        <span className="mx-auto">
                          {renderStatus(item, item?.b || 0)}
                        </span>

                        {item?.profitLoss !== undefined && (
                          <span
                            className={`${
                              item?.profitLoss >= 0
                                ? "text-success"
                                : "text-danger"
                            } market-book casino-nation-book  mx-auto`}
                          >
                            {formatProfitLoss(item?.profitLoss)}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="com-casino-table-box mt-3 bg-table-row">
        <table className="casino-table-poison w-100 lock-top">
          <thead>
            <tr>
              <th colSpan={5} className="p-0 mb-2">
                {sub.filter((item) => item.nat.includes("Single"))?.[0]?.b}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              {sub
                .filter((item) => item.nat.includes("Single"))
                .slice(0, 5)
                .map((item, idx) => {
                  const singleItem = getByName(item.nat);
                  return (
                    <td
                      className="back-cell position-relative responsive-w-20     "
                      style={{ padding: "5px 0px" }}
                      key={`row1-${idx}`}
                      onClick={() => onSelect({ ...singleItem, otype: "back" }, data)}
                    >
                      <span className="casino-font">
                        {" "}
                        {renderStatus(
                          singleItem,
                          singleItem?.nat?.replace("Single", "").trim()
                        )}
                      </span>
                      {singleItem?.profitLoss !== undefined && (
                        <div>
                          {" "}
                          <span
                            className={`${
                              singleItem?.profitLoss >= 0 ? "text-success" : "text-danger"
                            } market-book `}
                          >
                            {formatProfitLoss(singleItem?.profitLoss)}
                          </span>
                        </div>
                      )}
                    </td>
                  );
                })}
            </tr>
            <tr>
              {sub
                .filter((item) => item.nat.includes("Single"))
                .slice(5, 10)
                .map((item, idx) => {
                  const singleItem = getByName(item.nat);
                  return (
                    <td
                      className="back-cell position-relative responsive-w-20"
                      style={{ padding: "5px 0px" }}
                      key={`row2-${idx}`}
                      onClick={() => onSelect({ ...singleItem, otype: "back" }, data)}
                    >
                      <span className="casino-font">
                        {renderStatus(
                          singleItem,
                          singleItem?.nat?.replace("Single", "").trim()
                        )}
                      </span>
                      {singleItem?.profitLoss !== undefined && (
                        <div>
                          {" "}
                          <span
                            className={`${
                              singleItem?.profitLoss >= 0 ? "text-success" : "text-danger"
                            } market-book `}
                          >
                            {formatProfitLoss(singleItem?.profitLoss)}
                          </span>
                        </div>
                      )}
                    </td>
                  );
                })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Card32eu;
