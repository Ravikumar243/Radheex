import { apiClient } from "@/http-config/APIClient";
import { cleanMarketDisplay } from "@/libs/utils";

const BASE_URL = import.meta.env.VITE_API_API_URL_ENDPOINT;
export const getAccountStatement = async (
  selectType,
  { startDate, endDate }
) => {
  try {

    const url =
      `${BASE_URL}/bet/account-statement?type=${selectType}&startDate=${startDate}&endDate=${endDate}`;

    const res = await apiClient({
      url,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    console.log("getAccountStatement res", res);
    return res?.data ? cleanMarketDisplay(res.data) : res?.data;

  } catch (err) {
    console.log("API ERROR", err);

    throw err?.response?.data || err;
  }
};

export const fetchAccountData = async (userId, { startDate, endDate }) => {
  try {
    const res = await apiClient({
      url: `${BASE_URL}/transaction/user/statement/${userId}?startDate=${startDate}&endDate=${endDate}`,
      method: "GET",
      encrypt: true,
      decrypt: true,
    });
    return res?.data ? cleanMarketDisplay(res.data) : res?.data;
  } catch (err) {
    throw err.response?.data;
  }
};
