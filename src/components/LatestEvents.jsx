import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./LatestEvents.css";
import { getLatestEventList } from "@/services/layout";
import { MdOutlineSportsCricket } from "react-icons/md";
import { IoMdFootball } from "react-icons/io";
import AviatorLogo from "../assets/aviator.svg";
import { useUser } from "@/Context/UserProvider";
import { getLocalStorage } from "@/libs/utils";

const eventIconMap = {
  1: IoMdFootball,
  4: MdOutlineSportsCricket,
};

const sportIdToNameMap = {
  1: "Football",
  2: "Tennis",
  4: "Cricket",
  8: "Table Tennis",
  10: "Horse Racing",
  65: "Greyhound Racing",
};

// const LatestEventItem = ({ text, icon: Icon, href }) => (
//   <div className="latest-event-item">
//     <Link className="blink_me" to={href}>
//       {Icon && <Icon className="me-1" size={18} />}
//       <span>{text}</span>
//     </Link>
//   </div>
// );
const LatestEventItem = ({ text, icon, href, state, isDisabled }) => (
  <div className="latest-event-item">
    <Link 
      className="blink_me" 
      to={isDisabled ? "#" : href} 
      state={state}
      onClick={(e) => {
        if (isDisabled) {
          e.preventDefault();
        }
      }}
    >
      <i className={`d-icon me-1 icon-${icon}`} />
      <span>{text}</span>
    </Link>
  </div>
);

export const MenuTabs = () => {
  const { casino } = useUser();
  const location = useLocation();
  const showCasino = casino !== false;
  const pathname = location?.pathname || "";

  const isCrashActive = pathname.startsWith("/casino-list/crash");
  const isSlotsActive = pathname.startsWith("/slot-list");
  const isFantasyActive =
    pathname.startsWith("/fantasy-list") ||
    pathname.startsWith("/fantasy-games");
  const isOurCasinoActive =
    pathname.startsWith("/casino-list/LC") ||
    pathname === "/casino-list" ||
    (pathname.startsWith("/casino-list") && !isCrashActive);
  const isLiveCasinoActive =
    pathname.startsWith("/live-casino-list") ||
    pathname.startsWith("/live-casino");
  const isCasinoActive =
    (pathname.startsWith("/casino-list") && !isCrashActive) ||
    pathname.startsWith("/live-casino-list") ||
    pathname.startsWith("/casino");
  const isSportsActive =
    !isCrashActive &&
    !isSlotsActive &&
    !isFantasyActive &&
    !isCasinoActive &&
    (pathname === "/" || pathname.startsWith("/all-sports"));

  return (
    <ul className="nav nav-tabs d-xl-none menu-tabs menu-tabs-casino">
      {showCasino && (
        <li className="nav-item">
          <Link
            to="/casino-list/crash"
            className={`nav-link p-0 d-flex align-items-center gap-2 ${
              isCrashActive ? "active" : ""
            }`}
            aria-current={isCrashActive ? "page" : undefined}
          >
            <img
              src={AviatorLogo}
              alt="Aviator"
              className="aviator-icon"
            // width={20}
            // height={20}
            />
            <span>Crash</span>
          </Link>
        </li>
      )}
       <li className="nav-item">
        <Link
          // to="/"
          className={`nav-link p-0 ${isSportsActive ? "active" : ""}`}
          aria-current={isSportsActive ? "page" : undefined}
        >
          Lottery
        </Link>
      </li>
      <li className="nav-item">
        <Link
          to="/"
          className={`nav-link p-0 ${isSportsActive ? "active" : ""}`}
          aria-current={isSportsActive ? "page" : undefined}
        >
          Sports
        </Link>
      </li>
      {showCasino && (
        <>
          <li className="nav-item">
            <Link
              to="/casino-list/LC/4"
              className={`nav-link p-0 multiline-casino-link ${isOurCasinoActive ? "active" : ""}`}
              style={{ flexDirection: "column", lineHeight: "1.1", textAlign: "center" }}
            >
              <span>Our</span>
              <span>Casino</span>
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/live-casino-list/CS/24"
              className={`nav-link p-0 multiline-casino-link ${isLiveCasinoActive ? "active" : ""}`}
              style={{ flexDirection: "column", lineHeight: "1.1", textAlign: "center" }}
            >
              <span>Live</span>
              <span>Casino</span>
            </Link>
          </li>
          {/* <li className="nav-item">
            <Link to="/" className="nav-link p-0">
              Live Casino
            </Link>
          </li> */}
          <li className="nav-item">
            <Link
              to="/slot-list"
              className={`nav-link p-0 ${isSlotsActive ? "active" : ""}`}
              aria-current={isSlotsActive ? "page" : undefined}
            >
              Slots
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/fantasy-list"
              className={`nav-link p-0 ${isFantasyActive ? "active" : ""}`}
              aria-current={isFantasyActive ? "page" : undefined}
            >
              Fantasy
            </Link>
          </li>
        </>
      )}
    </ul>
  );
};
const LatestEvents = () => {
  const { sport, sportsType } = useUser();
  const showSport = sport !== false;
  const [eventList, setEventList] = useState([]);

  console.log("eventList", eventList)
  const fetchLatestEvents = async () => {
    try {
      const response = await getLatestEventList();

      const updatedEvents = response?.map((item) => ({
        ...item,
        gameIcon: eventIconMap[item.etid],
      }));

      setEventList(updatedEvents);
    } catch (error) {
      console.error("Failed to fetch latest events:", error);
    }
  };

  useEffect(() => {
    fetchLatestEvents();
  }, []);

  if (!showSport) return null;

  const sType = (Array.isArray(sportsType) && sportsType.length > 0)
    ? sportsType
    : (Array.isArray(getLocalStorage()?.sports_type) && getLocalStorage().sports_type.length > 0 ? getLocalStorage().sports_type : []);
  const lowerSportsType = sType.map((s) => s.toLowerCase());

  return (
    <>
      <div className="latest-event">
        {eventList?.length > 0 &&
          eventList
            .filter((event) => {
              const sportName = sportIdToNameMap[event?.sportId] || "";
              if (sType && Array.isArray(sType) && sType.length > 0 && sportName) {
                return lowerSportsType.includes(sportName.toLowerCase());
              }
              return true;
            })
            .map((event, index) => (
              <LatestEventItem
                key={index}
                text={event?.name}
                href={`/game-details/${event?.sportId}/${event?.id}`}
                state={{ tv: event?.tv }}
                icon={event?.sportId}
                isDisabled={false}
              />
            ))}
      </div>
      <MenuTabs />
    </>
  );
};

export default LatestEvents;
