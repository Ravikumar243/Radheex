import { Link } from "react-router-dom";
import React, { useEffect, useMemo, useState } from "react";
import "./Header.css";
import { Dropdown } from "react-bootstrap";
import { showToast } from "@/libs/toast-utilis";
import { useUser } from "@/Context/UserProvider";
import { useNavigate } from "react-router-dom";
import CommonModal from "./CommonModal";
import PriceTabs from "./PriceTabs";
import { getButtonList } from "@/services/dashboard";
import CommonTable from "./CommonTable";
import AviatorLogo from "../assets/aviator.svg";
import { Megaphone, Menu, UserRound } from "lucide-react";
import {
  accessRulesRequest,
  demoLogin,
  getAllBets,
  getBanner,
  getRulesList,
} from "@/services/layout";
import { cleanBookmaker, cleanMarketDisplay, getLocalStorage, LOCALSTORAGE_KEY, sport, updateLocalStorage } from "@/libs/utils";
import SearchBar from "./casino-result/SearchBar";
import { useDomainConfig } from "@/Context/DomainProvider";
// import homeSvg from "../../public/v91/static/front/img/icons/home-solid.svg";
import { encryptPayload, getEnv } from "@/libs/crypto";
import { formatBalance } from "../libs/utils";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Cricket", href: "/all-sports/4" },
  { label: "Tennis", href: "/all-sports/2" },
  { label: "Football", href: "/all-sports/1" },
  { label: "Table Tennis", href: "/all-sports/8" },
  // { label: "Baccarat", href: "/casino-list/LC/4/22" },
  // { label: "32 Cards", href: "/casino-list/LC/4/24" },
  // { label: "Teenpatti", href: "/casino-list/LC/4/20" },
  // { label: "Poker", href: "/casino-list/LC/4/21" },
  // { label: "Lucky 7", href: "/casino-list/LC/4/27" },
  { label: "Baccarat", href: "/casino-list/baccarat" },
  { label: "32 Cards", href: "/casino-list/32_Cards" },
  { label: "Teenpatti", href: "/casino-list/teenpatti" },
  { label: "Poker", href: "/casino-list/poker" },
  { label: "Lucky 7", href: "/casino-list/Lucky_7" },
  // { label: "Others", href: "/all-sports/other" },
  { label: "Crash", href: "/casino-list/crash" },
];

// const STORAGE_URL = getEnv("VITE_API_STORAGE");
const STORAGE_URL = import.meta.env.VITE_API_STORAGE;

// const STORAGE_URL = "https://sportexchange.online/sport/";
// const STORAGE_URL = "https://allpanelex.site/sport/";

// const STORAGE_URL = `${window.location.origin}/sport/`;

const Logo = ({ headerLogo, mobileMenuOpen, onMobileMenuToggle }) => (
  <div className="logo-header">
    <Link className="d-none d-md-block d-xl-none" to="/">
      <img
        src="/v91/static/front/img/icons/home-solid.svg"
        alt="home"
        className="home-svg me-1"
      />
    </Link>
    <button
      type="button"
      className="mobile-menu-toggle"
      aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
      aria-expanded={mobileMenuOpen}
      aria-controls="mobile-sidebar"
      onClick={onMobileMenuToggle}
    >
     <Menu size={24} color="#fff" />
    </button>
    <Link to="/">
      {headerLogo ? (
        <img
          src={`${STORAGE_URL}${headerLogo}`}
          alt="Header Logo"
          className="main-header-logo"
        />
      ) : (
        <img src="/favlogo.png" alt="AllPanelEX Logo" className="main-header-logo" />
      )}
    </Link>
  </div>
);

const GuestOptions = ({ createDemoUser, config }) => (
  <>
    {config?.show_login_page ? (
      <Link className="guest-login-button" to="/login">
        <UserRound size={16} aria-hidden="true" />
        <span>Log in</span>
      </Link>
    ) : (
      <>
        <button
          className="btn-home-login btn-demo m-0 ms-md-1"
          onClick={createDemoUser}
        >
          Demo
        </button>
        <Link className="btn-home-login m-0 ms-md-1 me-1" to="/login">
          Login
        </Link>
        {!config?.hide_register_page && (
          <Link className="btn-home-login m-0 ms-md-1" to="/register">
            Register
          </Link>
        )}
      </>
    )}
  </>
);

const CurrentDateTime = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timerId);
  }, []);

  return (
    <time className="guest-date-time" dateTime={now.toISOString()}>
      <span>{now.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })}</span>
      <span>{now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })}</span>
    </time>
  );
};

const UserOptions = ({
  showSearchInput,
  onSearchClick,
  onSignOut,
  userDetails,
  setButtonValueModalShow,
  showMarket,
  setShowMarket,
  handelRules,
  handelCloseRules,
  rules,
  showRules,
  fetchCurrentBet,
  bets,
  isMobileView,
  handelAccept,
  handelCancelRules,
  config,
}) => {
  const [selectedRules, setSelectedRules] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    setSelectedRules(rules?.[0]);
  }, [rules]);

  return (
    <>
      {userDetails && userDetails?.username && (
        <SearchBar
          className={"d-none d-xl-block"}
          showSearchInput={showSearchInput}
          onSearchClick={onSearchClick}
        />
      )}

      <div className="header-rules ms-3">
        <div
          className="cursor-pointer"
          onClick={() => {
            handelRules(true);
          }}
        >
          <b>Rules</b>
        </div>
      </div>
      {
      config?.online_deposit_withdrawal &&
        userDetails &&
        userDetails?.role === "user" &&
        userDetails?.username && (
          <div className="ms-3 d-none d-xl-flex">
            <Link to="/deposit" className="btn btn-success me-1 rounded-0">
              Deposit
            </Link>
            <Link to="/withdraw" className="btn btn-danger rounded-0">
              Withdraw
            </Link>
          </div>
        )}
      <div className="user-balance ms-1 ms-xl-3">
        <div>
          <span>Balance:</span> <b>{formatBalance(userDetails?.balance)}</b>
        </div>
        <div>
          <span>Exp:</span>{" "}
          <b
            className="cursor-pointer"
            onClick={() =>
              userDetails?.exp !== 0 &&
              userDetails?.exp < 0 &&
              fetchCurrentBet()
            }
          >
            {formatBalance(userDetails?.exp)}
          </b>
          <Dropdown className="d-xl-none">
            <Dropdown.Toggle
              id="dropdown-autoclose-true"
              className="user-name user-name-responsive dropdown-toggle"
            >
              <span>{userDetails?.username}</span>
              <i className="fas fa-chevron-down ms-1 fa-chevron-down-drop" />
            </Dropdown.Toggle>

            <Dropdown.Menu>
              {config?.online_deposit_withdrawal &&
                userDetails?.role === "user" && (
                  <>
                    <Dropdown.Item as={Link} to="/withdraw-statement">
                      Withdraw Statement
                    </Dropdown.Item>
                    <Dropdown.Item as={Link} to="/deposit-statement">
                      Deposit Statement
                    </Dropdown.Item>
                    {/* <Dropdown.Item as={Link} to="/bonus">
                      Bonus
                    </Dropdown.Item> */}
                  </>
                )}
              {/* {userDetails?.role === "user" && (
                <Dropdown.Item as={Link} to="/bonus">
                  Bonus
                </Dropdown.Item>
              )} */}
              <Dropdown.Item as={Link} to="/account-statement">
                Account Statement
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/current-bet">
                Current Bet
              </Dropdown.Item>
              {userDetails?.role === "user" && (
                <Dropdown.Item as={Link} to="/activity-log">
                  Activity Logs
                </Dropdown.Item>
              )}
              <Dropdown.Item as={Link} to="/casino-results">
                Casino Results
              </Dropdown.Item>
              {/* {userDetails?.role === "user" && (
                <Dropdown.Item as={Link} to="/live-casino-bets">
                  Live Casino Bets
                </Dropdown.Item>
              )} */}
              <Dropdown.Item onClick={() => setButtonValueModalShow(true)}>
                Set Button Values
              </Dropdown.Item>
              {userDetails?.role === "user" && (
                <>
                  <Dropdown.Item as={Link} to="/secure-auth">
                    Security Auth Verification
                  </Dropdown.Item>
                  <Dropdown.Item as={Link} to="/change-password">
                    Change Password
                  </Dropdown.Item>
                </>
              )}
              {isMobileView && (
                <Dropdown.Item onClick={handelRules}>Rules</Dropdown.Item>
              )}

              <Dropdown.Divider />
              <Dropdown.Item as="span" onClick={onSignOut}>
                SignOut
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </div>

      <Dropdown className="d-none d-xl-block">
        <Dropdown.Toggle
          id="dropdown-autoclose-true"
          className="user-name ms-3  dropdown-toggle"
        >
          {userDetails?.username} <i className="fas fa-chevron-down ms-1" />
        </Dropdown.Toggle>

        <Dropdown.Menu>
          {config?.online_deposit_withdrawal &&
            userDetails?.role === "user" && (
              <>
                <Dropdown.Item as={Link} to="/withdraw-statement">
                  Withdraw Statement
                </Dropdown.Item>
                <Dropdown.Item as={Link} to="/deposit-statement">
                  Deposit Statement
                </Dropdown.Item>
              </>
            )}
          {/* {userDetails?.role === "user" && (
            <Dropdown.Item as={Link} to="/bonus">
              Bonus
            </Dropdown.Item>
          )} */}
          <Dropdown.Item as={Link} to="/account-statement">
            Account Statement
          </Dropdown.Item>
          <Dropdown.Item as={Link} to="/current-bet">
            Current Bet
          </Dropdown.Item>
          {userDetails?.role === "user" && (
            <>
              {" "}
              <Dropdown.Item as={Link} to="/activity-log">
                Activity Logs
              </Dropdown.Item>
            </>
          )}
          <Dropdown.Item as={Link} to="/casino-results">
            Casino Results
          </Dropdown.Item>
          {/* {userDetails?.role === "user" && (
            <Dropdown.Item as={Link} to="/live-casino-bets">
              Live Casino Bets
            </Dropdown.Item>
          )} */}
          <Dropdown.Item onClick={() => setButtonValueModalShow(true)}>
            Set Button Values
          </Dropdown.Item>
          {userDetails?.role === "user" && (
            <>
              <Dropdown.Item as={Link} to="/secure-auth">
                Security Auth Verification
              </Dropdown.Item>
              <Dropdown.Item as={Link} to="/change-password">
                Change Password
              </Dropdown.Item>
            </>
          )}
          {isMobileView && (
            <Dropdown.Item onClick={handelRules}>Rules</Dropdown.Item>
          )}

          <Dropdown.Divider />
          <Dropdown.Item as="span" onClick={onSignOut}>
            SignOut
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
      <CommonModal
        show={showMarket}
        className="market-modal"
        onHide={() => setShowMarket(false)}
        title="My Market"
        size="xl"
        defaultPadding="p-2"
      >
        <CommonTable
          columns={["Event Type", "Event Name", "Match Name", "Trade"]}
          rows={bets?.map((item) => ({
            "Event Type": sport?.[item?.etid],
            "Event Name": (
              <Link
                onClick={() => {
                  setShowMarket(false);
                }}
                to={`/${item?.cType && item?.cType?.includes("cricketv")
                  ? `cricketv`
                  : item?.cType?.le
                    ? `virtual-cricket`
                    : `game-details`
                  }/${item?.etid}/${item?.gameId}`}
              >
                <span>{item?.eventName}</span>
              </Link>
            ),
            "Match Name": cleanMarketDisplay(item?.marketName),
            Trade: item?.tradeCount,
          }))}
        />
      </CommonModal>
      <CommonModal
        show={showRules}
        backdrop={userDetails?.isAcceptRules ? true : "static"}
        className="rules-modal"
        onHide={() => {
          handelCloseRules();
          setSelectedRules(null);
          if (!userDetails?.isAcceptRules) {
            handelCancelRules();
          }
        }}
        title="Rules"
        size="xl"
        defaultPadding="p-2"
      >
        <div className="rules-left-sidebar">
          <div className="nav nav-pills">
            {rules?.map((item, index) => (
              <div className="nav-item w-100" key={index}>
                <div
                  onClick={() => setSelectedRules(item)}
                  className={`nav-link rounded-0 ${selectedRules?.etname === item?.etname ? "active" : ""
                    }`}
                >
                  {item?.etname}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rules-content">
          {selectedRules?.gametypelist?.length > 0 &&
            selectedRules?.gametypelist?.map((item, index) => {
              return (
                <React.Fragment key={index}>
                  <div className="rules-content-title">{item?.gtype}</div>
                  <div className="rules-content-desc">
                    <div className="table-responsive">
                      <table className="table table-bordered p-0 m-0">
                        <tbody>
                          {item?.rulelist?.length > 0 &&
                            item?.rulelist?.map((rule, index) => {
                              return (
                                <tr key={index}>
                                  <td>
                                    <span
                                      className={
                                        rule?.rcolor === "2"
                                          ? "text-danger"
                                          : ""
                                      }
                                    >
                                      {rule?.rule}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          {!userDetails?.isAcceptRules && (
            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary w-100"
                onClick={handelCancelRules}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={isLoading}
                onClick={async () => {
                  setIsLoading(true);
                  await handelAccept();
                  setIsLoading(false);
                }}
              >
                Accept
              </button>
            </div>
          )}
        </div>
      </CommonModal>
    </>
  );
};

const Navigation = () => {
  const { sport, casino, sportsType } = useUser();
  const config = useDomainConfig();
  const showSport = sport !== false;
  const showCasino = casino !== false;

  const sType = (Array.isArray(sportsType) && sportsType.length > 0)
    ? sportsType
    : (Array.isArray(getLocalStorage()?.sports_type) && getLocalStorage().sports_type.length > 0 ? getLocalStorage().sports_type : []);

  const processedLinks = navLinks.map((link) => {
    const { label } = link;
    let isDisabled = false;
    let isHidden = false;

    if (["Cricket", "Tennis", "Football", "Table Tennis"].includes(label)) {
      if (!showSport) {
        isHidden = true;
      } else if (sType && Array.isArray(sType) && sType.length > 0) {
        const lowerSportsType = sType.map((s) => s.toLowerCase());
        const isIncluded = lowerSportsType.includes(label.toLowerCase());
        isDisabled = !isIncluded;
        isHidden = !isIncluded;
      }
    } else if (["Baccarat", "32 Cards", "Teenpatti", "Poker", "Lucky 7", "Crash"].includes(label)) {
      if (!showCasino) {
        isHidden = true;
      }
    }

    return { ...link, isDisabled, isHidden };
  }).filter((link) => !link.isHidden);

  // const isAllPanel = config?.domain === "allpanelex.site";
  // const finalLinks = [];
  // processedLinks.forEach((link) => {
  //   finalLinks.push(link);
  //   if (link.label === "Home" && isAllPanel) {
  //     finalLinks.push({ label: "Lottery", href: "#", isStatic: true });
  //   }
  // });
  const isLotteryVisible = ![
    "sportexchange.online",
    "sportsexchange9.co",
  ].includes(config?.domain);

  const finalLinks = [];

  processedLinks.forEach((link) => {
    finalLinks.push(link);

    if (link.label === "Home" && isLotteryVisible) {
      finalLinks.push({
        label: "Lottery",
        href: "#",
        isStatic: true,
      });
    }
  });
  return (
    // <div className="header-bottom d-xl-block">
    <div className="header-bottom d-none d-xl-block">
      <nav className="navbar navbar-expand">
        <ul className="navbar-nav">
          {finalLinks.map(({ label, href, isStatic, isDisabled }) => (
            <li key={label + href} className="nav-item">
              {isStatic ? (
                <span
                  className="nav-link d-flex align-items-center gap-2"
                  style={{ cursor: "default" }}
                  onClick={(e) => e.preventDefault()}
                >
                  <span>{label}</span>
                </span>
              ) : (
                <Link
                  className="nav-link d-flex align-items-center gap-2"
                  to={isDisabled ? "#" : href}
                  onClick={(e) => {
                    if (isDisabled) {
                      e.preventDefault();
                    }
                  }}
                >
                  {label === "Crash" && (
                    <img
                      src={AviatorLogo}
                      alt="Aviator"
                      className="aviator-icon"
                    />
                  )}
                  <span>{label}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

const Header = ({ mobileMenuOpen, onMobileMenuToggle, guestLanding = false }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showMarket, setShowMarket] = useState(false);
  const [bets, setBets] = useState(null);
  const [setWelcome, setShowWelcome] = useState(false);
  const [bannerData, setBannerData] = useState(null);

  const [showRules, setShowRules] = useState(false);
  const [rules, setRules] = useState(null);
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [buttonValueModalShow, setButtonValueModalShow] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const [buttonList, setButtonList] = useState(null);
  const route = useNavigate();
  const {
    user,
    logout,
    isAcceptRules,
    fetchUser,
    updateAuth,
    setIsLoading: setIsGlobalLoader,
  } = useUser();

  const config = useDomainConfig();

  // console.log("config", config)
  const fetchWelcomeBanner = async (type) => {
    try {
      const res = await getBanner(type);
      if (res?.image_path) {
        setShowWelcome(true);
      }
      setBannerData(res);
    } catch (error) {
      setBannerData(null);
    }
  };

  useEffect(() => {
    if (guestLanding) return;

    const hasSeen = localStorage.getItem("seenPopup");
    if (!user?._id) {
      fetchWelcomeBanner("welcomeBanner");
      return;
    }

    if (!hasSeen) {
      fetchWelcomeBanner("authBanner");
      localStorage.setItem("seenPopup", "true");
    }
  }, [user, guestLanding]);

  const onSignOut = () => {
    // localStorage.setItem("self-signout", "true");
    logout();
    showToast.success("Logout Successfully");
    route("/");
    // setTimeout(() => {
    //   localStorage.removeItem("self-signout");
    // }, 1000 * 60);
  };

  useEffect(() => {
    if (isAcceptRules) {
      handelRules();
    }
  }, [isAcceptRules]);

  const toggleDetails = () => setShowDetails((prev) => !prev);
  const toggleSearch = () => setShowSearchInput((prev) => !prev);

  const fetchCurrentBet = async () => {
    try {
      const response = await getAllBets({ type: "game" });
      const seen = {};

      response.forEach((bet) => {
        const mId = bet.marketId;
        if (!seen[mId]) {
          seen[mId] = { ...bet, tradeCount: 1 };
        } else {
          seen[mId].tradeCount += 1;
        }
      });

      setBets(Object.values(seen));
      if (response?.length > 0) {
        setShowMarket(true);
      }
    } catch (error) { }
  };

  const fetchButtonList = async (type = "game") => {
    try {
      const res = await getButtonList(type);
      setButtonList((pre) => ({ ...pre, [type]: res?.data }));
    } catch (error) { }
  };

  const handelRules = async (globalLoader = false) => {
    try {
      if (globalLoader) {
        setIsGlobalLoader(true);
      }
      const response = await getRulesList();
      console.log("Raw Rules API response:", response);

      const parsePlainTextRules = (text) => {
        const KNOWN_SPORTS = [
          "Football", "Horse racing", "E games", "Basketball", "MotoGP",
          "Chess", "VolleyBall", "IceHockey", "Tennis", "Badminton",
          "Cycling", "Mixed Martial Arts", "MotorBikes", "Athletics",
          "BasketBall 3x3", "sumo", "virtual sports", "handball", "cricket",
          "cricket casino", "Women's Premier League (WPL) Special 2026",
          "Ashes Special 2025-2026", "BBL SPECIAL 2025-2026",
          "Women's Big Bash League", "Indoor Cricket T10 League"
        ];

        const KNOWN_GAME_TYPES = [
          "bookmaker", "match", "fancy", "session", "special", "virtual sports",
          "test", "other event", "line market", "special events", "opening two player comparison events",
          "concussion in test", "total match- events (test)", "limited over events-test", "bowler wicket event's- test",
          "player ball event's- test", "limited over events-odi", "other event:- t20", "two boundaries bhav in single over",
          "1 Session", "2 Odi rule", "Bowler Session", "Inning Run Bhav Event", "Line Market",
          "No Boundaries Event", "Dot ball Event", "Power Surge Rule in Big Bash", "Badla Rule",
          "Man of the Match Rules", "Maximum Sixes by Team", "Maximum 6 or 10 over runs", "Batsman Match",
          "Opening Pair", "Our exchange Special", "Direction of First Boundary", "Fifty & Century by Batsman",
          "1st over Fancy", "Odd Even Fancy", "Next Man out", "Caught out", "Wkt & All out Fancy",
          "Test Match: Game Completed Fancy", "Meter Fancy", "Maximum Boundaries", "Khado:- Test",
          "Lunch Favourite", "Opening Two Player Comparison Events", "Inning Run Bhav Event"
        ];

        const lines = text.split(/\r?\n/);
        const result = [];
        let currentSport = null;
        let currentGameType = null;

        for (let line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          // Strip trailing punctuation like colons, dashes, etc. for better matching
          const cleanLine = trimmed.replace(/[:-]+$/, "").trim();
          const normalizedLine = cleanLine.toLowerCase();

          // Check if it is a sport name
          const matchedSport = KNOWN_SPORTS.find(
            (s) => s.toLowerCase() === normalizedLine
          );

          if (matchedSport) {
            currentSport = {
              etname: matchedSport,
              gametypelist: []
            };
            result.push(currentSport);
            currentGameType = null;
            continue;
          }

          // Check if it is a game type
          const matchedGameType = KNOWN_GAME_TYPES.find(
            (gt) => gt.toLowerCase().replace(/[:-]+$/, "").trim() === normalizedLine
          );

          if (matchedGameType && currentSport) {
            currentGameType = {
              gtype: cleanLine, // Keep the clean title format
              rulelist: []
            };
            currentSport.gametypelist.push(currentGameType);
            continue;
          }

          // If it's a rule
          if (currentSport) {
            if (!currentGameType) {
              currentGameType = {
                gtype: "General",
                rulelist: []
              };
              currentSport.gametypelist.push(currentGameType);
            }

            let rcolor = "1";
            if (trimmed.toLowerCase().includes("warning:") || trimmed.toLowerCase().includes("penalty")) {
              rcolor = "2";
            }

            currentGameType.rulelist.push({
              rule: trimmed,
              rcolor: rcolor
            });
          }
        }

        return [
          {
            lname: "english",
            slist: result
          }
        ];
      };

      const cleanAndParse = (data) => {
        if (typeof data === "string") {
          const cleaned = data
            .replace(/[\u0000\x00]/g, "")
            .replace(/^[\uFEFF\uFFFEÿþþÿ\s]+/, "");
          const trimmed = cleaned.trim();
          if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
            try {
              const parsed = JSON.parse(trimmed);
              return cleanAndParse(parsed);
            } catch (e) {
              // If it failed to parse as JSON, treat it as raw plain text rules
              return parsePlainTextRules(cleaned);
            }
          }
          // If it is not a JSON string, it's raw plain text rules
          return parsePlainTextRules(cleaned);
        }
        if (Array.isArray(data)) {
          return data.map(cleanAndParse);
        }
        if (data !== null && typeof data === "object") {
          const cleanedObj = {};
          for (const key in data) {
            if (Object.prototype.hasOwnProperty.call(data, key)) {
              cleanedObj[key] = cleanAndParse(data[key]);
            }
          }
          return cleanedObj;
        }
        return data;
      };

      const cleanedResponse = cleanAndParse(response);
      console.log("Cleaned and Parsed Rules response:", cleanedResponse);

      let rulesList = null;
      if (Array.isArray(cleanedResponse)) {
        rulesList = cleanedResponse;
      } else if (cleanedResponse !== null && typeof cleanedResponse === "object") {
        if (Array.isArray(cleanedResponse.data)) {
          rulesList = cleanedResponse.data;
        } else if (Array.isArray(cleanedResponse.rules)) {
          rulesList = cleanedResponse.rules;
        } else if (cleanedResponse.data !== null && typeof cleanedResponse.data === "object") {
          if (Array.isArray(cleanedResponse.data.data)) {
            rulesList = cleanedResponse.data.data;
          }
        }
      }

      const englishRules = rulesList?.find
        ? rulesList.find((item) => item?.lname?.toLowerCase() === "english")?.slist
        : null;

      console.log("Extracted English Rules slist:", englishRules);

      setRules(englishRules);
      setShowRules(true);
      setIsGlobalLoader(false);
    } catch (error) {
      console.error("Error in handelRules:", error);
      setIsGlobalLoader(false);
    }
  };

  const handelCloseRules = () => {
    setRules(null);
    setShowRules(false);
  };

  useEffect(() => {
    // Function to check screen width
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 1200);
    };

    // Initial check
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handelAccept = async () => {
    await accessRulesRequest(user?._id);
    const updateUser = { ...user, isAcceptRules: true };
    updateLocalStorage("user", updateUser);
    handelCloseRules();
  };

  const handelCancelRules = () => {
    logout();
    route("/login");
  };

  const createDemoUser = async () => {
    try {
      const res = await demoLogin();
      if (res?.user?._id) {
        const encryptToken = encryptPayload({
          accessToken: res?.accessToken,
          refreshToken: res?.refreshToken,
          user: res?.user,
          // sport: res?.sport,
          // casino: res?.casino,
          // sports_type: res?.sports_type,
        });
        localStorage.removeItem("seenPopup");
        localStorage.removeItem("self-signout");
        localStorage.setItem(LOCALSTORAGE_KEY, encryptToken);
        fetchUser();
        updateAuth(true);
        await route("/");
      }
    } catch (error) { }
  };

  const bannerImage = useMemo(() => {
    const imagePath = isMobileView
      ? (bannerData?.mobile_image_path ?? bannerData?.image_path)
      : bannerData?.image_path;

    return bannerData?.isThirdParty
      ? imagePath
      : `${STORAGE_URL}${imagePath}`;
  }, [bannerData, isMobileView]);


  // console.log("bannerData:", bannerData);
  // console.log("isMobileView:", isMobileView);
  // console.log("isThirdParty:", bannerData?.isThirdParty);
  // console.log("mobile_image_path:", bannerData?.mobile_image_path);
  // console.log("image_path:", bannerData?.image_path);
  // console.log("final bannerImage:", bannerImage);

  return (
    <section className={`header ${guestLanding ? "guest-site-header" : ""}`}>
      {guestLanding && (
        <div className="guest-announcement">
          <Megaphone size={17} aria-hidden="true" />
          {config?.user_announcement && (
            <div className="guest-announcement-viewport" aria-label="Site announcement">
              <div className="guest-announcement-track">
                <span>{config.user_announcement}</span>
              </div>
            </div>
          )}
          <CurrentDateTime />
        </div>
      )}
      <div className="header-top position-relative">
        <Logo
          headerLogo={config?.logo}
          mobileMenuOpen={mobileMenuOpen}
          onMobileMenuToggle={onMobileMenuToggle}
        />
        <div className="user-details">
          {user && user?.username ? (
            <UserOptions
              userDetails={user}
              showSearchInput={showSearchInput}
              showMarket={showMarket}
              setShowMarket={setShowMarket}
              fetchCurrentBet={fetchCurrentBet}
              bets={bets}
              onSearchClick={toggleSearch}
              onSignOut={onSignOut}
              showRules={showRules}
              handelRules={handelRules}
              handelCloseRules={handelCloseRules}
              rules={rules}
              isMobileView={isMobileView}
              handelAccept={handelAccept}
              config={config}
              handelCancelRules={handelCancelRules}
              setButtonValueModalShow={async () => {
                if (!buttonList?.game?.length > 0) {
                  await fetchButtonList("game");
                }
                if (!buttonList?.casino?.length > 0) {
                  await fetchButtonList("casino");
                }
                setButtonValueModalShow(true);
              }}
            />
          ) : (
            <GuestOptions createDemoUser={createDemoUser} config={config} />
          )}
        </div>
        <div className="d-flex news p-0 align-items-center m-0 mt-xl-0">
          {user && user?.username && (
            <SearchBar
              className={"d-xl-none"}
              showSearchInput={showSearchInput}
              onSearchClick={toggleSearch}
            />
          )}

          {!guestLanding && config?.user_announcement && (
            <marquee scrollamount="3" style={{ padding: "4px" }}>
              {config?.user_announcement}
              {/* Win Big Instantly with Scratch Lottery! */}
            </marquee>
          )}

          {config?.online_deposit_withdrawal &&
            user &&
            user?.role === "user" &&
            user?.username && (
              <div className="depowith ms-auto">
                <div className="d-xl-none d-flex align-items-center justify-content-center ms-1">
                  <Link
                    to="/deposit"
                    className="btn btn-success me-1"
                    style={{ fontStyle: "normal" }}
                  >
                    Deposit
                  </Link>
                  <Link
                    to="/withdraw"
                    className="btn btn-danger"
                    style={{ fontStyle: "normal" }}
                  >
                    Withdraw
                  </Link>
                </div>
              </div>
            )}
        </div>
      </div>

      <Navigation />
      <CommonModal
        show={buttonValueModalShow}
        onHide={() => setButtonValueModalShow(false)}
        title="Set Button Value"
        size="md"
      >
        <PriceTabs
          buttonList={buttonList}
          fetchButtonList={fetchButtonList}
          onClose={() => setButtonValueModalShow(false)}
        />
      </CommonModal>
      <CommonModal
        show={setWelcome}
        showHeader={false}
        className="welcome-modal"
        onHide={() => {
          setBannerData(null);
          setShowWelcome(false);
        }}
        size="lg"
        defaultPadding="p-0"
      >
        <div className="modal-header">
          {bannerData?.message?.length > 0 && (
            <div className="modal-title">
              {bannerData?.message}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setBannerData(null);
              setShowWelcome(false);
            }}
            className="btn-close"
            aria-label="Close"
          ></button>
        </div>

        <img
          src={bannerImage}
          className="img-fluid welcome-banner-img"
          alt="welcome-img"
        />

      </CommonModal>
    </section>
  );
};

export default Header;
