import React from "react";
import BetLock from "./BetLock";
import "./Lucky5.css";
import { calculateExposure, formatProfitLoss } from "@/libs/casinoExposure";

const Teen120 = ({ data, onSelect, bookBet }) => {
  if (!data || !data?.sub) return null;
  const spotsData = bookBet?.spotsData?.find((item) => item?.mid == data?.mid);

  const getExposure = (item) => {
    if (!item) return undefined;
    const spot = spotsData?.sdata?.find((d) => String(d?.sid) === String(item?.sid));
    return spot?.amount !== undefined
      ? spot.amount
      : calculateExposure(item, data?.sub, bookBet?.bets);
  };

  return (
    <div
      className="com-casino-table-box  p-1 bg-table-row"
      style={{ marginTop: "5px" }}
    >
      {Array.isArray(data?.sub) &&
        (() => {
          const reordered = [
            data.sub[0],
            data.sub.find((item) => item?.nat === "Tie"),
            ...data.sub.filter((item, idx) => idx !== 0 && item?.nat !== "Tie"),
          ].filter(Boolean);

          return reordered.map((item) => {
            const exp = getExposure(item);
            return (
            <div className="onecard20oddbox" key={item.sid}>
              <div className="casino-odds text-center">{item.b}</div>
              <div
                className="casino-odds-box back casino-odds-box-theme position-relative"
                onClick={() => onSelect({ ...item, otype: "back" })}
              >
                {item.gstatus === "SUSPENDED" && (
                  <BetLock content={<div className="lock-img" />} />
                )}
                <span className="casino-odds">{item.nat}</span>
              </div>
              {exp !== undefined && (
                <div className="text-center casino-nation-book">
                  <span
                    className={`${
                      exp >= 0
                        ? "text-success"
                        : "text-danger"
                    } market-book`}
                  >
                    {formatProfitLoss(exp)}
                  </span>
                </div>
              )}
            </div>
          );});
        })()}
    </div>
  );
};

export default Teen120;
