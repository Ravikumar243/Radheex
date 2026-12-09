"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import CasinoListItem from "@/components/CasinoListItem";
import { MenuTabs } from "@/components/LatestEvents";
import { getCasinoDataList, getCasinoTabList } from "@/services/dashboard";
import { useUser } from "@/Context/UserProvider";
import { getLocalStorage } from "@/libs/utils";
import "./casino-list.css";

const STORAGE_URL = import.meta.env.VITE_API_STORAGE;

const VIP_DEFAULT_GAMES = [
  {
    gname: "20-20 TEEN PATTI",
    gmid: "teen20v1",
    cid: 45,
    imgpath: "teen20v1.jpg",
    category: "teenpatti",
  },
];

const PREMIUM_DEFAULT_GAMES = [
  {
    gname: "TEENPATTI 1DAY",
    gmid: "pteen",
    cid: 52,
    imgpath: "pteen.jpg",
    category: "teenpatti",
  },
  {
    gname: "TEENPATTI 20-20",
    gmid: "pteen20",
    cid: 52,
    imgpath: "pteen20.jpg",
    category: "teenpatti",
  },
  {
    gname: "BACCARAT",
    gmid: "pbaccarat",
    cid: 52,
    imgpath: "pbaccarat.jpg",
    category: "baccarat",
  },
  {
    gname: "DRAGON TIGER 20-20",
    gmid: "pdt20",
    cid: 52,
    imgpath: "pdt20.jpg",
    category: "dragontiger",
  },
  {
    gname: "DRAGON TIGER 1DAY",
    gmid: "pdt6",
    cid: 52,
    imgpath: "pdt6.jpg",
    category: "dragontiger",
  },
  {
    gname: "32 CARDS",
    gmid: "pcard32",
    cid: 52,
    imgpath: "pcard32.jpg",
    category: "32cards",
  },
  {
    gname: "LUCKY 7",
    gmid: "plucky7",
    cid: 52,
    imgpath: "plucky7.jpg",
    category: "lucky7",
  },
];

const PREMIUM_GAME_IDS = [
  "pteen",
  "pteen20",
  "pbaccarat",
  "pdt20",
  "pdt6",
  "pcard32",
  "plucky7",
];

const VIRTUAL_DEFAULT_GAMES = [
  {
    gname: "LUCKY 7",
    gmid: "vlucky7",
    cid: 19,
    imgpath: "vlucky7.jpg",
    category: "lucky7",
  },
  {
    gname: "AAA TRIO",
    gmid: "vtrio",
    cid: 19,
    imgpath: "vtrio.jpg",
    category: "bollywood",
  },
  {
    gname: "20-20 DTL",
    gmid: "vdtl20",
    cid: 19,
    imgpath: "vdtl20.jpg",
    category: "dragontiger",
  },
  {
    gname: "MUFLIS TEENPATTI",
    gmid: "vteenmuf",
    cid: 19,
    imgpath: "vteenmuf.jpg",
    category: "teenpatti",
  },
  {
    gname: "AMAR AKBAR ANTHONY",
    gmid: "vaaa",
    cid: 19,
    imgpath: "vaaa.jpg",
    category: "bollywood",
  },
  {
    gname: "BOLLYWOOD CASINO",
    gmid: "vbtable",
    cid: 19,
    imgpath: "vbtable.jpg",
    category: "bollywood",
  },
  {
    gname: "1 DAY DRAGON TIGER",
    gmid: "vdt6",
    cid: 19,
    imgpath: "vdt6.jpg",
    category: "dragontiger",
  },
  {
    gname: "1 DAY TEENPATTI",
    gmid: "vteen",
    cid: 19,
    imgpath: "vteen.jpg",
    category: "teenpatti",
  },
  {
    gname: "20-20 TEEN PATTI",
    gmid: "vteen20",
    cid: 19,
    imgpath: "vteen20.jpg",
    category: "teenpatti",
  },
];

function getGameImage(game) {
  const rawImage =
    game?.imgPath ||
    game?.imgpath ||
    game?.imgUrl ||
    game?.image ||
    game?.game_image ||
    game?.icon ||
    game?.banner ||
    game?.img;

  const gmid = String(game?.gmid || "").toLowerCase().trim();
  const cid = Number(game?.cid || game?.ctype || game?.catid);
  const isVirtual =
    cid === 19 ||
    isVirtualGame(game) ||
    (gmid.startsWith("v") && !isVipGame(game) && !isPremiumGame(game));

  if (rawImage) {
    const str = String(rawImage).trim();

    // 1. Full URL (http:// or https://) or base64 data:
    if (
      str.startsWith("http://") ||
      str.startsWith("https://") ||
      str.startsWith("data:")
    ) {
      return str;
    }

    // 2. Protocol-relative //
    if (str.startsWith("//")) {
      return `https:${str}`;
    }

    // 3. Absolute path on the site (e.g. /casino-icons/...)
    if (str.startsWith("/casino-icons/")) {
      return str;
    }

    // 4. Virtual game icon handling (normalize to .jpg in /casino-icons/vc/)
    if (isVirtual || str.startsWith("v")) {
      const cleanFilename = str.split("/").pop();
      if (cleanFilename) {
        const baseName = cleanFilename.replace(/\.[^/.]+$/, "");
        const finalBase =
          !baseName.startsWith("v") && gmid.startsWith("v")
            ? `v${baseName}`
            : baseName.startsWith("v")
              ? baseName
              : `v${baseName}`;
        return `/casino-icons/vc/${finalBase}.jpg`;
      }
    }

    // 5. If it explicitly came from game?.imgUrl and not imgpath/imgPath, use STORAGE_URL
    if (game?.imgUrl && !game?.imgpath && !game?.imgPath && STORAGE_URL) {
      const cleanStorage = String(STORAGE_URL).replace(/\/+$/, "");
      const cleanPath = str.replace(/^\/+/, "");
      return `${cleanStorage}/${cleanPath}`;
    }

    // 6. Non-virtual casino icon (Our Casino, VIP Casino, Premium Casino)
    const cleanLc = str.split("/").pop();
    return `/casino-icons/lc/${cleanLc}`;
  }

  // Fallback for virtual games by gmid
  if (isVirtual && gmid) {
    const cleanGmid = gmid.startsWith("v") ? gmid : `v${gmid}`;
    return `/casino-icons/vc/${cleanGmid}.jpg`;
  }

  // Fallback for non-virtual games by gmid
  if (gmid) {
    return `/casino-icons/lc/${gmid}.jpg`;
  }

  return "/casino-icons/default.jpg";
};


function getGameLink(game) {
  let gmid = String(game?.gmid || "");
  const virtualPrefixes = [
    "vlucky7",
    "vtrio",
    "vdtl20",
    "vteenmuf",
    "vaaa",
    "vbtable",
    "vdt6",
    "vteen",
    "vteen20",
    "lucky7",
    "trio",
    "dtl20",
    "teenmuf",
    "aaa",
    "btable",
    "dt6",
    "teen",
    "teen20",
  ];
  const isVirtual =
    !isPremiumGame(game) &&
    !isVipGame(game) &&
    (Number(game?.cid) === 19 ||
      virtualPrefixes.includes(gmid.toLowerCase()) ||
      (game?.imgpath && String(game.imgpath).toLowerCase().startsWith("v")) ||
      isVirtualGame(game));

  if (isVirtual) {
    if (!gmid.toLowerCase().startsWith("v")) {
      gmid = `v${gmid}`;
    }
  }
  return `/casino/${gmid}`;
};

function isVipGame(game) {
  const cid = Number(game?.cid || game?.ctype || game?.catid);
  const gmid = String(game?.gmid || "").toLowerCase();
  const img = String(game?.imgpath || "").toLowerCase();
  const name = String(game?.gname || "").toLowerCase();
  return cid === 45 || gmid === "teen20v1" || img === "teen20v1.jpg" || name.includes("vip");
}

function isPremiumGame(game) {
  const cid = Number(game?.cid || game?.ctype || game?.catid);
  const gmid = String(game?.gmid || "").toLowerCase().trim();
  const name = String(game?.gname || "").toLowerCase();

  // If it's in the known premium game IDs, it is definitely a premium game
  if (PREMIUM_GAME_IDS.includes(gmid)) {
    return true;
  }

  // Exclude poison, poker, paasa, and 2 cards teen patti
  if (
    gmid.startsWith("poison") ||
    gmid.startsWith("poker") ||
    gmid.startsWith("patti") ||
    gmid.startsWith("paasa") ||
    name.includes("poison") ||
    name.includes("poker") ||
    name.includes("paasa") ||
    name.includes("2 card teen") ||
    name.includes("2 cards teen") ||
    name.includes("2 card patti") ||
    name.includes("2 cards patti")
  ) {
    return false;
  }

  return (
    cid === 52 ||
    (gmid.startsWith("p") && !gmid.startsWith("popok")) ||
    name.includes("premium")
  );
}

function isVirtualGame(game) {
  const gmid = String(game?.gmid || "").toLowerCase().trim();
  if (isVipGame(game) || isPremiumGame(game)) return false;
  return gmid.startsWith("v");
}

const mergeGames = (defaultList, apiList) => {
  if (!apiList || apiList.length === 0) return defaultList;
  const apiMap = new Map();
  apiList.forEach((g) => {
    if (g?.gmid) apiMap.set(String(g.gmid).toLowerCase(), g);
  });
  const result = [];
  const addedGmids = new Set();
  defaultList.forEach((defGame) => {
    const key = String(defGame.gmid).toLowerCase();
    const apiMatch = apiMap.get(key);
    if (apiMatch) {
      const mergedImg = apiMatch.imgPath || apiMatch.imgpath || defGame.imgpath;
      result.push({
        ...defGame,
        ...apiMatch,
        imgpath: mergedImg,
        imgPath: mergedImg,
      });
    } else {
      result.push(defGame);
    }
    addedGmids.add(key);
  });
  apiList.forEach((apiGame) => {
    const key = String(apiGame.gmid || "").toLowerCase();
    if (key && !addedGmids.has(key)) {
      result.push(apiGame);
      addedGmids.add(key);
    }
  });
  return result;
};

const filterGameBySubTab = (game, subTabId) => {
  if (!subTabId || subTabId === "all") return true;

  const gmid = String(game?.gmid || "").toLowerCase();
  const gname = String(game?.gname || "").toLowerCase();
  const img = String(game?.imgpath || "").toLowerCase();
  const category = String(game?.category || "").toLowerCase();

  switch (subTabId) {
    case "teenpatti":
      return (
        category === "teenpatti" ||
        gname.includes("teen") ||
        gname.includes("patti") ||
        gmid.includes("teen") ||
        img.includes("teen")
      );
    case "baccarat":
      return (
        category === "baccarat" ||
        gname.includes("baccarat") ||
        gmid.includes("baccarat") ||
        img.includes("baccarat")
      );
    case "dragontiger":
      return (
        category === "dragontiger" ||
        gname.includes("dragon") ||
        gname.includes("dt") ||
        gmid.includes("dt") ||
        img.includes("dt")
      );
    case "lucky7":
      return (
        category === "lucky7" ||
        gname.includes("lucky") ||
        gmid.includes("lucky") ||
        img.includes("lucky")
      );
    case "32cards":
      return (
        category === "32cards" ||
        gname.includes("32") ||
        gmid.includes("card32") ||
        img.includes("card32")
      );
    case "bollywood":
      return (
        category === "bollywood" ||
        gname.includes("bollywood") ||
        gname.includes("amar") ||
        gname.includes("trio") ||
        gmid.includes("btable") ||
        gmid.includes("aaa") ||
        gmid.includes("trio") ||
        img.includes("btable") ||
        img.includes("aaa") ||
        img.includes("trio")
      );
    case "others":
      return (
        !filterGameBySubTab(game, "teenpatti") &&
        !filterGameBySubTab(game, "dragontiger") &&
        !filterGameBySubTab(game, "lucky7") &&
        !filterGameBySubTab(game, "bollywood")
      );
    default:
      return (
        gmid === subTabId.toLowerCase() ||
        gname.includes(subTabId.toLowerCase()) ||
        img.includes(subTabId.toLowerCase())
      );
  }
};

export default function CasinoListPage() {
  const { typeId, casinoId } = useParams();
  const { user, interCasino, casino } = useUser();
  const localCasino = getLocalStorage()?.casino;
  const isCasinoActive =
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
  const [allGamesData, setAllGamesData] = useState([]);
  const [apiTabList, setApiTabList] = useState([]);

  const fetchCasinoData = async () => {
    try {
      const data = getLocalStorage();
      const currentUser = data?.user;

      // 1. Fetch full casino game list from tablelist endpoint
      const param = {
        gmid: 35,
        ismob: 1,
      };
      if (currentUser?.parent) {
        param.parent = currentUser.parent;
      }
      const casinoRes = await getCasinoDataList(param);
      if (casinoRes?.t1 && Array.isArray(casinoRes.t1)) {
        setAllGamesData(casinoRes.t1);
      }

      // 2. Fetch specific tab list for this category if available (commented out due to 404)
      // try {
      //   const tabListRes = await getCasinoTabList({ type: typeId });
      //   if (tabListRes?.t1 && Array.isArray(tabListRes.t1)) {
      //     setApiTabList(tabListRes.t1);
      //   }
      // } catch (tabErr) {
      //   console.error("Tab list fetch error:", tabErr);
      // }
    } catch (error) {
      console.error("Error fetching casino data:", error);
    }
  };

  useEffect(() => {
    fetchCasinoData();
  }, [typeId]);

  // Bifurcate games by category
  const categoryGames = useMemo(() => {
    const currentTypeId = String(typeId || "4");

    if (currentTypeId === "45") {
      const apiMatches = allGamesData.filter(isVipGame);
      return mergeGames(VIP_DEFAULT_GAMES, apiMatches);
    }

    if (currentTypeId === "52") {
      const apiMatches = allGamesData.filter(isPremiumGame);
      console.log("Premium games from tablelist (apiMatches):", apiMatches);

      if (apiMatches && apiMatches.length > 0) {
        return apiMatches.map((apiGame) => {
          const cleanApiGmid = String(apiGame?.gmid || "").toLowerCase().trim();
          const baseApiGmid = cleanApiGmid.startsWith("p") ? cleanApiGmid.slice(1) : cleanApiGmid;
          const defMatch = PREMIUM_DEFAULT_GAMES.find((def) => {
            const cleanDefGmid = String(def.gmid || "").toLowerCase().trim();
            const baseDefGmid = cleanDefGmid.startsWith("p") ? cleanDefGmid.slice(1) : cleanDefGmid;
            return (
              cleanDefGmid === cleanApiGmid ||
              baseDefGmid === baseApiGmid ||
              cleanDefGmid === `p${baseApiGmid}`
            );
          });
          const resolvedGmid = cleanApiGmid.startsWith("p") ? cleanApiGmid : `p${cleanApiGmid}`;
          const rawImg =
            apiGame?.imgPath ||
            apiGame?.imgpath ||
            apiGame?.imgUrl ||
            apiGame?.image ||
            defMatch?.imgpath ||
            `${resolvedGmid}.jpg`;

          return {
            ...defMatch,
            ...apiGame,
            gmid: resolvedGmid,
            imgPath: rawImg,
            imgpath: rawImg,
            category: apiGame.category || defMatch?.category || "others",
          };
        });
      }

      return PREMIUM_DEFAULT_GAMES;
    }

    if (currentTypeId === "19") {
      const apiMatches = allGamesData.filter(isVirtualGame);
      console.log("Virtual games from tablelist (apiMatches):", apiMatches);

      if (apiMatches && apiMatches.length > 0) {
        return apiMatches.map((apiGame) => {
          const cleanApiGmid = String(apiGame?.gmid || "").toLowerCase().trim();
          const baseApiGmid = cleanApiGmid.startsWith("v") ? cleanApiGmid.slice(1) : cleanApiGmid;
          const defMatch = VIRTUAL_DEFAULT_GAMES.find((def) => {
            const cleanDefGmid = String(def.gmid || "").toLowerCase().trim();
            const baseDefGmid = cleanDefGmid.startsWith("v") ? cleanDefGmid.slice(1) : cleanDefGmid;
            return (
              cleanDefGmid === cleanApiGmid ||
              baseDefGmid === baseApiGmid ||
              cleanDefGmid === `v${baseApiGmid}`
            );
          });
          const resolvedGmid = cleanApiGmid.startsWith("v") ? cleanApiGmid : `v${cleanApiGmid}`;
          const rawImg =
            apiGame?.imgPath ||
            apiGame?.imgpath ||
            apiGame?.imgUrl ||
            apiGame?.image ||
            defMatch?.imgpath ||
            `${resolvedGmid}.jpg`;

          return {
            ...defMatch,
            ...apiGame,
            gmid: resolvedGmid,
            imgPath: rawImg,
            imgpath: rawImg,
            category: apiGame.category || defMatch?.category || "others",
          };
        });
      }

      return VIRTUAL_DEFAULT_GAMES;
    }

    // Default: Our Casino (typeId 4 or other)
    const ourCasinoGames = allGamesData.filter(
      (g) => !isVipGame(g) && !isPremiumGame(g) && !isVirtualGame(g)
    );
    return ourCasinoGames;
  }, [typeId, allGamesData]);

  // Define horizontal sub-tabs matching Screenshots 1, 2, and 3
  const subTabs = useMemo(() => {
    const currentTypeId = String(typeId || "4");

    if (currentTypeId === "45") {
      return [
        { id: "all", name: "All Casino", link: `/casino-list/LC/45` },
        { id: "teenpatti", name: "Teenpatti", link: `/casino-list/LC/45/teenpatti` },
      ];
    }

    if (currentTypeId === "52") {
      return [
        { id: "all", name: "All Casino", link: `/casino-list/LC/52` },
        { id: "teenpatti", name: "Teenpatti", link: `/casino-list/LC/52/160` },
        { id: "baccarat", name: "Baccarat", link: `/casino-list/LC/52/baccarat` },
        { id: "dragontiger", name: "Dragon Tiger", link: `/casino-list/LC/52/dragontiger` },
        { id: "lucky7", name: "Lucky 7", link: `/casino-list/LC/52/lucky7` },
        { id: "32cards", name: "32 Cards", link: `/casino-list/LC/52/32cards` },
      ];
    }

    if (currentTypeId === "19") {
      return [
        { id: "all", name: "All Casino", link: `/casino-list/LC/19` },
        { id: "teenpatti", name: "Teenpatti", link: `/casino-list/LC/19/teenpatti` },
        { id: "dragontiger", name: "Dragon Tiger", link: `/casino-list/LC/19/dragontiger` },
        { id: "lucky7", name: "Lucky 7", link: `/casino-list/LC/19/lucky7` },
        { id: "bollywood", name: "Bollywood", link: `/casino-list/LC/19/bollywood` },
        { id: "others", name: "Others", link: `/casino-list/LC/19/others` },
      ];
    }

    // Default: Our Casino (typeId 4)
    const tabs = [{ id: "all", name: "All Casino", link: `/casino-list/LC/${currentTypeId}` }];
    if (apiTabList && Array.isArray(apiTabList) && apiTabList.length > 0) {
      apiTabList.forEach((t) => {
        tabs.push({
          id: String(t.gmid || t.gname).toLowerCase(),
          name: t.gname,
          link: `/casino-list/LC/${currentTypeId}/${t.gmid || t.gname}`,
        });
      });
    }
    return tabs;
  }, [typeId, apiTabList]);

  // Determine active sub-tab based on URL casinoId
  const activeFilterId = useMemo(() => {
    if (!casinoId) return "all";
    if (String(casinoId) === "160") return "teenpatti";
    const matched = subTabs.find(
      (t) =>
        String(t.id).toLowerCase() === String(casinoId).toLowerCase() ||
        (t.link && t.link.endsWith(`/${casinoId}`))
    );
    if (matched) return matched.id;
    return String(casinoId).toLowerCase();
  }, [casinoId, subTabs]);

  // Filter games based on active sub-tab
  const displayedGames = useMemo(() => {
    if (activeFilterId === "all") return categoryGames;
    return categoryGames.filter((game) => filterGameBySubTab(game, activeFilterId));
  }, [categoryGames, activeFilterId]);

  return (
    <div className="home-page">
      <MenuTabs />
      <div className="center-container">
        {/* Mobile Category Tabs */}
        <div
          className="casino-tab-list d-xl-none casino-tab-list-with-type"
          style={{ marginBottom: "1px" }}
        >
          <ul className="nav nav-pills casino-tab" id="casino-tab">
            {[
              { ctype: "4", cname: "Our Casino" },
              { ctype: "45", cname: "Our VIP Casino" },
              { ctype: "52", cname: "Our Premium Casino" },
              { ctype: "19", cname: "Our Virtual" },
            ].map((item, index) => (
              <li className="nav-item" key={index}>
                <Link
                  to={`/casino-list/LC/${item.ctype}`}
                  className={`nav-link ${String(typeId) === String(item.ctype) ? "active" : ""}`}
                >
                  {item.cname}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Top Horizontal Sub-Tabs Bar as seen in Screenshots 1, 2, and 3 */}
        <div className="casino-horizontal-nav-bar">
          <ul className="casino-horizontal-tabs">
            {subTabs.map((tab) => {
              const isActive = activeFilterId === tab.id;
              return (
                <li key={tab.id}>
                  <Link
                    to={tab.link}
                    className={`casino-horizontal-tab-item ${isActive ? "active" : ""}`}
                  >
                    <span>{tab.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Responsive Grid of Casino Games */}
        <div className="casino-page-grid-container">
          <div className="casino-page-grid">
            {displayedGames?.length > 0 &&
              displayedGames.map((game, index) => {
                const isOurCasino = String(typeId || "4") === "4";
                const isBlocked = isOurCasino ? !isCasinoActive : !isInterCasinoActive;
                const isLock = !user?.role?.length > 0 || isBlocked;
                const errorMessage = isBlocked
                  ? "access has been blocked by upline"
                  : "Please login to access!";

                return (
                  <CasinoListItem
                    key={game?.gmid || index}
                    gmId={game?.gmid}
                    image={getGameImage(game)}
                    link={getGameLink(game)}
                    isLock={isLock}
                    errorMessage={errorMessage}
                  />
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
