import { showToast } from "@/libs/toast-utilis";
import {
  getAccessToken,
  getRefreshToken,
  LOCALSTORAGE_KEY,
  updateLocalStorage,
} from "@/libs/utils";

import axios from "axios";
import { decryptPayload, encryptPayload } from "@/libs/crypto";
const API_URL = import.meta.env.VITE_API_API_URL_ENDPOINT;

function _showSuspended(msg) {
  if (document.getElementById('__svc_suspended')) return
  const overlay = document.createElement('div')
  overlay.id = '__svc_suspended'
  overlay.style.cssText = [
    'position:fixed',
    'inset:0',
    'z-index:99999',
    'background:radial-gradient(circle at 50% 30%, #eef6fb 0%, #d8eaf6 60%, #c8dfef 100%)',
    'display:flex',
    'flex-direction:column',
    'align-items:center',
    'justify-content:center',
    'padding:20px',
    'box-sizing:border-box',
    'font-family:-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  ].join(';')

  const card = document.createElement('div')
  card.style.cssText = [
    'background:#ffffff',
    'border:1px solid #cce3f2',
    'border-top:5px solid var(--bg-primary, #0088cc)',
    'border-radius:14px',
    'box-shadow:0 16px 36px -8px rgba(0, 88, 140, 0.2), 0 4px 12px rgba(0, 88, 140, 0.08)',
    'padding:36px 32px',
    'max-width:420px',
    'width:90%',
    'text-align:center',
    'display:flex',
    'flex-direction:column',
    'align-items:center',
    'box-sizing:border-box',
    'animation:fadeIn 0.25s ease-out',
  ].join(';')

  const iconContainer = document.createElement('div')
  iconContainer.style.cssText = [
    'width:70px',
    'height:70px',
    'border-radius:50%',
    'background:linear-gradient(135deg, #e1f2fc 0%, #cbe7fa 100%)',
    'border:2px solid #95d0f5',
    'box-shadow:0 8px 18px -4px rgba(0, 136, 204, 0.25)',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'margin-bottom:18px',
  ].join(';')
  iconContainer.innerHTML = `
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" style="color:var(--bg-primary, #0088cc);">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
      <circle cx="12" cy="16" r="1.3" fill="currentColor"></circle>
    </svg>
  `

  const title = document.createElement('h2')
  title.style.cssText = [
    'font-size:20px',
    'font-weight:700',
    'color:var(--bg-secondary, #035273)',
    'margin:0 0 8px',
    'letter-spacing:-0.2px',
  ].join(';')
  title.textContent = 'Game Locked'

  const body = document.createElement('p')
  body.style.cssText = [
    'font-size:14.5px',
    'font-weight:500',
    'line-height:1.6',
    'color:#475569',
    'margin:0 0 24px',
  ].join(';')
  body.textContent = msg || 'Game is locked, please contact your upline.'

  const homeBtn = document.createElement('button')
  homeBtn.textContent = 'Back to Home'
  homeBtn.style.cssText = [
    'background:linear-gradient(135deg, var(--bg-primary, #0088cc) 0%, var(--bg-secondary, #035273) 100%)',
    'color:#ffffff',
    'padding:12px 28px',
    'border-radius:6px',
    'font-size:14px',
    'font-weight:700',
    'letter-spacing:0.5px',
    'text-transform:uppercase',
    'border:none',
    'cursor:pointer',
    'transition:all 0.2s ease',
    'box-shadow:0 4px 14px rgba(0, 136, 204, 0.35)',
  ].join(';')
  homeBtn.onmouseover = () => {
    homeBtn.style.transform = 'translateY(-1px)'
    homeBtn.style.boxShadow = '0 6px 18px rgba(0, 136, 204, 0.45)'
    homeBtn.style.filter = 'brightness(1.08)'
  }
  homeBtn.onmouseout = () => {
    homeBtn.style.transform = 'translateY(0)'
    homeBtn.style.boxShadow = '0 4px 14px rgba(0, 136, 204, 0.35)'
    homeBtn.style.filter = 'none'
  }
  homeBtn.onclick = () => {
    window.location.href = '/'
  }

  card.appendChild(iconContainer)
  card.appendChild(title)
  card.appendChild(body)
  card.appendChild(homeBtn)
  overlay.appendChild(card)
  document.body.appendChild(overlay)
}

export async function apiClient({
  url,
  data,
  params,
  method = "POST",
  headers = {},
  noHeaders = false,
  encrypt = false,
  decrypt = false,
  noAuth = false,
  withCredentials = true,
  skipSuspend = false,
  ...rest
}) {
  const finalHeaders = noHeaders
    ? {}
    : {
      "Content-Type": "application/json",
      ...headers,
    };

  const payload = encrypt
    ? { Payload: data ? encryptPayload(data) : "" }
    : data;

  if (!noAuth) {
    const token = getAccessToken();

    if (token) {
      finalHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  try {
    const res = await axios({
      method,
      url,
      data: payload,
      params,
      headers: finalHeaders,
      withCredentials,
      ...rest,
    });

    return decrypt && res?.data?.Payload
      ? decryptPayload(res.data.Payload)
      : res.data;

  } catch (err) {

    const result =
      decrypt && err?.response?.data?.Payload
        ? decryptPayload(err.response.data.Payload)
        : err?.response?.data;

    const status = err?.response?.status;
    const message = result?.message ?? "";


    // License suspended
    if (status === 403) {
      console.log("message", message);
      if (!skipSuspend) {
        _showSuspended(message)
      }
      throw { ...err, response: { ...err?.response, data: result } }
    }

    if (message === "Your session has expired. Please log in again.") {
      showToast.error("Your session has expired. Please log in again.");
      localStorage.removeItem(LOCALSTORAGE_KEY);
      localStorage.removeItem("seenPopup");
      window.location.href = "/";
      return;
    }
    const selfSignout = localStorage.getItem("self-signout");
    if (status === 401 && !rest._retry && selfSignout !== "true") {
      try {
        const token = getRefreshToken();
        if (!token) throw new Error("No refresh token found");
        const response = await axios.get(`${API_URL}/auth/refresh/login`, {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const decrypt = response?.data?.Payload
          ? decryptPayload(response.data.Payload)
          : response.data;
        if (decrypt?.data?.accessToken) {
          updateLocalStorage("accessToken", decrypt?.data?.accessToken);
        }

        return apiClient({
          url,
          data,
          params,
          method,
          headers,
          noHeaders,
          encrypt,
          decrypt,
          noAuth,
          withCredentials,
          skipSuspend,
          _retry: true,
          ...rest,
        });
      } catch (refreshErr) {
        console.error("Refresh token failed", refreshErr);
        showToast.error(
          refreshErr?.message ??
          "Unauthorized access. You have been logged out."
        );
        localStorage.removeItem(LOCALSTORAGE_KEY);
        // localStorage.removeItem("seenPopup");
        window.location.href = "/";
        throw refreshErr;
      }
    }

    // ✅ CASE 3: Other unauthorized cases
    if (status === 401 && selfSignout !== "true") {
      showToast.error(message || "Unauthorized access. Please log in again.");
      localStorage.removeItem(LOCALSTORAGE_KEY);
      localStorage.removeItem("seenPopup");
      if (window.location.pathname !== "/") {
        window.location.href = "/";
      }
      return;
    }

    throw { ...err, response: { ...err?.response, data: result } };
  }
}
