"use client";
import React, { useState } from "react";
import "./Sidebar.css"; // Optional: customize styles
import { Link, useLocation } from "react-router-dom";
import { useUser } from "@/Context/UserProvider";
import { getLocalStorage } from "@/libs/utils";
import { useDomainConfig } from "@/Context/DomainProvider";

// Recursive AccordionItem component
const AccordionItem = ({ item, level = 0 }) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => {
    if (item.isDisabled) return;
    setIsOpen(!isOpen);
  };

  return (
    <div className={`accordion-section level-${level}`}>
      <div className="accordion-header" onClick={toggle}>
        {item.children?.length > 0 && (
          <span>
            {isOpen ? (
              <i className="far fa-minus-square me-1" />
            ) : (
              <i className="far fa-plus-square me-1" />
            )}
          </span>
        )}
        {item.children?.length > 0 ? (
          <div>{item?.name}</div>
        ) : (
          <Link
            to={item.isDisabled ? "#" : `/${item?.iscc === 0
              ? `game-details`
              : item?.iscc === 1
                ? `cricketv`
                : `virtual-cricket`
              }/${item?.etid}/${item?.gmid}`}
            onClick={(e) => {
              if (item.isDisabled) {
                e.preventDefault();
              }
            }}
          >
            <div>{item?.name}</div>
          </Link>
        )}
      </div>
      {isOpen && item?.children?.length > 0 && (
        <div className="accordion-body">
          {item?.children.map((child, index) =>
            typeof child === "string" ? (
              <div className="accordion-item" key={index}>
                {child}
              </div>
            ) : (
              <AccordionItem key={index} item={{ ...child, isDisabled: item.isDisabled }} level={level + 1} />
            )
          )}
        </div>
      )}
    </div>
  );
};

const getNodeLabel = (item) => String(item?.name ?? item?.ename ?? "");

const collectMatchingLeaves = (item, search, parentMatches = false) => {
  const matches = parentMatches || getNodeLabel(item).toLowerCase().includes(search);
  const children = Array.isArray(item?.children)
    ? item.children.filter((child) => child && typeof child === "object")
    : [];

  if (children.length === 0) return matches ? [item] : [];
  return children.flatMap((child) => collectMatchingLeaves(child, search, matches));
};

const getSearchResults = (treeList, search) => {
  if (!search) return [];

  return (treeList || [])
    .map((sport) => ({
      sport,
      events: collectMatchingLeaves(sport, search),
    }))
    .filter((group) => group.events.length > 0);
};

const getEventPath = (item) => `/${item?.iscc === 0
  ? "game-details"
  : item?.iscc === 1
    ? "cricketv"
    : "virtual-cricket"
}/${item?.etid}/${item?.gmid}`;

const SportsAccordion = ({ treeList, allList, searchTerm = "" }) => {
  const location = useLocation();
  const { sport, casino, sportsType, interCasino, user } = useUser();
  const domainConfig = useDomainConfig();
  const showSport = sport !== false;
  const localCasino = getLocalStorage()?.casino;
  const showCasino =
    casino !== false &&
    casino !== "false" &&
    casino !== 0 &&
    user?.casino !== false &&
    user?.casino !== "false" &&
    user?.casino !== 0 &&
    (localCasino === undefined ||
      (localCasino !== false && localCasino !== "false" && localCasino !== 0));
  const isInterCasinoActive =
    interCasino !== false &&
    interCasino !== "false" &&
    interCasino !== 0 &&
    user?.interCasino !== false &&
    user?.interCasino !== "false" &&
    user?.interCasino !== 0;

  const currentDomain = domainConfig?.domain || (window.location.hostname === "localhost" ? "allpanelex.site" : window.location.hostname);
  const isOthersVisible = ![
    "sportexchange.online",
    "sportsexchange9.co",
  ].includes(currentDomain);
  const search = searchTerm.trim().toLowerCase();

  const [openSections, setOpenSections] = useState({
    "All Sports": true,
    "Racing Sports": true,
    Others: true,
  });

  const toggleSection = (section) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const racingSports = ["Horse Racing", "Greyhound Racing"];

  const sType = (Array.isArray(sportsType) && sportsType.length > 0)
    ? sportsType
    : (Array.isArray(getLocalStorage()?.sports_type) && getLocalStorage().sports_type.length > 0 ? getLocalStorage().sports_type : []);
  const lowerSportsType = Array.isArray(sType) && sType.length > 0 ? sType.map((s) => s.toLowerCase()) : null;

  const finalRacingSports = racingSports
    .filter((sport) => {
      if (lowerSportsType && lowerSportsType.length > 0) {
        return lowerSportsType.includes(sport.toLowerCase());
      }
      return true;
    })
    .map((sport) => ({ name: sport, isDisabled: false }));

  const finalTreeList = (treeList || [])
    .filter((sport) => {
      const name = sport?.name || sport?.ename;
      if (lowerSportsType && lowerSportsType.length > 0 && name) {
        return lowerSportsType.includes(name.toLowerCase());
      }
      return true;
    })
    .map((sport) => ({ ...sport, isDisabled: false }));
  const searchResults = getSearchResults(finalTreeList, search);
  const staticMenuItems = [
    ...(showCasino ? ["Our Casino"] : []),
    "Our Premium Casino",
    "Our Virtual",
    "Live Casino",
    "Slot Game",
    "Fantasy Game",
  ];
  const filteredAllList = allList || [];

  if (!showSport) return null;

  return (
    <div className="sidebar-wrapper">
      {search && (
        <div className="sidebar-search-results" role="region" aria-label="Search results">
          {searchResults.length > 0 ? (
            searchResults.map(({ sport, events }, groupIndex) => (
              <div className="sidebar-search-group" key={sport?.oid ?? groupIndex}>
                <div className="sidebar-search-group-title">
                  {getNodeLabel(sport)}
                </div>
                {events.map((event, eventIndex) => (
                  <Link
                    className="sidebar-search-event"
                    to={getEventPath(event)}
                    key={event?.gmid ?? eventIndex}
                  >
                    <span className="sidebar-search-event-name">
                      {getNodeLabel(event)}
                    </span>
                    {event?.stime && (
                      <span className="sidebar-search-event-time">{event.stime}</span>
                    )}
                  </Link>
                ))}
              </div>
            ))
          ) : (
            <div className="sidebar-search-empty">No matching events</div>
          )}
        </div>
      )}
      {showSport && finalRacingSports.length > 0 && (
        <div className="main-section">
          <div
            className="main-header"
            onClick={() => toggleSection("Racing Sports")}
          >
            Racing Sports{" "}
            <span>
              {openSections["Racing Sports"] ? (
                <i className="fas fa-chevron-up" style={{ fontSize: "13px" }} />
              ) : (
                <i className="fas fa-chevron-down" style={{ fontSize: "13px" }} />
              )}
            </span>
          </div>
          {openSections["Racing Sports"] && (
            <div className="main-body">
              {finalRacingSports.map((sportItem, index) => (
                <div
                  className="accordion-item accordion-item-normal"
                  key={index}
                >
                  {sportItem.name}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {/* {showCasino && isInterCasinoActive && (isOthersVisible || allList?.length > 0) && ( */}

      {((isOthersVisible && staticMenuItems.length > 0) || filteredAllList.length > 0) && (
        <div className="main-section">
          <div className="main-header" onClick={() => toggleSection("Others")}>
            Others{" "}
            <span>
              {openSections["Others"] ? (
                <i className="fas fa-chevron-up" style={{ fontSize: "13px" }} />
              ) : (
                <i
                  className="fas fa-chevron-down"
                  style={{ fontSize: "13px" }}
                />
              )}
            </span>
          </div>
          {openSections["Others"] && (
            <div className="main-body">
              {isOthersVisible && (
                <>
                  {staticMenuItems.map((val, index) => {
                    let to = null;
                    let isActive = false;

                    if (val === "Our Casino") {
                      to = "/casino-list/LC/4";
                      isActive =
                        location.pathname === "/casino-list/LC/4" ||
                        location.pathname.startsWith("/casino-list/LC/4/");
                    }
                    //  else if (val === "Our VIP Casino") {
                    //   to = "/casino-list/LC/45";
                    //   isActive = location.pathname.startsWith("/casino-list/LC/45");
                    // }
                    else if (val === "Our Premium Casino") {
                      to = "/casino-list/LC/52";
                      isActive = location.pathname.startsWith("/casino-list/LC/52");
                    } else if (val === "Our Virtual") {
                      to = "/casino-list/LC/19";
                      isActive = location.pathname.startsWith("/casino-list/LC/19");
                    } else if (val === "Slot Game") {
                      to = "/slot-list";
                      isActive = location.pathname.startsWith("/slot-list");
                    } else if (val === "Live Casino") {
                      to = "/live-casino-list/CS/24";
                      isActive =
                        location.pathname === "/live-casino-list" ||
                        location.pathname.startsWith("/live-casino-list") ||
                        location.pathname.startsWith("/live-casino");
                    } else if (val === "Fantasy Game") {
                      to = "/fantasy-list";
                      isActive =
                        location.pathname === "/fantasy-list" ||
                        location.pathname.startsWith("/fantasy-list") ||
                        location.pathname.startsWith("/fantasy-games");
                    }

                    const itemClass = `accordion-item accordion-item-normal ${isActive ? "active selected" : ""
                      } ${!isActive && ["Our Casino", "Our VIP Casino"].includes(val)
                        ? "sidebar-blink-item"
                        : ""
                      }`;

                    if (to) {
                      return (
                        <Link
                          to={to}
                          key={`static-${index}`}
                          style={{ textDecoration: "none", color: "inherit" }}
                        >
                          <div className={itemClass}>{val}</div>
                        </Link>
                      );
                    }

                    return (
                      <div className={itemClass} key={`static-${index}`}>
                        {val}
                      </div>
                    );
                  })}
                  {/* <Link to="/casino-list/crash" style={{ textDecoration: "none", color: "inherit" }}>
                    <div
                      className={`accordion-item accordion-item-normal ${location.pathname.startsWith("/casino-list/crash")
                          ? "active selected"
                          : ""
                        }`}
                    >
                      Crash
                    </div>
                  </Link> */}
                </>
              )}
              {filteredAllList.map((item, index) => (
                  <Link to={`/casino-list/LC/${item?.ctype}`} key={index}>
                    <div className="accordion-item accordion-item-normal">
                      {item?.cname}
                    </div>
                  </Link>
                ))}
            </div>
          )}
        </div>
      )}

      {showSport && finalTreeList.length > 0 && (
        <div className="main-section">
          <div
            className="main-header"
            onClick={() => toggleSection("All Sports")}
          >
            All Sports{" "}
            <span>
              {openSections["All Sports"] ? (
                <i className="fas fa-chevron-up" style={{ fontSize: "13px" }} />
              ) : (
                <i className="fas fa-chevron-down" style={{ fontSize: "13px" }} />
              )}
            </span>
          </div>
          {openSections["All Sports"] && (
            <div className="main-body">
              {finalTreeList.map((sport, index) => (
                <AccordionItem key={index} item={sport} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SportsAccordion;
