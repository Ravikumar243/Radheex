import React, { useEffect, useMemo, useState } from "react";
import "./SportsTabs.css";
import Tabs from "./Tabs";
import { Link } from "react-router-dom";
import GameIcon from "./GameIcon";
import OddEvenBlock from "./OddEvenBlock";
import CasinoListItem from "./CasinoListItem";
import {
  getActiveGames,
  getAllMatch,
  getCasinoDataList,
  // getFeaturedGames,
  // getSoftapiBrands,
  getSoftapiGames,
  getSoftapiGamesUrl,
} from "@/services/dashboard";
import { getTabList } from "@/services/layout";
import { showToast } from "@/libs/toast-utilis";
import BetTable from "./BetTable";
import moment from "moment";
import { useUser } from "@/Context/UserProvider";
import { getLocalStorage } from "@/libs/utils";
import { useDomainConfig } from "@/Context/DomainProvider";
const STORAGE_URL = import.meta.env.VITE_API_STORAGE;
// const STORAGE_URL = "https://sportexchange.online/sport/";
// const STORAGE_URL = "https://allpanelex.site/sport/";

// const STORAGE_URL = `${window.location.origin}/sport/`;

const reorderCasinoData = (data) => {
  if (!Array.isArray(data)) return data;

  const goal2Index = data.findIndex(item =>
    item?.gmid === "goal2" ||
    item?.gname?.toLowerCase().replace(/\s+/g, "").includes("goal2") ||
    item?.gname?.toLowerCase().replace(/\s+/g, "").includes("goal 2")
  );

  // ------------1oct---------------
  // const worliIndex = data.findIndex(item =>
  //     item?.gmid === "worli3" ||
  //     item?.gname?.toLowerCase().includes("matka")
  //   );
  const newData = [...data];
  let goal2Item;

  if (goal2Index !== -1) {
    [goal2Item] = newData.splice(goal2Index, 1);
  } else {
    goal2Item = {
      gname: "GOAL 2",
      gmid: "goal2",
      imgpath: "goal2.jpg"
    };
  }
  newData.unshift(goal2Item);
  //  -------------1oct--------- 
  // const newWorliIndex = newData.findIndex(item =>
  //   item?.gmid === "worli3" ||
  //   item?.gname?.toLowerCase().includes("matka")
  // );

  // if (newWorliIndex !== -1) {
  //   newData.splice(newWorliIndex, 0, goal2Item);
  // } else {
  //   newData.unshift(goal2Item);
  // }

  return newData;
};

const SportsTabs = ({ id }) => {
  const { user, sport, casino, sportsType } = useUser();
  console.log('user?.isMatchLock', user?.isMatchLock)

  const domainConfig = useDomainConfig();
  const showSport = sport !== false;
  const showCasino = casino !== false;
  const initialEId = useMemo(() => {
    if (id) return id;
    const auth = getLocalStorage();
    const sType = (Array.isArray(sportsType) && sportsType.length > 0)
      ? sportsType
      : (Array.isArray(auth?.sports_type) && auth.sports_type.length > 0 ? auth.sports_type : []);
    if (sType && Array.isArray(sType) && sType.length > 0) {
      const lowerSportsType = sType.map((s) => s.toLowerCase());
      const nameToEid = {
        cricket: 4,
        football: 1,
        tennis: 2,
        "table tennis": 8,
        "horse racing": 10,
        "greyhound racing": 65,
      };

      const sportOrder = [
        "cricket",
        "football",
        "tennis",
        "table tennis",
        "horse racing",
        "greyhound racing"
      ];
      for (const orderSport of sportOrder) {
        if (lowerSportsType.includes(orderSport)) {
          return nameToEid[orderSport];
        }
      }
      for (const s of lowerSportsType) {
        if (nameToEid[s] !== undefined) {
          return nameToEid[s];
        }
      }
    }
    return 4;
  }, [id, sportsType]);

  const initialActiveTab = useMemo(() => {
    const auth = getLocalStorage();
    const sType = (Array.isArray(sportsType) && sportsType.length > 0)
      ? sportsType
      : (Array.isArray(auth?.sports_type) && auth.sports_type.length > 0 ? auth.sports_type : []);
    if (sType && Array.isArray(sType) && sType.length > 0) {
      const lowerSportsType = sType.map((s) => s.toLowerCase());
      const sportOrder = [
        "Cricket",
        "Football",
        "Tennis",
        "Table Tennis",
        "Horse Racing",
        "Greyhound Racing"
      ];
      for (const orderSport of sportOrder) {
        if (lowerSportsType.includes(orderSport.toLowerCase())) {
          return orderSport;
        }
      }
      return sType[0];
    }
    return "Cricket";
  }, [sportsType]);

  const [activeTab, setActiveTab] = useState(initialActiveTab);
  const [rawTabData, setRawTabData] = useState(null);
  const [activeGame, setActiveGame] = useState([]);
  const [casinoData, setCasinoData] = useState(() => {
    try {
      const cached = localStorage.getItem("home_casino_data");
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [selectedEId, setSelectedEId] = useState(initialEId);
  const [loading, setLoading] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState(null);
  const [brandsList, setBrandsList] = useState([]);
  const [brandGames, setBrandGames] = useState([]);
  const [featuredGames, setFeaturedGames] = useState([])
  const [selectedCountry, setSelectedCountry] = useState("");

  const currentDomain = domainConfig?.domain || (window.location.hostname === "localhost" ? "sportexchange.online" : window.location.hostname);
  const isAllPanelEx = currentDomain === "allpanelex.site";

  const tabList = useMemo(() => {
    if (!rawTabData) return null;
    const auth = getLocalStorage();
    const sType = (Array.isArray(sportsType) && sportsType.length > 0)
      ? sportsType
      : (Array.isArray(auth?.sports_type) && auth.sports_type.length > 0 ? auth.sports_type : []);
    const lowerSportsType = Array.isArray(sType) && sType.length > 0 ? sType.map((s) => s.toLowerCase()) : null;

    if (isAllPanelEx) {
      const sportOrder = [
        "Cricket",
        "Football",
        "Tennis",
        "Table Tennis",
        "Horse Racing",
        "Greyhound Racing",
        "Basketball",
        "Esoccer",
        "Wrestling",
        "Volleyball",
        "Badminton",
        "Snooker",
        "Darts",
        "Boxing",
        "Mixed Martial Arts",
        "American Football",
        "E Games",
        "Ice Hockey",
        "Futsal",
        "Motor Sports",
        "Politics",
        "Kabaddi"
      ];

      let processedTabs = rawTabData || [];
      if (lowerSportsType && lowerSportsType.length > 0) {
        processedTabs = processedTabs.filter((item) =>
          lowerSportsType.includes(item.ename.toLowerCase())
        );
      }

      const sortedTabs = Array.isArray(processedTabs)
        ? [...processedTabs].sort((a, b) => {
          const indexA = sportOrder.indexOf(a.ename);
          const indexB = sportOrder.indexOf(b.ename);
          if (indexA !== -1 && indexB !== -1) {
            return indexA - indexB;
          }
          if (indexA !== -1) return -1;
          if (indexB !== -1) return 1;
          return 0;
        })
        : processedTabs;

      return sortedTabs;
    } else {
      const allowedTabs = [
        "Cricket",
        "Football",
        "Tennis",
        "Table Tennis",
        "Horse Racing",
        "Greyhound Racing",
        "Politics",
        "Basketball"
      ];

      let filteredTabs = (rawTabData || []).filter((item) =>
        allowedTabs.includes(item.ename)
      );
      if (lowerSportsType && lowerSportsType.length > 0) {
        filteredTabs = filteredTabs.filter((item) =>
          lowerSportsType.includes(item.ename.toLowerCase())
        );
      }

      filteredTabs = filteredTabs.sort((a, b) => {
        if (a.ename === "Cricket") return -1;
        if (b.ename === "Cricket") return 1;
        return 0;
      });

      return filteredTabs;
    }
  }, [rawTabData, sportsType, isAllPanelEx]);

  useEffect(() => {
    let isMounted = true;
    const fetchTabs = async () => {
      try {
        const res = await getTabList();
        if (isMounted && res) {
          setRawTabData(res);
        }
      } catch (err) {
        console.error("Error fetching tab list:", err);
      }
    };
    fetchTabs();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (tabList && tabList.length > 0) {
      const currentTabObject = tabList.find((t) => t.ename === activeTab);
      if (!currentTabObject || currentTabObject.isDisabled) {
        const firstActiveTabItem = tabList.find((tab) => !tab.isDisabled) || tabList[0];
        const firstActiveTab = firstActiveTabItem?.ename || "Cricket";
        const firstActiveTabEid = firstActiveTabItem?.eid || 4;
        setActiveTab(firstActiveTab);
        if (!id) {
          setSelectedEId(firstActiveTabEid);
        }
      }
    }
  }, [tabList, activeTab, id]);

  useEffect(() => {
    if (!id) {
      setActiveTab(initialActiveTab);
      setSelectedEId(initialEId);
    }
  }, [initialActiveTab, initialEId, id]);

  useEffect(() => {
    const isRacing = Number(selectedEId) === 10 || Number(selectedEId) === 65;
    if (isRacing && activeGame?.length > 0) {
      if (!selectedCountry || !activeGame.some((c) => c.cname === selectedCountry)) {
        setSelectedCountry(activeGame[0].cname);
      }
    }
  }, [activeGame, selectedEId, selectedCountry]);

  const fetchTableList = async (etid = 4, showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      const auth = getLocalStorage();
      const user = auth?.user;
      const payload = {
        etid: etid,
        type: "all",
      };
      if (user?.parent) {
        payload.parent = user.parent;
      }
      const data = await getActiveGames(payload);
      if (Number(etid) === 10 || Number(etid) === 65) {
        setActiveGame(data?.t1 || []);
      } else {
        const record =
          data &&
          Object.values(data)
            ?.flat()
            .sort((a, b) => {
              if (a.iplay && !b.iplay) return -1;
              if (!a.iplay && b.iplay) return 1;

              return new Date(a.stime) - new Date(b.stime);
            });
        setActiveGame(record);
      }


      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Error fetching table data:", error);
    }
  };

  console.log(activeGame, 'activee')

  const fetchCasinoData = async () => {
    try {
      if (!id && id !== "other") {
        const data = getLocalStorage();
        const user = data?.user;

        const param = {
          gmid: 35,
          ismob: 1,
        };

        if (user?.parent) {
          param.parent = user.parent;
        }

        const promises = [];
        let tabPromiseIdx = -1;
        let casinoPromiseIdx = -1;

        if (!rawTabData) {
          promises.push(getTabList());
          tabPromiseIdx = promises.length - 1;
        }

        promises.push(getCasinoDataList(param));
        casinoPromiseIdx = promises.length - 1;

        const results = await Promise.all(promises);

        if (tabPromiseIdx !== -1) {
          const getTabData = results[tabPromiseIdx];
          if (getTabData) {
            setRawTabData(getTabData);
          }
        }

        if (casinoPromiseIdx !== -1) {
          const casino = results[casinoPromiseIdx];
          let t1Data = casino?.t1 || [];
          console.log('t1Data', t1Data)
          // Bifurcate: Filter out VIP (45), Premium (52), and Virtual (19) games from Home page Our Casino
          t1Data = t1Data.filter((game) => {
            const cid = Number(game?.cid);
            if (cid === 45 || cid === 52 || cid === 19) return false;
            const gmid = String(game?.gmid || "").toLowerCase();
            const img = String(game?.imgpath || "").toLowerCase();
            const name = String(game?.gname || "").toLowerCase();
            if (img.startsWith("v") || gmid.startsWith("v") || name.includes("virtual") || name.includes("rng")) return false;
            const PREMIUM_GAME_IDS = ["pteen", "pteen20", "pbaccarat", "pdt20", "pdt6", "pcard32", "plucky7"];
            if (PREMIUM_GAME_IDS.includes(gmid) || name.includes("premium")) return false;
            // if (gmid === "teen20v1" || img === "teen20v1.jpg" || name.includes("vip")) return false;
            return true;
          });
          // ----------1oct----------------
          //   if (isAllPanelEx) {
          //   t1Data = reorderCasinoData(t1Data);
          // }
          t1Data = reorderCasinoData(t1Data);
          setCasinoData(t1Data);
          try {
            localStorage.setItem("home_casino_data", JSON.stringify(t1Data));
          } catch (e) {
            console.error("Error caching casino data:", e);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching casino data:", error);
    }
  };

  // useEffect(() => {
  //   if (id && id !== "other") {
  //     fetchTableList(id, true);
  //   }
  // }, [id]);

  useEffect(() => {
    if (!selectedEId || selectedEId === "other") return;

    let isMounted = true;
    let timeout;

    const fetchLoop = async (showLoading) => {
      await fetchTableList(selectedEId, showLoading);
      if (isMounted) {
        timeout = setTimeout(() => {
          fetchLoop(false);
        }, 5000);
      }
    };

    fetchLoop(true);

    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [selectedEId]);

  useEffect(() => {
    let isMounted = true;
    let timeout;

    const runFetch = async () => {
      if (id !== "other") {
        await fetchCasinoData();
      }
      if (isMounted) {
        timeout = setTimeout(runFetch, 30000);
      }
    };

    runFetch();

    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, [id]);

  // useEffect(() => {
  //   if (id === "other") {
  //     const fetchBrands = async () => {
  //       try {
  //         setLoading(true);
  //         const res = await getSoftapiBrands();
  //         const brands = res?.data || [];
  //         const mapped = brands.map((b) => ({
  //           ename: b.brandTitle,
  //           eid: b._id,
  //           tab: true,
  //         }));
  //         setBrandsList(mapped);
  //         if (mapped.length > 0) {
  //           setActiveTab(mapped[0].ename);
  //           setSelectedBrandId(mapped[0].eid);
  //         } else {
  //           setLoading(false);
  //         }
  //       } catch (error) {
  //         setLoading(false);
  //         console.error("Error fetching brands:", error);
  //       }
  //     };
  //     fetchBrands();
  //   }
  // }, [id]);



  // Fetch games when selectedBrandId changes
  useEffect(() => {
    if ((id === "other") && selectedBrandId) {
      const fetchGames = async () => {
        try {
          setLoading(true);
          const res = await getSoftapiGames(selectedBrandId);
          setBrandGames(res?.data?.games || []);
          setLoading(false);
        } catch (error) {
          setLoading(false);
          console.error("Error fetching brand games:", error);
        }
      };
      fetchGames();
    }
  }, [id, selectedBrandId]);

  const handleTabChange = (label, index, etid) => {
    setActiveTab(label);

    if (id === "other") {
      setSelectedBrandId(etid);
    } else {
      setSelectedEId((prev) => (prev === etid ? prev : etid));
    }
  };

  useEffect(() => {
    if (id && id !== "other") {
      setSelectedEId(id);
    }
  }, [id]);

  const columns = ["Game", "1", "X", "2"];
  const rows = useMemo(() => {
    if (Number(selectedEId) === 10 || Number(selectedEId) === 65) return [];
    const rawMatchLock = user?.isMatchLock ?? user?.isMatchlock;
    const isMatchLockActive = rawMatchLock !== false && rawMatchLock !== 0 && rawMatchLock !== "false";

    const staticGame = {
      Game: (
        <div className="d-flex justify-content-space-between w-100">
          <Link to="/casino/superover2" className="w-100 table-text-details">
            {/* Ball by Ball */}
            Super Over2
          </Link>
          <GameIcon active={true} tv={true} f={true} />
        </div>
      ),
      1: <OddEvenBlock oddValue="-" evenValue="-" lock={isMatchLockActive ? true : false} />,
      X: <OddEvenBlock oddValue="-" evenValue="-" lock={false} />,
      2: <OddEvenBlock oddValue="-" evenValue="-" lock={isMatchLockActive ? true : false} />,
    };

    const staticFootballGame = {
      Game: (
        <div className="d-flex justify-content-space-between w-100">
          <Link to="/casino/goal2" className="w-100 table-text-details">
            Goal2
          </Link>
          <GameIcon active={true} tv={true} f={true} />
        </div>
      ),
      1: <OddEvenBlock oddValue="-" evenValue="-" lock={isMatchLockActive ? true : false} />,
      X: <OddEvenBlock oddValue="-" evenValue="-" lock={false} />,
      2: <OddEvenBlock oddValue="-" evenValue="-" lock={isMatchLockActive ? true : false} />,
    };
    console.log('kgkg', activeGame)
    const activeGameRow =
      activeGame?.map((item) => {
        const sectionOne = item?.section?.find((s) => s?.sno === 1);
        const secondTwo = item?.section?.find((s) => s?.sno === 2);
        const secondTree = item?.section?.find((s) => s?.sno === 3);
        return {
          Game: (
            <div className="d-flex justify-content-space-between w-100">
              <Link
                to={`/${item?.iscc === 0
                  ? `game-details`
                  : item?.iscc === 1
                    ? `cricketv`
                    : `virtual-cricket`
                  }/${item?.etid}/${item?.gmid}`}
                state={{
                  tv: item?.tv,
                }}
                className="w-100 table-text-details bet-nation-name-text"
              >
                <span className="responsive-bold">{item?.ename}</span>
                <span className="d-none d-md-inline-block">
                  &nbsp;/&nbsp;
                </span>{" "}
                <span>
                  {moment(item?.stime, "M/D/YYYY hh:mm:ss A").format(
                    "DD/MM/YYYY HH:mm:ss"
                  )}
                </span>
              </Link>
              <GameIcon
                active={item?.iplay}
                tv={item?.tv}
                f={item?.f}
                bm={item?.bm}
                poker={item?.iscc === 1}
                game={item?.iscc === 2}
              />
            </div>
          ),

          1: (
            <OddEvenBlock
              oddValue={
                sectionOne?.odds?.[0]?.odds > 0
                  ? sectionOne?.odds?.[0]?.odds
                  : "-"
              }
              evenValue={
                sectionOne?.odds?.[1]?.odds > 0
                  ? sectionOne?.odds?.[1]?.odds
                  : "-"
              }
              lock={isMatchLockActive ? sectionOne?.gstatus === "SUSPENDED" : false}
            />
          ),
          X: (
            <OddEvenBlock
              oddValue={
                secondTwo?.odds?.[0]?.odds > 0
                  ? secondTwo?.odds?.[0]?.odds
                  : "-"
              }
              evenValue={
                secondTwo?.odds?.[1]?.odds > 0
                  ? secondTwo?.odds?.[1]?.odds
                  : "-"
              }
              lock={isMatchLockActive ? secondTwo?.gstatus === "SUSPENDED" : false}
            />
          ),
          2: (
            <OddEvenBlock
              oddValue={
                secondTree?.odds?.[0]?.odds > 0
                  ? secondTree?.odds?.[0]?.odds
                  : "-"
              }
              evenValue={
                secondTree?.odds?.[1]?.odds > 0
                  ? secondTree?.odds?.[1]?.odds
                  : "-"
              }
              lock={isMatchLockActive ? secondTree?.gstatus === "SUSPENDED" : false}
            />
          ),
        };
      }) ?? [];
    const isCricket = id ? id === "4" : activeTab === "Cricket";
    const isFootball = id ? id === "1" : activeTab === "Football";

    return isCricket
      ? [staticGame, ...activeGameRow]
      : isFootball
        ? [staticFootballGame, ...activeGameRow]
        : activeGameRow;
  }, [activeGame, activeTab, id, user]);

  return (
    <>
      {showSport && id !== "other" && (
        <Tabs
          tabs={tabList}
          activeTab={activeTab}
          onTabClick={handleTabChange}
          className="sports-tab"
        />
      )}

      {id === "other" ? (
        showCasino && (
          <div className="home-page-casino-list mt-2">
            {loading ? (
              <div className="text-center w-100 py-5">
                <div className="spinner-border text-primary" role="status" />
              </div>
            ) : brandGames?.length > 0 ? (
              <div className="casino-list">
                {brandGames.map((game, index) => (
                  <CasinoListItem
                    key={index}
                    name={game?.gname}
                    gmId={game?.gmid}
                    image={
                      game?.imgUrl
                        ? `${STORAGE_URL}${game?.imgUrl}`
                        : `/casino-icons/lc/${game?.imgpath}`
                    }
                    link={`/casino/${game?.gmid}`}
                    isLock={!user?.role?.length > 0}
                    errorMessage="Please login to access!"
                  />
                ))}
              </div>
            ) : (
              <div className="text-center w-100 py-5 text-white">
                No games found
              </div>
            )}
          </div>
        )
      ) : (
        <>
          {showSport && (
            <div className="tab-content-section mt-1">
              {Number(selectedEId) === 10 || Number(selectedEId) === 65 ? (
                <div className={Number(selectedEId) === 65 ? "greyhound-racing-container" : "horse-racing-container"}>
                  {loading ? (
                    <div className="text-center w-100 py-5">
                      <div className="spinner-border text-primary" role="status" />
                    </div>
                  ) : activeGame && activeGame.length > 0 ? (
                    <>
                      {/* Country Tabs */}
                      <div className="horse-country-tabs-container">
                        {activeGame.map((country) => (
                          <button
                            key={country.cname}
                            className={`horse-country-tab ${selectedCountry === country.cname ? "active" : ""}`}
                            onClick={() => setSelectedCountry(country.cname)}
                          >
                            {country.cname}
                          </button>
                        ))}
                      </div>

                      {/* Selected Country Meetings list */}
                      <div className="horse-meetings-container">
                        {(activeGame.find((c) => c.cname === selectedCountry)?.children || []).map((meeting, mIdx) => (
                          <div key={mIdx} className="horse-meeting-row">
                            <div className="horse-meeting-left">
                              <span className="horse-meeting-icon">
                                <i className="fa-regular fa-calendar" />
                              </span>
                              <span className="horse-meeting-name">{meeting.ename}</span>
                            </div>
                            <div className="horse-races-list">
                              {meeting.children && meeting.children.map((race, rIdx) => {
                                const timeString = moment(race.stime, "M/D/YYYY hh:mm:ss A").isValid()
                                  ? moment(race.stime, "M/D/YYYY hh:mm:ss A").format("HH:mm")
                                  : moment(race.stime).isValid()
                                    ? moment(race.stime).format("HH:mm")
                                    : String(race.stime);
                                return (
                                  <Link
                                    key={rIdx}
                                    to={`/game-details/${selectedEId}/${race.gmid}`}
                                    className="horse-race-time-btn"
                                  >
                                    {timeString}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-5 text-white bg-dark rounded border border-secondary">
                      {Number(selectedEId) === 65
                        ? "No active greyhound races found."
                        : "No active horse races found."}
                    </div>
                  )}
                </div>
              ) : (
                <BetTable
                  columns={columns}
                  rows={rows}
                  loading={loading}
                />
              )}
            </div>
          )}

          {showCasino && (
            <div className="home-page-casino-list">
              <div className="casino-list mt-2">
                {casinoData?.length > 0 &&
                  casinoData.map((game, index) => (
                    <CasinoListItem
                      key={index}
                      name={game?.gname}
                      gmId={game?.gmid}
                      image={
                        game?.imgUrl
                          ? `${STORAGE_URL}${game?.imgUrl}`
                          : `/casino-icons/lc/${game?.imgpath}`
                      }
                      link={`/casino/${game?.gmid}`}
                      isLock={!user?.role?.length > 0}
                      errorMessage="Please login to access!"
                    />
                  ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
};

export default SportsTabs;