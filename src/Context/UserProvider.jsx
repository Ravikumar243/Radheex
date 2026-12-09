import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getUserDetails, logoutRequest } from "@/services/layout";
import { useLocation, useNavigate } from "react-router-dom";
import { showToast } from "@/libs/toast-utilis";
import { getLocalStorage, LOCALSTORAGE_KEY, updateLocalStorage } from "@/libs/utils";

const UserContext = createContext(null);

const INACTIVITY_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_DURATION_MS = 60 * 60 * 1000; // 1 hour absolute limit
const CHECK_INTERVAL_MS = 10000; // interval to check expiration (can be 1s or 5s)
const LAST_ACTIVITY_KEY = "app_last_activity_v1";

export function UserProvider({ children }) {
  const router = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAcceptRules, setIsAcceptRules] = useState(false);
  const [user, setUser] = useState(null);
  const [sport, setSport] = useState(() => {
    const localData = getLocalStorage();
    if (localData?.sport !== undefined) {
      return (
        localData.sport !== false &&
        localData.sport !== "false" &&
        localData.sport !== 0
      );
    }
    return true;
  });
  const [casino, setCasino] = useState(() => {
    const localData = getLocalStorage();
    if (localData?.casino !== undefined) {
      return (
        localData.casino !== false &&
        localData.casino !== "false" &&
        localData.casino !== 0
      );
    }
    return true;
  });
  const [sportsType, setSportsType] = useState(() => {
    const localData = getLocalStorage();
    return Array.isArray(localData?.sports_type) ? localData.sports_type : [];
  });
  const [isCasinoThirdParty, setIsCasinoThirdParty] = useState(() => {
    const localData = getLocalStorage();
    return Boolean(
      localData?.isCasinoThirdParty === true ||
      localData?.isCasinoThirdParty === "true" ||
      localData?.isCasinoThirdParty === 1
    );
  });
  const [interCasino, setInterCasino] = useState(() => {
    const localData = getLocalStorage();
    if (localData?.interCasino !== undefined) {
      return (
        localData.interCasino !== false &&
        localData.interCasino !== "false" &&
        localData.interCasino !== 0
      );
    }
    return true;
  });

  const errorCountRef = useRef(0);
  const heartbeatRef = useRef(null); // for periodic server fetch
  const expirationCheckRef = useRef(null);
  const bcRef = useRef(null);
  const lastFetchUserTimeRef = useRef(0);

  // Helper: write lastActivity
  const writeLastActivity = (ts = Date.now()) => {
    try {
      localStorage.setItem(LAST_ACTIVITY_KEY, String(ts));
      // also broadcast via BroadcastChannel if exists
      if (bcRef.current) {
        bcRef.current.postMessage({ type: "activity", ts });
      }
    } catch (e) {
      console.warn("Could not write lastActivity", e);
    }
  };

  // Helper: read lastActivity
  const readLastActivity = () => {
    const v = localStorage.getItem(LAST_ACTIVITY_KEY);
    return v ? Number(v) : 0;
  };

  // Fetch user (do not recurse with setTimeout directly; use interval/heartbeat)
  const fetchUser = async () => {
    if (localStorage.getItem("self-signout")) return;
    try {
      const res = await getUserDetails();
      if (res) {
        const userObj = res.user || res.data || res;
        setUser(userObj);
        setIsAuthenticated(true);

        const storageUpdates = {};

        const sportVal =
          res?.sport !== undefined
            ? res.sport
            : res?.data?.sport !== undefined
              ? res.data.sport
              : (res?.user?.sport !== undefined
                ? res.user.sport
                : userObj?.sport);

        if (sportVal !== undefined) {
          const isSportActive =
            sportVal !== false &&
            sportVal !== "false" &&
            sportVal !== 0;
          setSport(isSportActive);
          storageUpdates.sport = isSportActive;
        }

        const casinoVal =
          res?.casino !== undefined
            ? res.casino
            : res?.data?.casino !== undefined
              ? res.data.casino
              : (res?.user?.casino !== undefined
                ? res.user.casino
                : userObj?.casino);

        if (casinoVal !== undefined) {
          const isCasinoActive =
            casinoVal !== false &&
            casinoVal !== "false" &&
            casinoVal !== 0;
          setCasino(isCasinoActive);
          storageUpdates.casino = isCasinoActive;
        }

        const sportsTypeVal =
          res?.sports_type !== undefined
            ? res.sports_type
            : res?.data?.sports_type !== undefined
              ? res.data.sports_type
              : (res?.user?.sports_type !== undefined
                ? res.user.sports_type
                : userObj?.sports_type);

        if (sportsTypeVal !== undefined) {
          let parsedSportsType = sportsTypeVal;
          if (typeof sportsTypeVal === "string") {
            try {
              const parsed = JSON.parse(sportsTypeVal);
              parsedSportsType = Array.isArray(parsed) ? parsed : sportsTypeVal.split(",").map((s) => s.trim());
            } catch {
              parsedSportsType = sportsTypeVal.split(",").map((s) => s.trim());
            }
          }
          setSportsType(parsedSportsType);
          storageUpdates.sports_type = parsedSportsType;
        }

        const isCasinoThirdPartyVal =
          res?.isCasinoThirdParty !== undefined
            ? res.isCasinoThirdParty
            : res?.data?.isCasinoThirdParty !== undefined
              ? res.data.isCasinoThirdParty
              : (res?.user?.isCasinoThirdParty !== undefined
                ? res.user.isCasinoThirdParty
                : userObj?.isCasinoThirdParty);

        if (isCasinoThirdPartyVal !== undefined) {
          const isThirdPartyBool =
            isCasinoThirdPartyVal === true ||
            isCasinoThirdPartyVal === "true" ||
            isCasinoThirdPartyVal === 1;
          setIsCasinoThirdParty(isThirdPartyBool);
          storageUpdates.isCasinoThirdParty = isThirdPartyBool;
        }

        const interCasinoVal =
          res?.interCasino !== undefined
            ? res.interCasino
            : res?.data?.interCasino !== undefined
              ? res.data.interCasino
              : (res?.user?.interCasino !== undefined
                ? res.user.interCasino
                : userObj?.interCasino);

        if (interCasinoVal !== undefined) {
          const isInterCasinoActive =
            interCasinoVal !== false &&
            interCasinoVal !== "false" &&
            interCasinoVal !== 0;
          setInterCasino(isInterCasinoActive);
          storageUpdates.interCasino = isInterCasinoActive;
        }

        if (Object.keys(storageUpdates).length > 0) {
          updateLocalStorage(storageUpdates);
        }

        const localData = getLocalStorage();
        if (localData) {
          if (sportVal === undefined && localData.sport !== undefined) {
            setSport(
              localData.sport !== false &&
              localData.sport !== "false" &&
              localData.sport !== 0
            );
          }
          if (casinoVal === undefined && localData.casino !== undefined) {
            setCasino(
              localData.casino !== false &&
              localData.casino !== "false" &&
              localData.casino !== 0
            );
          }
          if (sportsTypeVal === undefined && localData.sports_type !== undefined) setSportsType(localData.sports_type);
          if (isCasinoThirdPartyVal === undefined && localData.isCasinoThirdParty !== undefined) {
            setIsCasinoThirdParty(
              localData.isCasinoThirdParty === true ||
              localData.isCasinoThirdParty === "true" ||
              localData.isCasinoThirdParty === 1
            );
          }
          if (interCasinoVal === undefined && localData.interCasino !== undefined) {
            setInterCasino(
              localData.interCasino !== false &&
              localData.interCasino !== "false" &&
              localData.interCasino !== 0
            );
          }
        }

        errorCountRef.current = 0;
        lastFetchUserTimeRef.current = Date.now();
      } else {
        errorCountRef.current++;
        // Only log out after consecutive persistent failures to avoid logout from transient socket delays
        if (errorCountRef.current >= 5) {
          setUser(null);
          setIsAuthenticated(false);
        }
      }
    } catch (err) {
      if (localStorage.getItem("self-signout")) return;
      console.error("Error fetching user:", err?.status);
      if (err?.status === 403 || err?.status === 401) {
        showToast.error(
          err?.message ?? "You don’t have permission to access this resource.",
        );
        setUser(null);
        setIsAuthenticated(false);
        router("/");
        return;
      }
      // For other errors (network/transient), do not logout.
      // Just increment trace for debug/cutoff if needed.
      errorCountRef.current++;
    }
  };

  const logout = async (reason = false, { fromRemote = false } = {}) => {
    if (!fromRemote) {
      broadcastLogout(reason || "Session expired");
    }

    try {
      if (!fromRemote) await logoutRequest();
    } catch (e) {
      console.warn("Logout request failed:", e);
    }

    setUser(null);
    setSport(true);
    setCasino(true);
    setSportsType([]);
    setIsCasinoThirdParty(false);
    setInterCasino(true);
    localStorage.removeItem(LOCALSTORAGE_KEY);
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    setIsAuthenticated(false);
    if (reason) showToast.error(reason);
    router("/");
  };

  // Called when we detect activity (user interacted)
  const onActivity = () => {
    // update shared last-activity
    writeLastActivity();

    // optionally refresh server-side session (do this sparingly)
    // We will call fetchUser once on activity to keep server session alive
    // Throttle: only fetch user if it's been more than 1 minute since last fetch
    if (Date.now() - lastFetchUserTimeRef.current > 60000) {
      if (!heartbeatRef.current) {
        heartbeatRef.current = setTimeout(async () => {
          await fetchUser();
          clearTimeout(heartbeatRef.current);
          heartbeatRef.current = null;
        }, 2000); // 2 seconds debounce
      }
    }
  };

  // Setup DOM event listeners for activity
  const setupActivityListeners = () => {
    const events = [
      "click",
      "mousemove",
      "keydown",
      "scroll",
      "touchstart",
      "focus",
    ];
    const handler = () => onActivity();
    events.forEach((e) => window.addEventListener(e, handler));
    // also use visibilitychange (when tab becomes visible)
    const onVisibility = () => {
      if (!document.hidden) onActivity();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      events.forEach((e) => window.removeEventListener(e, handler));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  };

  // Periodic expiration checker: compare local lastActivity and only logout if expired
  const startExpirationChecker = () => {
    stopExpirationChecker();
    expirationCheckRef.current = setInterval(() => {
      const data = getLocalStorage();
      const loginTime = data?.loginTime;
      const now = Date.now();

      // Absolute 1-hour session limit check
      if (loginTime) {
        if (now - loginTime >= SESSION_DURATION_MS) {
          logout("Your session has expired.");
          return;
        }
      }

      const last = readLastActivity();
      if (last === 0) return; // no activity recorded yet
      if (now - last >= INACTIVITY_MS) {
        // important: double-check server-side if you want — but here we logout
        logout("Your session has expired due to inactivity.");
      }
      // else do nothing - other tabs will update lastActivity
    }, CHECK_INTERVAL_MS);
  };

  const stopExpirationChecker = () => {
    if (expirationCheckRef.current) {
      clearInterval(expirationCheckRef.current);
      expirationCheckRef.current = null;
    }
  };

  // Set up BroadcastChannel and fallback 'storage' listener
  const setupCrossTabSync = () => {
    if ("BroadcastChannel" in window) {
      bcRef.current = new BroadcastChannel("app_user_channel_v1");
      bcRef.current.onmessage = (ev) => {
        const { data } = ev;
        if (!data) return;
        if (data.type === "activity") {
          // sync local lastActivity with the one broadcasted
          localStorage.setItem(LAST_ACTIVITY_KEY, String(data.ts));
        } else if (data.type === "logout") {
          // remote logout requested
          logout(data.reason || "Logged out from another tab", {
            fromRemote: true,
          });
        }
      };
    } else {
      // fallback to storage event: other tabs will write LAST_ACTIVITY_KEY
      window.addEventListener("storage", (e) => {
        if (e.key === LAST_ACTIVITY_KEY && e.newValue) {
          // nothing else required — expiration checker reads localStorage directly
        }
        // optional: remote logout signal
        if (e.key === "app_logout_signal" && e.newValue) {
          const parsed = JSON.parse(e.newValue);
          logout(parsed?.reason || "Logged out from another tab", {
            fromRemote: true,
          });
        }
      });
    }

    logout;
  };

  // expose a function to broadcast logout to other tabs
  const broadcastLogout = (reason = "") => {
    if (bcRef.current) {
      bcRef.current.postMessage({ type: "logout", reason });
    } else {
      localStorage.setItem(
        "app_logout_signal",
        JSON.stringify({ t: Date.now(), reason }),
      );
      // remove the key quickly so storage event can fire
      setTimeout(() => localStorage.removeItem("app_logout_signal"), 500);
    }
  };

  // When we perform logout locally, also broadcast so other tabs clear themselves
  const logoutAndBroadcast = (reason = false) => logout(reason);

  // initialization
  useEffect(() => {
    // hydrate from localStorage
    const data = getLocalStorage();
    const persisted = data?.user;
    const loginTime = data?.loginTime;

    if (loginTime && Date.now() - loginTime >= SESSION_DURATION_MS) {
      logout("Your session has expired.");
      return;
    }

    if (persisted && persisted?._id) {
      setUser(persisted);
      setIsAuthenticated(true);
    }

    if (data) {
      if (data.sport !== undefined) {
        setSport(
          data.sport !== false &&
          data.sport !== "false" &&
          data.sport !== 0
        );
      }
      if (data.casino !== undefined) {
        setCasino(
          data.casino !== false &&
          data.casino !== "false" &&
          data.casino !== 0
        );
      }
      if (data.sports_type !== undefined) setSportsType(data.sports_type);
    }

    setupCrossTabSync();

    return () => {
      if (bcRef.current) {
        bcRef.current.close();
        bcRef.current = null;
      }
    };
    // run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // when authentication state changes
  useEffect(() => {
    if (isAuthenticated) {
      // always write last activity on fresh auth to ensure we don't start with stale data
      writeLastActivity();

      // start checking expiration
      startExpirationChecker();

      // start activity listeners which call onActivity() and update lastActivity
      const cleanupActivity = setupActivityListeners();

      // start a regular server-side heartbeat if you want (e.g., every 5m)
      // Here we fetch user details once to validate session; you can change interval
      fetchUser();
      const heartbeatInterval = setInterval(() => {
        fetchUser();
      }, 300000); // 5 minutes

      return () => {
        cleanupActivity();
        stopExpirationChecker();
        clearInterval(heartbeatInterval);
      };
    } else {
      // not authenticated: stop everything
      stopExpirationChecker();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    if (user?._id && user?.currentToken && !user?.isLogin) {
      router("/change-password");
    }
    if (user?._id && user?.isLogin && !user?.isAcceptRules) {
      setIsAcceptRules(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.pathname, user]);
  useEffect(() => {
    if (!isAuthenticated) return;

    fetchUser();

    const interval = setInterval(() => {
      fetchUser();
    }, 2000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  return (
    <UserContext.Provider
      value={{
        user,
        sport,
        casino,
        sportsType,
        isCasinoThirdParty,
        interCasino,
        fetchUser,
        updateAuth: setIsAuthenticated,
        logout: logoutAndBroadcast,
        isAcceptRules,
        setIsAcceptRules,
        isLoading,
        setIsLoading,
        touchSession: onActivity,
      }}
    >
      {isLoading && (
        <div className="loader-overlay">
          <i className="fas fa-spinner fa-spin"></i>
        </div>
      )}
      {children}
    </UserContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used within <UserProvider>");
  }
  return ctx;
};
