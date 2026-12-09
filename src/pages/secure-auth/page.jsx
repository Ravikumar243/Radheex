"use client";
import React, { useEffect, useState } from "react";
import "./secure-auth.css";
import CasinoHeader from "@/components/CasinoHeader";
import { Download, ShieldCheck } from "lucide-react";
import {
  downloadAPK,
  getGoogleQrCode,
  getUserDetails,
  disableTwoFactor,
  generatePin,
  setupTelegram2FA,
  getLoginUserId,
} from "@/services/layout";
import { Modal } from "react-bootstrap";
import { showToast } from "@/libs/toast-utilis";
import { useUser } from "@/Context/UserProvider";
// import { FaAndroid } from "react-icons/fa";

const SecureAuthPage = () => {
  const { user: currentUser } = useUser();
  const [activeTab, setActiveTab] = useState("google");
  const [password, setPassword] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [userId, setUserId] = useState("");
  const [isQrLoading, setIsQrLoading] = useState(false);
  const [isDisabling, setIsDisabling] = useState(false);
  const [pinNumber, setPinNumber] = useState("");
  const [isPinLoading, setIsPinLoading] = useState(false);

  // Telegram 2FA states
  const [showTelegramModal, setShowTelegramModal] = useState(false);
  const [telegramToken, setTelegramToken] = useState("");
  const [isTelegramLoading, setIsTelegramLoading] = useState(false);

  const handleDisableTwoFactor = async () => {
    if (isDisabling) return;
    try {
      setIsDisabling(true);
      const currentUserId = currentUser?._id || currentUser?.id || userId || getLoginUserId();
      if (!currentUserId) {
        showToast.error("User ID not found");
        return;
      }
      const res = await disableTwoFactor({
        userId: currentUserId,
        status: false,
      });
      showToast.success(res?.message || "Secure Auth disabled successfully");
    } catch (error) {
      console.log("DISABLE TWO FACTOR ERROR", error);
      showToast.error(error?.message || "Failed to disable Secure Auth");
    } finally {
      setIsDisabling(false);
    }
  };

  const handleDownload = async () => {
    if (isDownloading) return;

    try {
      setIsDownloading(true);

      const res = await downloadAPK();

      const blob =
        res instanceof Blob
          ? res
          : res?.data;

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        "SecureAuth.apk"
      );

      document.body.appendChild(link);

      link.click();

      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 100);

      showToast.success(
        "APK downloaded successfully"
      );
    } catch (error) {
      console.log(
        "APK DOWNLOAD ERROR",
        error
      );

      showToast.error(
        "Failed to download APK"
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      setIsQrLoading(true);

      // get user details
      const user =
        await getUserDetails();

      const targetUserId =
        user?._id || user?.id || currentUser?._id || currentUser?.id || getLoginUserId();

      if (!targetUserId) {
        showToast.error(
          "User not found"
        );

        return;
      }

      setUserId(targetUserId);

      // get qr
      const res =
        await getGoogleQrCode(
          targetUserId
        );

      if (res?.qrCode) {
        setQrCode(
          res.qrCode
        );

        setShowQrModal(
          true
        );
      } else {
        showToast.error(
          "QR code not found"
        );
      }
    } catch (error) {
      console.log(error);

      showToast.error(
        error?.message ||
        "Failed to load QR"
      );
    } finally {
      setIsQrLoading(
        false
      );
    }
  };

  const handleTelegramAuth = async () => {
    if (isTelegramLoading) return;
    try {
      setIsTelegramLoading(true);

      let targetUserId = currentUser?._id || currentUser?.id || userId;
      if (!targetUserId) {
        const user = await getUserDetails();
        targetUserId = user?._id || user?.id;
      }
      if (!targetUserId) {
        targetUserId = getLoginUserId();
      }

      if (!targetUserId) {
        showToast.error("User not found");
        return;
      }

      setUserId(targetUserId);

      const res = await setupTelegram2FA(targetUserId);
      console.log("TELEGRAM 2FA RESPONSE:", res);

      const token =
        res?.token ||
        res?.data?.token ||
        res?.data?.telegramToken ||
        res?.telegramToken ||
        res?.data?.data?.token ||
        res?.data?.code ||
        res?.code ||
        res?.data?.otp ||
        res?.otp ||
        (typeof res?.data === "string" || typeof res?.data === "number"
          ? res.data
          : typeof res === "string" || typeof res === "number"
          ? res
          : null);

      let finalToken = token;
      if (!finalToken && res?.data && typeof res.data === "object") {
        for (const [key, value] of Object.entries(res.data)) {
          if (
            (typeof value === "string" || typeof value === "number") &&
            (key.toLowerCase().includes("token") ||
              key.toLowerCase().includes("code") ||
              key.toLowerCase().includes("otp") ||
              key.toLowerCase().includes("key") ||
              key.toLowerCase().includes("secret") ||
              key.toLowerCase().includes("auth"))
          ) {
            finalToken = value;
            break;
          }
        }
        if (!finalToken) {
          const firstVal = Object.values(res.data).find(
            (v) => typeof v === "string" || typeof v === "number"
          );
          if (firstVal) finalToken = firstVal;
        }
      }

      if (finalToken) {
        setTelegramToken(String(finalToken));
        setShowTelegramModal(true);
      } else {
        if (res?.message) {
          showToast.info(res.message);
        }
        if (res?.data) {
          setTelegramToken(typeof res.data === "object" ? JSON.stringify(res.data) : String(res.data));
          setShowTelegramModal(true);
        } else {
          showToast.error("Failed to get Telegram token");
        }
      }
    } catch (error) {
      console.error("TELEGRAM 2FA ERROR:", error);
      showToast.error(error?.message || "Failed to setup Telegram 2FA");
    } finally {
      setIsTelegramLoading(false);
    }
  };

  const fetchPin = async () => {
    try {
      setIsPinLoading(true);
      const res = await generatePin();
      console.log("PIN GENERATION RESPONSE:", res);
      const pin = res?.data?.pin || res?.pin || res?.data;
      if (pin) {
        setPinNumber(String(pin));
      }
    } catch (error) {
      console.error("PIN GENERATION ERROR:", error);
      showToast.error(error?.message || "Failed to generate PIN");
    } finally {
      setIsPinLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "mobile" || !pinNumber) {
      fetchPin();
    }
  }, [activeTab]);

  return (
    <div className="report-page">
      <div className="center-container">
        <div className="card">
          <CasinoHeader
            title="Secure Auth Verification"
            className="card-header report-title-card-header"
          />
          <div className="card-body">
            <div className="container-fluid mt-3 secure-auth">
              <div className="row justify-content-center">
                <div className="col-md-8 text-center">
                  {/* Status */}
                  <div>
                    <span>Secure Auth Verification Status:</span>
                    <button
                      onClick={handleDisableTwoFactor}
                      disabled={isDisabling}
                      className="bg-danger text-white ms-3 border-0 rounded"
                      style={{
                        padding: "4px 10px",
                        fontSize: "12px",
                        fontWeight: "600",
                        cursor: isDisabling ? "not-allowed" : "pointer",
                        opacity: isDisabling ? 0.7 : 1,
                      }}
                    >
                      {isDisabling ? "Processing..." : "Disabled"}
                    </button>
                  </div>

                  <div className="mt-1">
                    Please select below option to enable secure auth
                    verification
                  </div>

                  {/* Tabs */}
                  <div className="nav nav-tabs" role="tablist">
                    <div className="nav-item">
                      <button
                        role="tab"
                        className={`nav-link ${
                          activeTab === "mobile" ? "active" : ""
                        }`}
                        onClick={() => setActiveTab("mobile")}
                      >
                        Enable Using Mobile App
                      </button>
                    </div>
                    <div className="nav-item">
                      <button
                        role="tab"
                        className={`nav-link ${
                          activeTab === "google" ? "active" : ""
                        }`}
                        onClick={() => setActiveTab("google")}
                      >
                        Enable Using Google Auth
                      </button>
                    </div>
                    <div className="nav-item">
                      <button
                        role="tab"
                        className={`nav-link ${
                          activeTab === "telegram" ? "active" : ""
                        }`}
                        onClick={() => setActiveTab("telegram")}
                      >
                        Enable Using Telegram
                      </button>
                    </div>
                  </div>

                  {/* Tab Content */}
                  <div className="tab-content">
                    {/* Mobile Tab */}
                    {activeTab === "mobile" && (
                      <div
                        role="tabpanel"
                        id="secure-auth-tabs-tabpane-1"
                        aria-labelledby="secure-auth-tabs-tab-1"
                        className="fade tab-pane active show"
                      >
                        <div>
                          Please enter below auth code in your 'Secure Auth
                          Verification App'.
                        </div>
                        <div className="text-center my-4">
                          {isPinLoading ? (
                            <div className="text-muted" style={{ fontSize: "16px" }}>Generating PIN...</div>
                          ) : pinNumber ? (
                            <div className="verify-code">{pinNumber}</div>
                          ) : (
                            <div className="text-muted" style={{ fontSize: "16px" }}>No PIN generated</div>
                          )}
                        </div>
                        {/* <div className="verification-code mt-1">497678</div> */}
                        <div className="mt-1">
                          <b>
                            If you haven't downloaded,
                            <br />
                            please download 'Secure Auth Verification App' from
                            below link.
                          </b>
                        </div>
                        <div className="mt-1">
                          Using this app you will receive auth code during login
                          authentication
                        </div>
                        <div className="tw:flex tw:justify-center tw:mt-[3rem] pb-4">
                          <button
                            onClick={handleDownload}
                            disabled={isDownloading}
                            className="btn btn-primary d-flex align-items-center justify-content-center gap-2"
                            style={{
                              backgroundColor: "#0b5ed7",
                              borderColor: "#0a58ca",
                              padding: "10px 24px",
                              fontSize: "16px",
                              fontWeight: "600",
                              borderRadius: "4px",
                              cursor: "pointer",
                              display: "inline-flex",
                            }}
                          >
                            {isDownloading ? (
                              <>
                                <i className="fas fa-spinner fa-spin me-2" />
                                Downloading...
                              </>
                            ) : (
                              <>
                                <svg
                                  viewBox="0 0 24 24"
                                  width="20"
                                  height="20"
                                  fill="currentColor"
                                  style={{ marginRight: '6px' }}
                                >
                                  <path d="M16.63 15.3c-.37 0-.67-.3-.67-.67 0-.37.3-.67.67-.67s.67.3.67.67c0 .37-.3.67-.67.67m-9.26 0c-.37 0-.67-.3-.67-.67 0-.37.3-.67.67-.67s.67.3.67.67c0 .37-.3.67-.67.67M17.9 9.92l1.9-3.3a.5.5 0 1 0-.86-.5l-1.9 3.3a11.13 11.13 0 0 0-10.08 0L5.06 6.12a.5.5 0 0 0-.86.5l1.9 3.3A11.39 11.39 0 0 0 2 19.33a.5.5 0 0 0 1 0 10.4 10.4 0 0 1 20 0 .5.5 0 0 0 1 0 11.39 11.39 0 0 0-4.1-9.41"/>
                                </svg>
                                Download on the Android
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Google Auth Tab */}
                    {activeTab === "google" && (
                      <div
                        role="tabpanel"
                        id="secure-auth-tabs-tabpane-2"
                        aria-labelledby="secure-auth-tabs-tab-2"
                        className="fade tab-pane active show"
                      >
                        <div className="tw:text-center tw:mt-4">
                          <div className="tw:mb-3">
                            Click below to enable Google Authenticator
                          </div>

                          <span
                            onClick={handleGoogleAuth}
                            className="
                              tw:text-blue-600
                              hover:tw:text-blue-800
                              tw:underline
                              tw:cursor-pointer
                              tw:font-semibold
                            "
                            style={{ cursor: isQrLoading ? "not-allowed" : "pointer" }}
                          >
                            {isQrLoading
                              ? "Loading QR Code..."
                              : "Google Auth Verification"}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Telegram Tab */}
                    {activeTab === "telegram" && (
                      <div
                        role="tabpanel"
                        id="secure-auth-tabs-tabpane-3"
                        aria-labelledby="secure-auth-tabs-tab-3"
                        className="fade tab-pane active show"
                      >
                        <div className="tw:text-center tw:mt-4">
                          <div
                            className="tw:mb-3 tw:cursor-pointer"
                            onClick={handleTelegramAuth}
                          >
                            Click below to enable Telegram Authenticator
                          </div>

                          <span
                            onClick={handleTelegramAuth}
                            className="
                              tw:text-blue-600
                              hover:tw:text-blue-800
                              tw:underline
                              tw:cursor-pointer
                              tw:font-semibold
                            "
                            style={{
                              cursor: isTelegramLoading ? "not-allowed" : "pointer",
                              fontSize: "16px",
                            }}
                          >
                            {isTelegramLoading
                              ? "Loading Token..."
                              : "Telegram Auth Verification"}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Google QR Modal */}
      <Modal
        show={showQrModal}
        onHide={() => setShowQrModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Google Auth Verification
          </Modal.Title>
        </Modal.Header>

        <Modal.Body
          className="d-flex flex-column align-items-center justify-content-center text-center"
          style={{
            minHeight: "420px",
          }}
        >
          <p className="mb-3">
            Scan QR using Google Authenticator
          </p>

          {qrCode && (
            <img
              src={qrCode}
              alt="Google Auth QR"
              style={{
                width: "260px",
                height: "260px",
                objectFit: "contain",
                display: "block",
                margin: "0 auto",
              }}
            />
          )}

          <button
            className="btn btn-primary mt-4"
            onClick={() => setShowQrModal(false)}
          >
            Close
          </button>
        </Modal.Body>
      </Modal>

      {/* Telegram Token Modal */}
      <Modal
        show={showTelegramModal}
        onHide={() => setShowTelegramModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            Telegram Auth Verification
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="d-flex flex-column align-items-center justify-content-center text-center p-4">
          <p className="mb-2" style={{ fontSize: "15px", color: "#555" }}>
            Your Telegram 2FA Verification Token:
          </p>

          {telegramToken ? (
            <div className="my-3 text-center w-100">
              <div
                className="verify-code"
                style={{
                  backgroundColor: "#3c4852",
                  color: "#fff",
                  fontFamily: "monospace, sans-serif",
                  borderRadius: "8px",
                  wordBreak: "break-all",
                  fontSize: telegramToken.length > 12 ? "22px" : "36px",
                  letterSpacing: telegramToken.length > 12 ? "3px" : "10px",
                  padding: "16px 24px",
                  maxWidth: "100%",
                  display: "inline-block",
                  boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                }}
              >
                {telegramToken}
              </div>
              <div className="mt-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => {
                    navigator.clipboard.writeText(telegramToken);
                    showToast.success("Token copied to clipboard!");
                  }}
                  style={{ fontSize: "13px" }}
                >
                  <i className="fas fa-copy me-1" /> Copy Token
                </button>
              </div>
            </div>
          ) : (
            <div className="text-muted my-4">No token available</div>
          )}

          <p className="text-muted mt-2 mb-3" style={{ fontSize: "13px" }}>
            Please use this token with Telegram to complete your authentication.
          </p>

          <button
            className="btn btn-primary mt-2"
            style={{ minWidth: "120px" }}
            onClick={() => setShowTelegramModal(false)}
          >
            Close
          </button>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default SecureAuthPage;

