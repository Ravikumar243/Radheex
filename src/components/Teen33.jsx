import React from "react";
import "./Teen33.css";
import BetLock from "./BetLock";
import { calculateExposure, formatProfitLoss } from "@/libs/casinoExposure";

const Teen33 = ({ data, onSelect, bookBet, gameEtId }) => {
  if (!data || !data?.sub) return null;

  const matchBets = data?.sub?.filter(
    (item) => item.etype?.toLowerCase() === "match"
  );
  const currentGameType = String(gameEtId || data?.gtype || "").toLowerCase();
  const isCard32 =
    ["card32", "card32eu", "pcard32", "tcard32"].includes(currentGameType) ||
    currentGameType.includes("card32") ||
    Boolean(bookBet?.responseDataRaw || bookBet?.data?.responseDataRaw);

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

  const spotsData = !isCard32
    ? bookBet?.spotsData?.find((item) => targetMid && String(item?.mid) === String(targetMid)) ||
      bookBet?.spotsData?.[0]
    : null;

  const getExposure = (player) => {
    if (!player) return undefined;
    if (isCard32) {
      if (!rawSdataList || rawSdataList.length === 0) return undefined;
      const playerSid = player?.sid != null ? String(player.sid) : "";
      const nat = String(player?.nat || "").toLowerCase();
      let mappedSid = "";
      if (nat.includes("8")) mappedSid = "1";
      else if (nat.includes("9")) mappedSid = "2";
      else if (nat.includes("10")) mappedSid = "3";
      else if (nat.includes("11")) mappedSid = "4";

      const spot = rawSdataList.find(
        (d) =>
          (playerSid && (String(d?.sid) === playerSid || String(d?.subId) === playerSid)) ||
          (mappedSid && (String(d?.sid) === mappedSid || String(d?.subId) === mappedSid))
      );
      return spot?.amount !== undefined ? spot.amount : undefined;
    }

    const playerSid = player?.sid != null ? String(player.sid) : "";
    const spot = spotsData?.sdata?.find(
      (d) => String(d?.sid) === playerSid || String(d?.subId) === playerSid
    );
    return spot?.amount !== undefined
      ? spot.amount
      : calculateExposure(player, data?.sub, bookBet?.bets);
  };

  const getOddsCell = (item, type, onClick) => {
    const value = type === "back" ? item.b || 0 : item.l || 0;
    return (
      <td onClick={onClick} className={`${type}-cell responsive-w-20`}>
        {value}
      </td>
    );
  };

  return (
    <div className="bg-table" style={{ marginTop: "5px" }}>
      <div className="com-casino-table-box">
        {matchBets.map((player, index) => {
          const exp = getExposure(player);
          return (
          <div className="com-casino-table-child-box" key={"game-" +data?.gtype + player.sid}>
            <table className="casino-table-poison common-table-padding w-100 bg-table-row">
              {(index === 0 || index === 1) &&<thead>
                <tr>
                  <th className="text-start responsive-w-60"> </th>
                  <th className="back-header responsive-w-20">Back</th>
                  <th className="lay-header responsive-w-20">Lay</th>
                </tr>
              </thead>}
              <tbody>
                <tr>
                  <td className="text-start responsive-w-60">
                    <div className="common-casino-nation-detail">
                      <span>{player.nat}</span>
                      {exp !== undefined && (
                        <span
                          className={` casino-nation-book ${
                            exp >= 0
                              ? "text-success"
                              : "text-danger"
                          } market-book `}
                        >
                          {formatProfitLoss(exp)}
                        </span>
                      )}
                    </div>
                  </td>
                  {player?.gstatus === "SUSPENDED" ? (
                    <td colSpan={2} className="position-relative">
                      <BetLock content={<div className="lock-img" />} />
                    </td>
                  ) : (
                    <>
                      {getOddsCell(player, "back", () =>
                        onSelect({ ...player, otype: "back" }, data)
                      )}
                      {getOddsCell(player, "lay", () =>
                        onSelect({ ...player, otype: "lay" }, data)
                      )}
                    </>
                  )}
                </tr>
              </tbody>
            </table>
          </div>
        );})}
      </div>
    </div>
  );
};

export default Teen33;
