import { apiClient } from "@/http-config/APIClient";
import axios from "axios";
import { gameSocket } from "./socket";

const BASE_URL_SECOND = import.meta.env.VITE_API_API_URL_ENDPOINT;
const BASE_URL_SCORE_BOARD = import.meta.env.VITE_API_SPORTS_VIDEO_STREAMING_URL;
export const getCasinoDataList = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casino/tablelist`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log(res.data, 'casino table LIST')
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};
export const getActiveGames = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/highlighthomePrivate?etid=${payload?.etid}`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log(payload?.etid, "getActiveGames response:", res.data);
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getAllMatch = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/games`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getAllMatchByType = async (gid, type) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/games/${gid}/${type}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};
export const getGamePrivateData = async (payload, isQueryParams = false) => {
  console.log("gamedetail payload1", payload)
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/gamedetailPrivate${isQueryParams ? `?etid=${payload.etid}&gmid=${payload.gmid}` : ""
        }`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("gamedetail response:", res.data);
    // return res.data[0];
    return res.data?.data?.[0] ?? res.data?.[0] ?? res.data;

  } catch (err) {
    throw err.response?.data;
  }
};

export const getCasinoTabList = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casino/tablist`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("tablist", res.data)
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};
// -----------for production (API) without lastUpdateAt----------------


// export const getGamePrivateRecords = async (payload) => {
//   try {
//     const res = await apiClient({
//       url: `${BASE_URL_SECOND}/front/gamedataPrivate${`?etid=${payload.etid}&gmid=${payload.gmid}`}`,
//       method: "POST",
//       data: payload,
//       encrypt: true,
//       decrypt: true,
//       withCredentials: false,
//       noAuth: true,
//     });
//     console.log("getGamePrivateRecords response:", res.data)
//     return res.data.data;
//   } catch (err) {
//     throw err.response?.data;
//   }
// }
export const parseLastUpdatedAt = (timestamp) => {
  if (!timestamp) return null;
  if (typeof timestamp === "number") {
    return timestamp > 1e11 ? timestamp : timestamp * 1000;
  }
  if (typeof timestamp === "string") {
    const trimmed = timestamp.trim();
    if (!trimmed) return null;
    if (/^\d+$/.test(trimmed)) {
      const num = Number(trimmed);
      return num > 1e11 ? num : num * 1000;
    }
    // Truncate sub-millisecond digits (e.g. nanoseconds: .726459442Z -> .726Z)
    let cleaned = trimmed.replace(/(\.\d{3})\d+([+-]\d{2}:?\d{2}|Z)?$/i, (match, ms3, tz) => {
      return ms3 + (tz || "Z");
    });
    // Ensure UTC format if no timezone indicator is present
    if (!/[zZ]|[+-]\d{2}(:?\d{2})?$/.test(cleaned)) {
      cleaned = cleaned.replace(" ", "T") + "Z";
    }
    const parsed = Date.parse(cleaned);
    if (!isNaN(parsed)) return parsed;
    const fallback = Date.parse(trimmed);
    if (!isNaN(fallback)) return fallback;
  }
  return null;
};

export const isTimestampStale = (timestamp, thresholdMs = 5000) => {
  const parsedTime = parseLastUpdatedAt(timestamp);
  if (!parsedTime) return false;
  const currentTime = Date.now();
  const diffMs = Math.abs(currentTime - parsedTime);
  const diffSeconds = (diffMs / 1000).toFixed(2);
  console.log("difference time:", `${diffSeconds}s (${diffMs}ms)`, "lastUpdatedAt:", timestamp);
  return diffMs > thresholdMs;
};

export const applySuspensionIfStale = (records, lastUpdatedAt, thresholdMs = 5000) => {
  if (!records) return records;
  const isStale = isTimestampStale(lastUpdatedAt, thresholdMs);

  if (!isStale) {
    if (typeof records === "object" && records !== null) {
      records.lastUpdatedAt = lastUpdatedAt;
      records.isStale = false;
    }
    return records;
  }

  // Stale records: difference is more than 5s from current time.
  // Lock or suspend all markets and section/sub runners.
  const suspendItem = (item) => ({
    ...item,
    gstatus: "SUSPENDED",
    status: "SUSPENDED",
    gscode: 0,
    odds: Array.isArray(item?.odds)
      ? item.odds.map((o) => ({ ...o, gstatus: "SUSPENDED" }))
      : item?.odds && typeof item?.odds === "object"
        ? { ...item.odds, gstatus: "SUSPENDED" }
        : item?.odds,
  });

  if (Array.isArray(records)) {
    const suspendedRecords = records.map((market) => ({
      ...market,
      status: "SUSPENDED",
      gstatus: "SUSPENDED",
      section: Array.isArray(market?.section)
        ? market.section.map(suspendItem)
        : market?.section,
      sub: Array.isArray(market?.sub)
        ? market.sub.map(suspendItem)
        : market?.sub,
    }));

    suspendedRecords.lastUpdatedAt = lastUpdatedAt;
    suspendedRecords.isStale = true;
    return suspendedRecords;
  }

  if (typeof records === "object") {
    const suspended = {
      ...records,
      status: "SUSPENDED",
      gstatus: "SUSPENDED",
      section: Array.isArray(records?.section)
        ? records.section.map(suspendItem)
        : records?.section,
      sub: Array.isArray(records?.sub)
        ? records.sub.map(suspendItem)
        : records?.sub,
      t1: records?.t1
        ? {
          ...records.t1,
          status: "SUSPENDED",
          gstatus: "SUSPENDED",
        }
        : records?.t1,
      lastUpdatedAt,
      isStale: true,
    };
    return suspended;
  }

  return records;
};
// -----------------api with lastupdated time----------------
export const getGamePrivateRecords = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/gamedataPrivate${`?etid=${payload.etid}&gmid=${payload.gmid}`}`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
      withCredentials: false,
      noAuth: true,
    });
    console.log("getGamePrivateRecords response:", res.data);

    const rawRecords = Array.isArray(res?.data?.data)
      ? res.data.data
      : Array.isArray(res?.data)
        ? res.data
        : (res?.data?.data ?? res?.data);
    const lastUpdatedAt =
      res?.data?.lastUpdatedAt2 || ""
    console.log("lastUpdatedAt newwwwww:", lastUpdatedAt, "rawRecords:", rawRecords);
    const records = applySuspensionIfStale(rawRecords, lastUpdatedAt);
return records;
    // const sanitizedRecords = Array.isArray(records)
    //   ? records.map((item) => {
    //       if (!item) return item;
    //       const isBm1 =
    //         String(item?.mname || "").trim().toLowerCase() === "bookmaker1" ||
    //         String(item?.mname || "").trim().toLowerCase() === "bookmaker 1";
    //       return isBm1 ? { ...item, mname: "Bookmaker" } : item;
    //     })
    //   : records;

    // return sanitizedRecords;
  } catch (err) {
    throw err.response?.data;
  }
};
// ----------------------------------api end

// ------------FOR socket--------------
// export const parseLastUpdatedAt = (timestamp) => {
//   if (!timestamp) return null;
//   if (typeof timestamp === "number") {
//     return timestamp > 1e11 ? timestamp : timestamp * 1000;
//   }
//   if (typeof timestamp === "string") {
//     const trimmed = timestamp.trim();
//     if (/^\d+$/.test(trimmed)) {
//       const num = Number(trimmed);
//       return num > 1e11 ? num : num * 1000;
//     }
//     // Truncate sub-millisecond digits (e.g. nanoseconds: .726459442Z -> .726Z)
//     const cleaned = trimmed.replace(/(\.\d{3})\d+([+-]\d{2}:?\d{2}|Z)?$/i, (match, ms3, tz) => {
//       return ms3 + (tz || "Z");
//     });
//     const parsed = Date.parse(cleaned);
//     if (!isNaN(parsed)) return parsed;
//     const fallback = Date.parse(trimmed);
//     if (!isNaN(fallback)) return fallback;
//   }
//   return null;
// };
// 
// export const isTimestampStale = (timestamp, thresholdMs = 1500) => {
//   const parsedTime = parseLastUpdatedAt(timestamp);
//   if (!parsedTime) return false;
//   const diffMs = Math.abs(Date.now() - parsedTime);
//   return diffMs >= thresholdMs;
// };
// 
// export const applySuspensionIfStale = (records, lastUpdatedAt) => {
//   if (!Array.isArray(records)) return records;
// 
//   const isStale = isTimestampStale(lastUpdatedAt);
// 
//   if (!isStale) {
//     records.lastUpdatedAt = lastUpdatedAt;
//     records.isStale = false;
//     return records;
//   }
// 
//   // Stale records: difference is 1.5s or more from current time.
//   // Lock or suspend all markets and section runners.
//   const suspendedRecords = records.map((market) => ({
//     ...market,
//     status: "SUSPENDED",
//     section: Array.isArray(market?.section)
//       ? market.section.map((runner) => ({
//           ...runner,
//           gstatus: "SUSPENDED",
//           gscode: 0,
//         }))
//       : market?.section,
//   }));
// 
//   suspendedRecords.lastUpdatedAt = lastUpdatedAt;
//   suspendedRecords.isStale = true;
//   return suspendedRecords;
// };
// 
// export const getGamePrivateRecords = (payload, callback) => {
//   return new Promise((resolve) => {
//     let timeoutId;
// 
//     const handleResponse = (response) => {
//       if (timeoutId) clearTimeout(timeoutId);
//       console.log("gamedataPrivate response:", response);
// 
//       const rawRecords = Array.isArray(response?.data?.data)
//         ? response.data.data
//         : Array.isArray(response?.data)
//         ? response.data
//         : Array.isArray(response)
//         ? response
//         : (response?.data?.data ?? response?.data ?? response);
// 
//       const lastUpdatedAt =
//         response?.data?.lastUpdatedAt ||
//         response?.lastUpdatedAt ||
//         response?.data?.data?.lastUpdatedAt;
// 
//       const records = applySuspensionIfStale(rawRecords, lastUpdatedAt);
// 
//       if (typeof callback === "function") {
//         callback(records);
//       }
//       resolve(records);
//     };
// 
//     const emitRequest = () => {
//       gameSocket.once("gamedataPrivateResponse", handleResponse);
//       gameSocket.emit("gamedataPrivate", payload);
//     };
// 
//     if (gameSocket.connected) {
//       emitRequest();
//     } else {
//       gameSocket.connect();
//       gameSocket.once("connect", emitRequest);
//     }
// 
//     timeoutId = setTimeout(() => {
//       gameSocket.off("gamedataPrivateResponse", handleResponse);
//       resolve(null);
//     }, 2000);
//   });
// };
// ----------------------------------sociket end



export const getCasinoGameData = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casino/data2?gType=${payload?.type}`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getCasinoGameData", res.data);

    const rawData = res?.data?.data ?? res?.data;
    const lastUpdatedAt =
      res?.data?.lastUpdatedAt ||
      res?.lastUpdatedAt ||
      res?.data?.data?.lastUpdatedAt ||
      "";

    const data = applySuspensionIfStale(rawData, lastUpdatedAt, 5000);
    return data;
  } catch (err) {
    throw err.response?.data;
  }
};


export const getCasinoCard = async (payload = {}) => {
  try {
    const gType =
      typeof payload === "string"
        ? payload
        : payload?.type || payload?.gtype;

    const res = await apiClient({
      // url: `${BASE_URL_SECOND}/front/casino/getCard?gType=${gType}`,
      url: `https://casino.allpanelexc7.com/getcard?gtype=${gType}`,
      method: "GET",
      noAuth: true,
    });

    console.log("getcasinocard res1", res);

    return res;
  } catch (err) {
    console.error("getCasinoCard Error:", err);
    throw err?.response?.data || err;
  }
};
export const getCasinoCardData = getCasinoCard;


export const getHighlightProductData = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/highlightproduct`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getLastResultData = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casino/lastresults2`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
      noAuth: true,
    });
    console.log("getLastResultData response:", res);
    // return res.data.data;

    if (!res) return null;

    let results = [];
    let meta = {};

    // Format 1: res?.data?.data?.res or res?.data?.res or res?.res
    if (Array.isArray(res?.data?.data?.res)) {
      results = res.data.data.res;
      meta = { ...res.data.data };
    } else if (Array.isArray(res?.data?.res)) {
      results = res.data.res;
      meta = { ...res.data };
    } else if (Array.isArray(res?.res)) {
      results = res.res;
      meta = { ...res };
    }
    // Format 2: res?.data?.data as array or res?.data as array or res as array
    else if (Array.isArray(res?.data?.data)) {
      results = res.data.data;
      meta = typeof res.data === "object" ? { ...res.data } : {};
    } else if (Array.isArray(res?.data)) {
      results = res.data;
      meta = typeof res === "object" ? { ...res } : {};
    } else if (Array.isArray(res)) {
      results = res;
      meta = {};
    }
    // Fallback: nested object
    else if (res?.data?.data && typeof res.data.data === "object") {
      meta = { ...res.data.data };
      if (Array.isArray(meta.res)) {
        results = meta.res;
      } else if (Array.isArray(meta.data)) {
        results = meta.data;
      }
    } else if (res?.data && typeof res.data === "object") {
      meta = { ...res.data };
      if (Array.isArray(meta.res)) {
        results = meta.res;
      } else if (Array.isArray(meta.data)) {
        results = meta.data;
      }
    }

    if (!meta.res1 && meta.cname) {
      meta.res1 = { cname: meta.cname };
    }

    return {
      ...meta,
      res: results,
      data: results,
    };
  } catch (err) {
    throw err.response?.data;
  }
};

export const getCricketTvData = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/cricketvdata`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getCricketTvData", res)
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getCasinoRules = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casinorules`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getCasinoRules response:", res)
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};
let currentIPAddr = null;
export async function getCurrentIp() {
  try {
    if (currentIPAddr?.ip) {
      return currentIPAddr;
    }
    const res = await fetch("https://api.ipify.org?format=json");
    const data = await res.json();
    if (!currentIPAddr || currentIPAddr?.ip !== data?.ip) {
      currentIPAddr = data;
    }
    return data;
  } catch (err) {
    console.error("Failed to fetch IP", err);
    return { ip: "0.0.0.0" };
  }
}

export const getGraphicIv = async ({ type }) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casino/launchother/${type}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
      skipSuspend: false,
    });
    console.log("getgraphicc response:", res);
    return res?.data;

  } catch (err) {
    throw err.response?.data;
  }
};

export const checkGameRequest = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/games/check`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getSportDetails = async ({ etid, gmid }) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/sport/${etid}/${gmid}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
      skipSuspend: false,
    });
    console.log("getSportDetails response:", res.data);
    return res?.data;

  } catch (err) {
    console.log(err, 'eeeeeeeeeeeeeee')
    throw err.response?.data;
  }
};

export const getButtonList = async (type) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/userPerformance/${type}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    return res;
  } catch (err) {
    throw err.response?.data;
  }
};

export const updateButton = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/userPerformance`,
      method: "PUT",
      data: { button: payload },
      encrypt: true,
      decrypt: true,
    });
    return res;
  } catch (err) {
    throw err.response?.data;
  }
};

export const placeBetRequest = async (payload) => {
  console.log("Place Bet Response:", payload);
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/bet/place`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    return res;
  } catch (err) {
    console.log(err, 'eorroro')
    throw err.response?.data;
  }
};

export const casinoBetPlaceRequest = async (payload) => {
  console.log("Casino Bet Place Response:payload", payload);
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/bet/place/casino`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    return res;
  } catch (err) {
    console.log(err, 'eororroror')
    throw err.response?.data;
  }
};

export const getPlaceBet = async (gameId, status = false) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/bet?gameId=${gameId}${status ? `&status=${status}` : ""
        }`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    console.log(res.data, 'ooppp')
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getCasinoPlaceBet = async (
  gameId,
  gType,
  status = false,
  isActive = true
) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/bet?marketId=${gameId}&gType=${gType}${status ? `&status=${status}` : ""
        }${isActive ? `&isActive=${isActive}` : ""}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    console.log("getCasinoPlaceBet tttt", res.data);
    const isCard32Game =
      ["card32", "card32eu", "pcard32", "tcard32", "goal2"].includes(
        String(gType || "").toLowerCase()
      ) ||
      String(gType || "").toLowerCase().includes("card32") ||
      String(gType || "").toLowerCase().includes("goal2") ||
      Boolean(res?.data?.responseDataRaw || res?.data?.data?.responseDataRaw);
    if (isCard32Game && res?.data) {
      const rawList =
        Array.isArray(res.data?.responseDataRaw) && res.data.responseDataRaw.length > 0
          ? res.data.responseDataRaw
          : Array.isArray(res.data?.data?.responseDataRaw) && res.data.data.responseDataRaw.length > 0
            ? res.data.data.responseDataRaw
            : Array.isArray(res.data) && res.data.some((x) => x?.sdata)
              ? res.data
              : null;
      if (rawList && rawList.length > 0) {
        if (typeof res.data === "object" && !Array.isArray(res.data)) {
          res.data.spotsData = rawList;
          res.data.responseDataRaw = rawList;
          if (res.data.data && typeof res.data.data === "object") {
            res.data.data.spotsData = rawList;
            res.data.data.responseDataRaw = rawList;
          }
        }
      }
    }
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getCasinoRightSideRules = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casino/rules`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getWorliMatkaData = async (payload) => {
  console.log("getWorliMatkaData payload:", payload);
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/worlisectiondata`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getWorliMatkaData response:", res);

    return res.data.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getSoftapiBrands = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/softapi/brands`,
      method: "GET",
      encrypt: false,
      decrypt: false,
      skipSuspend: true
    });
    return res;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getSoftapiGames = async (brandId) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/softapi/games`,
      method: "GET",
      params: { brandId },
      encrypt: false,
      decrypt: false,
    });
    return res;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getFeaturedGames = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/softapi/featuredGames`,
      method: "GET",
      encrypt: false,
      decrypt: false,
      skipSuspend: true
    });

    console.log("featuredGames", res)

    return res;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getSoftapiGamesUrl = async (gameId) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/softapi/launch`,
      method: "POST",
      params: { game_uid: gameId },
      encrypt: true,
      decrypt: true,
    });
    console.log(res, 'rrkrrrk')
    return res;
  } catch (err) {
    throw err.response?.data;
  }
};

export const getSportsStream = async (gmid) => {
  const response = await axios.get(
    `${import.meta.env.VITE_SPORTS_STREAM_API}/sports_stream`,
    {
      params: {
        key: import.meta.env.VITE_SPORTS_STREAM_KEY,
        id: gmid,
      },
    }
  );

  return response.data;
};

export const getCasinoStream = async (gmid) => {
  const response = await axios.get(
    `${import.meta.env.VITE_SPORTS_STREAM_API}/casino_stream`,
    {
      params: {
        key: import.meta.env.VITE_SPORTS_STREAM_KEY,
        id: gmid,
      },
    }
  );
  console.log("getCasinoStream response:", response.data);
  return response.data;
};

export const getSettingsGameList = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/settings/game-list`,
      method: "GET",
      decrypt: true,
      skipSuspend: true,
    });
    console.log("get fantasy game", res.data)
    return res;
  } catch (err) {
    throw err;
  }
};

export const getSettingGameList = getSettingsGameList;

