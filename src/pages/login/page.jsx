import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./login.css";
import * as Yup from "yup";
import { ErrorMessage, Field, Form, Formik } from "formik";
import { demoLogin, getGoogleQrCode, login, verifyOtp, downloadAPKlogin } from "@/services/layout";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/Context/UserProvider";
import { useDomainConfig } from "@/Context/DomainProvider";
import { encryptPayload, getEnv } from "@/libs/crypto";
import { getWhatsAppNumber, LOCALSTORAGE_KEY } from "@/libs/utils";
import { Modal } from "react-bootstrap";
import { showToast } from "@/libs/toast-utilis";
import { Download } from "lucide-react";
// const STORAGE_URL = getEnv("VITE_API_STORAGE");
const STORAGE_URL = import.meta.env.VITE_API_STORAGE;


// const STORAGE_URL = "https://sportexchange.online/sport/";
// const STORAGE_URL = "https://allpanelex.site/sport/";

// const STORAGE_URL = `${window.location.origin}/sport/`;

const validationSchema = Yup.object({
  username: Yup.string().trim().required("Username is required"),
  password: Yup.string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
});
const Page = () => {
  const route = useNavigate();
  const { user, fetchUser, updateAuth, setIsAcceptRules } = useUser();
  const config = useDomainConfig();

  const [showOtpField, setShowOtpField] = useState(false);
  const [otp, setOtp] = useState("");
  const [loginPayload, setLoginPayload] = useState(null);
  const [userId, setUserId] = useState("");
  const [showQrModal, setShowQrModal] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  useEffect(() => {
    if (user && (user?.role === "user" || user?.role === "demo")) {
      route("/");
    }
  }, [user]);
  // const handleSubmit = async (values, { setSubmitting }) => {
  //   try {
  //     const res = await login(values);

  //     console.log("LOGIN SUCCESS:", res);

  //     setLoginPayload(values);

  //     // Normal flow → show OTP
  //     setShowOtpField(true);

  //     // Save userId if available
  //     const userId =
  //       res?.data?.userId ||
  //       res?.userId;

  //     if (userId) {
  //       setUserId(userId);
  //     }

  //     showToast.success(
  //       res?.message ||
  //       "Login successful"
  //     );
  //   } catch (error) {
  //     console.log("LOGIN ERROR:", error);

  //     const errorData =
  //       error?.response?.data || error;

  //     const message =
  //       errorData?.message || "";

  //     const userId =
  //       errorData?.data?.userId ||
  //       errorData?.userId;

  //     // 2FA RESPONSE → DON'T OPEN QR
  //     if (
  //       message.toLowerCase().includes("2fa") &&
  //       userId
  //     ) {
  //       setLoginPayload(values);

  //       // Save userId only
  //       setUserId(userId);

  //       // Show OTP section
  //       setShowOtpField(true);

  //       showToast.success(message);

  //       return;
  //     }

  //     showToast.error(
  //       message || "Login failed"
  //     );
  //   } finally {
  //     setSubmitting(false);
  //   }
  // };
  // const handleGoogleAuth = async () => {
  //   try {
  //     const res = await getGoogleQrCode(userId);
  //     if (res?.qrCode) {
  //       setQrCode(res.qrCode);

  //       setShowQrModal(true);
  //     }
  //   } catch (error) {
  //     showToast.error(error?.message);
  //   }
  // };
  // const handleVerifyOtp = async () => {
  //   try {
  //     const res = await verifyOtp({
  //       username: loginPayload?.username,
  //       otp,
  //     });

  //     // if (res?.success) {
  //     const encryptToken = encryptPayload({
  //       accessToken: res?.accessToken,
  //       refreshToken: res?.refreshToken,
  //       user: res?.user,
  //     });

  //     localStorage.setItem(
  //       LOCALSTORAGE_KEY,
  //       encryptToken
  //     );

  //     localStorage.removeItem("seenPopup");
  //     localStorage.removeItem("self-signout");

  //     fetchUser();
  //     updateAuth(true);

  //     if (res?.data?.user?._id && res?.data?.user?.currentToken) {
  //       if (res?.data?.user?.isLogin) {
  //         if (!res?.data?.user?.isAcceptRules) {
  //           setIsAcceptRules(true);
  //         }
  //         route("/");
  //       }
  //       else {
  //         route("/change-password");
  //       }
  //     }


  //     // }
  //   } catch (error) {
  //     showToast.error(error?.message);
  //   }
  // };
  // const createDemoUser = async () => {
  //   try {
  //     const res = await demoLogin();
  //     if (res?.user?._id) {
  //       const encryptToken = encryptPayload({
  //         accessToken: res?.accessToken,
  //         refreshToken: res?.refreshToken,
  //         user: res?.user,
  //       });
  //       localStorage.setItem(LOCALSTORAGE_KEY, encryptToken);
  //       fetchUser();
  //       updateAuth(true);
  //       // await route("/");

  //     }
  //   } catch (error) { }
  // };

  // const showLoginPage = config?.show_login_page;
  // const handleDownload = () => {
  //   const link = document.createElement("a");

  //   link.href =
  //     "https://we.tl/t-Ef2fH4MtjdgAPS91";

  //   link.setAttribute(
  //     "download",
  //     "SecureAuth.apk"
  //   );

  //   link.setAttribute(
  //     "target",
  //     "_blank"
  //   );

  //   document.body.appendChild(link);

  //   link.click();

  //   document.body.removeChild(link);
  // };

  const saveLoginData = (res) => {
    const accessToken =
      res?.accessToken ||
      res?.data?.accessToken;

    const refreshToken =
      res?.refreshToken ||
      res?.data?.refreshToken;

    const loggedUser =
      res?.user ||
      res?.data?.user;

    // const sportVal = res?.sport !== undefined ? res.sport : res?.data?.sport;
    // const casinoVal = res?.casino !== undefined ? res.casino : res?.data?.casino;
    // const sportsTypeVal = res?.sports_type !== undefined ? res.sports_type : res?.data?.sports_type;
    const isCasinoThirdPartyVal =
      res?.isCasinoThirdParty !== undefined
        ? res.isCasinoThirdParty
        : res?.data?.isCasinoThirdParty !== undefined
          ? res.data.isCasinoThirdParty
          : (res?.user?.isCasinoThirdParty !== undefined
            ? res.user.isCasinoThirdParty
            : loggedUser?.isCasinoThirdParty);

    const interCasinoVal =
      res?.interCasino !== undefined
        ? res.interCasino
        : res?.data?.interCasino !== undefined
          ? res.data.interCasino
          : (res?.user?.interCasino !== undefined
            ? res.user.interCasino
            : loggedUser?.interCasino);

    const encryptToken =
      encryptPayload({
        accessToken,
        refreshToken,
        user: loggedUser,
        // sport: sportVal,
        // casino: casinoVal,
        // sports_type: sportsTypeVal,
        isCasinoThirdParty:
          isCasinoThirdPartyVal === true ||
          isCasinoThirdPartyVal === "true" ||
          isCasinoThirdPartyVal === 1,
        interCasino:
          interCasinoVal !== undefined
            ? interCasinoVal !== false &&
            interCasinoVal !== "false" &&
            interCasinoVal !== 0
            : true,
        loginTime: Date.now(),
      });

    localStorage.setItem(
      LOCALSTORAGE_KEY,
      encryptToken
    );

    localStorage.removeItem("seenPopup");
    localStorage.removeItem("self-signout");

    fetchUser();
    updateAuth(true);

    if (loggedUser?._id) {
      if (loggedUser?.isLogin) {
        if (!loggedUser?.isAcceptRules) {
          setIsAcceptRules(true);
        }

        route("/");
      } else {
        route("/change-password");
      }
    } else {
      route("/");
    }
  };

  const handleSubmit = async (
    values,
    { setSubmitting }
  ) => {
    try {
      const res = await login(values);

      console.log("LOGIN RESPONSE:", res);

      setLoginPayload(values);

      // CONDITION 1 → OTP REQUIRED
      if (
        res?.requiresOtp === true ||
        res?.data?.requiresOtp === true
      ) {
        setShowOtpField(true);

        showToast.success(
          res?.message ||
          "Please verify OTP"
        );

        return;
      }

      // CONDITION 2 → DIRECT LOGIN
      saveLoginData(res);

      showToast.success(
        res?.message ||
        "Login successful"
      );
    } catch (error) {
      console.log(error);

      showToast.error(
        error?.message ||
        error?.response?.data?.message ||
        "Login failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (enteredOtp = otp) => {
    try {
      const res = await verifyOtp({
        username: loginPayload?.username,
        otp: enteredOtp,
      });

      saveLoginData(res);

      showToast.success(
        res?.message ||
        "OTP verified"
      );
    } catch (error) {
      showToast.error(
        error?.message ||
        "OTP verification failed"
      );
    }
  };
  const createDemoUser =
    async () => {
      try {
        const res =
          await demoLogin();

        if (
          res?.user?._id
        ) {
          saveLoginData(res);
        }
      } catch { }
    };

  const showLoginPage =
    config?.show_login_page;

  const handleDownload = async () => {
    if (isDownloading) return;

    try {
      setIsDownloading(true);

      const res = await downloadAPKlogin();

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
  return (
    <div className="wrapper">
      <div className="login-page">
        <div className="login-box">
          {/* Logo */}
          <div className="tw:flex tw:justify-center tw:items-center">
            {config?.login_logo && (
              <Link href="/">
                <img
                  src={`${STORAGE_URL}${config.login_logo}`}
                  alt="Logo"
                  width={200}
                  height={80}
                />
              </Link>
            )}
          </div>

          {/* Login Form */}
          <div className="login-form mt-4">
            {!showOtpField && (
              <h4 className="text-center login-title">
                Login <i className="fas fa-hand-point-down"></i>
              </h4>
            )}
            <Formik
              initialValues={{ username: "", password: "" }}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting }) => (
                <Form autoComplete="off" className="form-horizontal">
                  {" "}
                  {!showOtpField ? (
                    <>
                      {/* Username */}
                      <div className="mb-4 input-group">
                        <div className="position-relative input-group">
                          <Field
                            name="username"
                            type="text"
                            placeholder="Username"
                            className="form-control"
                          />
                          <span className="input-group-text">
                            <i className="fas fa-user"></i>
                          </span>
                        </div>

                        <ErrorMessage
                          name="username"
                          component="p"
                          className="error-form"
                        />
                      </div>

                      {/* Password */}
                      {/* Password */}
                      <div className="mb-4 input-group">
                        <div className="position-relative input-group">
                          <Field
                            name="password"
                            type={isPasswordVisible ? "text" : "password"}
                            placeholder="Password"
                            className="form-control"
                          />

                          <button
                            type="button"
                            className="input-group-text"
                            onClick={() =>
                              setIsPasswordVisible((prev) => !prev)
                            }
                            style={{
                              cursor: "pointer",
                            }}
                          >
                            <i
                              className={
                                isPasswordVisible
                                  ? "fas fa-eye-slash"
                                  : "fas fa-eye"
                              }
                            ></i>
                          </button>
                        </div>

                        <ErrorMessage
                          name="password"
                          component="p"
                          className="error-form"
                        />
                      </div>

                      <div className="d-grid">
                        <button
                          type="submit"
                          className="btn btn-primary btn-block"
                          disabled={isSubmitting}
                        >
                          Login
                          <i className="fas fa-sign-in-alt float-end mt-1"></i>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="otp-card">

                        <div className="otp-heading">
                          Security Code Verification
                        </div>

                        <div className="otp-subtitle">
                          Enter 6-digit code from your security auth verification App
                        </div>

                        <div className="otp-container">
                          {[0, 1, 2, 3, 4, 5].map((index) => (
                            <input
                              key={index}
                              type="text"
                              maxLength={1}
                              inputMode="numeric"
                              className="otp-box"

                              value={otp[index] || ""}

                              onChange={(e) => {
                                const value =
                                  e.target.value.replace(/\D/g, "");

                                const arr =
                                  (otp || "").split("");

                                arr[index] = value;

                                const finalOtp =
                                  arr.join("");

                                setOtp(finalOtp);

                                if (
                                  value &&
                                  e.target.nextElementSibling
                                ) {
                                  e.target.nextElementSibling.focus();
                                }

                                // AUTO VERIFY
                                if (
                                  index === 5 &&
                                  finalOtp.length === 6
                                ) {
                                  handleVerifyOtp(finalOtp);
                                }
                              }}

                              onKeyDown={(e) => {
                                if (
                                  e.key === "Backspace" &&
                                  !otp[index] &&
                                  e.target.previousElementSibling
                                ) {
                                  e.target.previousElementSibling.focus();
                                }
                              }}
                            />
                          ))}
                        </div>

                      </div>
                    </>
                  )}
                  {showLoginPage && !showOtpField && <div className="d-grid mt-2">
                    <button
                      type="button"
                      className="btn btn-primary btn-block"
                      disabled={isSubmitting}
                      onClick={createDemoUser}
                    >
                      Login with demo ID{" "}
                      <i className="fas fa-sign-in-alt float-end mt-1"></i>
                    </button>
                  </div>}
                  {/* Forgot Password */}
                  {!showLoginPage && <div className="form-group text-end forgot-font">
                    <a
                      href="/forgot-password"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <u>Forgot Password?</u>
                    </a>
                  </div>}
                  {/* Register */}
                  {!config?.hide_register_page && !showLoginPage && <div className="mt-2 mb-4">
                    {/* <b>{"Don't have User?"}</b>
                    <Link className="ms-1" to="/register">
                      <b>Register here</b>
                    </Link> */}
                  </div>}
                  {/* reCAPTCHA Notice */}
                  {/* <button
                    type="button"
                    // onClick={handleDownload}
                    disabled={isDownloading}
                    className="
    btn
    btn-outline-primary
    w-100
    mt-2
    d-flex
    align-items-center
    justify-content-center
    gap-2
  "
                    style={{
                      opacity: isDownloading ? 0.7 : 1,
                      cursor: isDownloading
                        ? "not-allowed"
                        : "pointer",
                    }}
                  >
                    {isDownloading ? (
                      <>
                        <span
                          className="
          spinner-border
          spinner-border-sm
        "
                        />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download size={20} />
                        Download APK
                      </>
                    )}
                  </button> */}
                  {!showOtpField && (
                    <small className="recaptchaTerms mt-1">
                      This site is protected by reCAPTCHA and the Google{" "}
                      <a
                        href="https://policies.google.com/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Privacy Policy
                      </a>{" "}
                      and{" "}
                      <a
                        href="https://policies.google.com/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Terms of Service
                      </a>{" "}
                      apply.
                    </small>
                  )}

                  {/* Footer */}
                  {!showOtpField && (
                    <section className="footer footer-login">
                      <div className="footer-top">
                        {/* Links */}
                        <div className="footer-links">
                          <nav className="navbar navbar-expand-sm">
                            <ul className="navbar-nav">
                              <li className="nav-item">
                                <a
                                  className="nav-link"
                                  href="/terms-and-conditions"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Terms and Conditions
                                </a>
                              </li>
                              <li className="nav-item">
                                <a
                                  className="nav-link"
                                  href="/responsible-gaming"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Responsible Gaming
                                </a>
                              </li>
                            </ul>
                          </nav>
                        </div>

                        {/* Support */}
                        {config?.socialLinks?.whatsapp?.length > 0 && (
                          <div className="support-detail">
                            <h2 className="p-0 m-0">24X7 Support</h2>
                            <p className="p-0 m-0">
                              {getWhatsAppNumber(config?.socialLinks?.whatsapp)}
                            </p>
                          </div>
                        )}

                        {/* Social Icons */}
                        <div className="social-icons-box">
                          {config?.socialLinks &&
                            Object?.keys(config?.socialLinks) &&
                            Object?.keys(config?.socialLinks)
                              ?.filter(
                                (item) => config?.socialLinks?.[item]?.length > 0
                              )
                              ?.map((item, index) => {
                                return (
                                  <div key={index} className="social-icon">
                                    <a
                                      href={config?.socialLinks?.[item]}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                    >
                                      <img
                                        src={`/v91/static/front/img/social-icons/${item}.png`}
                                        alt={item}
                                        width={30}
                                        height={30}
                                      />
                                    </a>
                                  </div>
                                );
                              })}
                        </div>
                      </div>
                    </section>
                  )}
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </div>
      <Modal
        show={showQrModal}
        onHide={() => setShowQrModal(false)}
        // onHide={() => {
        //   setShowQrModal(false);

        //   // show OTP only after QR closes
        //   setShowOtpField(true);
        // }}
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
          {/* <button
            className="btn btn-primary mt-4"
            onClick={() => {
              setShowQrModal(false);

              // after closing QR → show OTP
              setShowOtpField(true);
            }}
          >
            Continue
          </button> */}
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default Page;
