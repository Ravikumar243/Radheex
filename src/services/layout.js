import { apiClient } from "@/http-config/APIClient";
import { decryptPayload } from "@/libs/crypto";
import { getLocalStorage, cleanBookmaker, cleanMarketDisplay } from "@/libs/utils";
import { socket } from "./socket";

const BASE_URL_SECOND = import.meta.env.VITE_API_API_URL_ENDPOINT;

let currentUserId = null;

export const setCurrentUserId = (id) => {
  currentUserId = id;
};

export const getLoginUserId = () => {
  if (currentUserId) return currentUserId;
  try {
    const localData = getLocalStorage();
    const idFromUser =
      localData?.user?._id ||
      localData?.user?.id ||
      localData?.data?.user?._id;
    if (idFromUser) return idFromUser;

    const token = localData?.accessToken || localData?.token;
    if (token && typeof token === "string" && token.includes(".")) {
      const parts = token.split(".");
      if (parts.length >= 2) {
        const payloadJson = JSON.parse(atob(parts[1]));
        if (payloadJson?.id || payloadJson?._id) {
          return payloadJson.id || payloadJson._id;
        }
      }
    }
  } catch {
    // ignore
  }
  return null;
};

export const resolveUserId = (payload) => {
  if (typeof payload === "string" && payload.trim()) {
    return payload.trim();
  }
  if (payload && typeof payload === "object") {
    if (payload._id) return payload._id;
    if (payload.id) return payload.id;
    if (payload.user?._id) return payload.user._id;
    if (payload.user?.id) return payload.user.id;
    if (payload.data?.user?._id) return payload.data.user._id;
    if (payload.data?._id) return payload.data._id;
  }
  return getLoginUserId();
};

export const login = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/auth/login`,
      method: "POST",
      data: payload,
      _retry: true,
      encrypt: true,
      decrypt: true,
    });
    console.log("login", res.data);
    const userId =
      res?.data?.user?._id ||
      res?.data?.data?.user?._id ||
      res?.data?.user?.id;
    if (userId) {
      currentUserId = userId;
    }
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};
export const create = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/users/register`,
      method: "POST",
      data: payload,
      _retry: true,
      encrypt: true,
      decrypt: true,
    });
    console.log("register response", res.data)
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};
export const demoLogin = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/auth/demo-login`,
      method: "POST",
      encrypt: true,
      decrypt: true,
    });
    console.log("demoLogin", res.data);
    const userId =
      res?.data?.user?._id ||
      res?.data?.data?.user?._id ||
      res?.data?.user?.id;
    if (userId) {
      currentUserId = userId;
    }
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export async function forgotPasswordRequest(payload, userId) {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/users/forgot-password/${userId}`,
      method: "POST",
      data: payload,
      _retry: true,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
}
export async function changePassword(payload) {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/users/change-password`,
      method: "POST",
      data: payload,
      _retry: true,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
}

export async function accessRulesRequest(userId) {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/users/access-rules/${userId}`,
      method: "GET",
      _retry: true,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
}
export async function fetchDomainConfig() {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_API_URL_ENDPOINT}/domain/domain-config`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const record =
      (data?.Payload ? decryptPayload(data.Payload) : data) ?? null;
    console.log("fetchDomainConfig", record)
    return record?.data;
  } catch {
    return null;
  }
}

export async function getUserLogs(params) {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/userLog`,
      method: "GET",
      _retry: true,
      params,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
}

export const logoutRequest = async () => {
  currentUserId = null;
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/auth/logout`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

// -----------for production----------------
export const getUserDetails = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/users`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    console.log("userssss", res)
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

// ------------FOR socket--------------
// export const getUserDetails = (payload, callback) => {
//   return new Promise((resolve, reject) => {
//     const targetUserId = resolveUserId(payload);

//     if (!targetUserId) {
//       console.warn("getUserDetails: No user ID found from login response or localStorage");
//       if (typeof callback === "function") {
//         callback(null, new Error("No user ID found"));
//       }
//       resolve(null);
//       return;
//     }

//     let timeoutId;

//     const handleResponse = (response) => {
//       if (timeoutId) clearTimeout(timeoutId);
//       socket.off("getByIdError", handleError);
//       console.log("getByIdResponse:", response);

//       const userData = response?.data?.data ?? response?.data ?? response;

//       if (typeof callback === "function") {
//         callback(userData);
//       }
//       resolve(userData);
//     };

//     const handleError = (error) => {
//       if (timeoutId) clearTimeout(timeoutId);
//       socket.off("getByIdResponse", handleResponse);
//       console.error("getByIdError:", error);

//       if (typeof callback === "function") {
//         callback(null, error);
//       }
//       reject(error);
//     };

//     const emitRequest = () => {
//       socket.once("getByIdResponse", handleResponse);
//       socket.once("getByIdError", handleError);
//       console.log("Emitting getById with _id:", targetUserId);
//       socket.emit("getById", { _id: targetUserId });
//     };

//     if (socket.connected) {
//       emitRequest();
//     } else {
//       socket.connect();
//       socket.once("connect", emitRequest);
//     }

//     timeoutId = setTimeout(() => {
//       socket.off("getByIdResponse", handleResponse);
//       socket.off("getByIdError", handleError);
//       resolve(null);
//     }, 5000);
//   });
// };

export const getUserById = getUserDetails;
export const getUserByUsername = async (username) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/users/find-by-username/${username}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};
export const getAllBets = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/bet/all`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getAllBets", res);
    const cleanedData = res?.data ? cleanMarketDisplay(res.data) : res?.data;
    return cleanedData;
  } catch (err) {
    throw err.response?.data
  }
};

export const getLatestEventList = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/get_latest_events`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getLatestEventList", res)
    return res.data.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getTabList = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/tablist`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getTabList", res)
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getAllList = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casino/alllist`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log(res.data, 'all dfjjfgdjg')
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getTreeList = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/treedata`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("treedata", res.data.data)
    return res.data.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getRulesList = async (payload = {}) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/rules`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getRulesList========>", res.data)
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const globalSearch = async (text) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/searchgame`,
      method: "POST",
      data: { name: text },
      encrypt: true,
      decrypt: true,
    });
    console.log(res.data, text, 'ooppppp')
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const lastCasinoResultRequest = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/accstatepopup`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log(res.data, 'lastcasinoresult')
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getGameWiseCasinoResults = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/front/casinoresults`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    console.log("getGameWiseCasinoResults", res.data)
    return res.data.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getPaymentGateway = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/payment-method/get-by-partner`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    console.log(res.data, 'getPaymentGateway')
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getPaymentGatewayDetails = async (id) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/payment-method/${id}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    console.log(res.data, 'getPaymentGatewayDetails')
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const submitManualPayment = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/transaction/user/bank-deposit`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getWithdrawStatement = async (params) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/transaction/withdraw/statement`,
      method: "GET",
      params,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getDepositStatement = async (params) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/transaction/deposit/statement`,
      method: "GET",
      params,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const addWithdrawAccount = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/payment-method/create`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const createWithdrawRequest = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/transaction/user/bank-withdraw`,
      method: "POST",
      data: payload,
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const getAddedAccount = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/payment-method`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};
export const getBanner = async (type = "welcomeBanner") => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/banner/${type}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    console.log("getBanner", res)
    return res.data;
  } catch (err) {
    throw err.response?.data
  }
};

export const verifyOtp = async (payload) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/auth/verifyOtp`,
      method: "POST",
      data: payload,
      _retry: true,
      encrypt: true,
      decrypt: true,
    });
    console.log(payload, 'rrrjrjrjr')
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};
export const downloadAPK = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/apk/download`,
      method: "GET",
      encrypt: false,
      decrypt: false,

      responseType: "blob",
    });

    return res;
  } catch (err) {
    throw err?.response?.data || err;
  }
};
export const generatePin = async () => {
  try {
    const res = await apiClient({
      // url: `https://sportexchange.online/sport/api/users/pin/generatePin`,
      url: `https://allpanelex.site/sport/api/users/pin/generatePin`,

      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    return res.data;
  } catch (err) {
    throw err.response?.data;
  }
};

export const downloadAPKlogin = async () => {
  try {
    const res = await apiClient({
      url: `${BASE_URL_SECOND}/apk/sportsexchange9-download`,
      method: "GET",
      encrypt: false,
      decrypt: false,

      responseType: "blob",
    });

    return res;
  } catch (err) {
    throw err?.response?.data || err;
  }
};
export const getGoogleQrCode = async (userId) => {
  const res = await apiClient({
    url: `${BASE_URL_SECOND}/secure-auth/googleQrCode`,
    method: "POST",
    data: {
      userId,
    },
  });

  return res.data;
};

export const disableTwoFactor = async (payload) => {
  const res = await apiClient({
    url: `${BASE_URL_SECOND}/secure-auth/twofactor`,
    method: "POST",
    data: payload,
  });

  return res.data;
};

export const setupTelegram2FA = async (userId) => {
  const res = await apiClient({
    url: `${BASE_URL_SECOND}/secure-auth/setup-telegram-2fa`,
    method: "POST",
    data: {
      userId,
    },
  });

  return res.data;
};
