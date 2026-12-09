"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./fantasy-list.css";
import {
  getSettingGameList,
  getSoftapiGamesUrl,
} from "@/services/dashboard";
import { useUser } from "@/Context/UserProvider";
import { showToast } from "@/libs/toast-utilis";
import { MenuTabs } from "@/components/LatestEvents";

const STORAGE_URL = import.meta.env.VITE_API_STORAGE || "https://allpanelex.site/sport/";

const cleanStr = (str) =>
  String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// 13 Dedicated Provider Tabs matching the screenshots exactly
const DEDICATED_PROVIDER_TABS = [
  // {
  //   id: "dim",
  //   title: "Dim Fantasy",
  //   providerKey: "dream",
  //   match: (prov) =>
  //     ["dream", "dim", "dimfantasy", "diamond", "diam"].includes(prov) ||
  //     prov.includes("dream"),
  // },
  {
    id: "smart",
    title: "smart",
    providerKey: "smart",
    match: (prov) =>
      ["smart", "smartsoft"].includes(prov) || prov.startsWith("smart"),
  },
  {
    id: "popok",
    title: "popok",
    providerKey: "popok",
    match: (prov) => prov.includes("popok"),
  },
  {
    id: "pascal",
    title: "pascal",
    providerKey: "pascal",
    match: (prov) => prov.includes("pascal") || prov.includes("bcslot"),
  },
  {
    id: "our",
    title: "our",
    providerKey: "our",
    match: (prov) => prov === "our" || prov.startsWith("our"),
  },
  {
    id: "spribe",
    title: "spribe",
    providerKey: "spribe",
    match: (prov) => prov.includes("spribe") || prov.includes("aviator"),
  },
  {
    id: "scratch",
    title: "scratch",
    providerKey: "scratch",
    match: (prov) => prov.includes("scratch"),
  },
  {
    id: "darwin",
    title: "darwin",
    providerKey: "darwin",
    match: (prov) => prov.includes("darwin"),
  },
  {
    id: "gemini",
    title: "gemini",
    providerKey: "gemini",
    match: (prov) => prov.includes("gemini"),
  },
  {
    id: "studio21",
    title: "studio21",
    providerKey: "studio21",
    match: (prov) =>
      prov.includes("studio21") ||
      prov.includes("studio 21") ||
      prov.includes("studio"),
  },
  {
    id: "beon",
    title: "beon",
    providerKey: "beon",
    match: (prov) => prov.includes("beon"),
  },
  {
    id: "jacktop",
    title: "jacktop",
    providerKey: "jacktop",
    match: (prov) => prov.includes("jacktop"),
  },
  {
    id: "Kingmidas",
    title: "Kingmidas",
    providerKey: "kingmidas",
    match: (prov) => prov.includes("kingmidas") || prov.includes("midas"),
  },
];

// Helper to resolve image URL
const getGameImage = (game) => {
  const rawImage =
    game?.game_image ||
    game?.image ||
    game?.imgUrl ||
    game?.icon ||
    game?.imgpath ||
    game?.banner ||
    game?.img ||
    game?.thumbnail ||
    game?.gameIcon ||
    game?.url_thumb;

  if (!rawImage) return null;
  const strImage = String(rawImage).trim();
  if (
    strImage.startsWith("http://") ||
    strImage.startsWith("https://") ||
    strImage.startsWith("data:")
  ) {
    return strImage;
  }
  if (strImage.startsWith("//")) {
    return "https:" + strImage;
  }
  if (game?.imgpath && !game?.image && !game?.imgUrl && !game?.game_image) {
    return `/casino-icons/lc/${game.imgpath}`;
  }
  const cleanStorageUrl = (STORAGE_URL || "").replace(/\/+$/, "");
  const cleanImagePath = strImage.replace(/^\/+/, "");
  return `${cleanStorageUrl}/${cleanImagePath}`;
};

const matchesBrand = (game, brand) => {
  if (!game || !brand) return false;

  const status = game?.game_status ?? game?.status;
  if (status !== undefined && status !== null && status !== "") {
    const sStr = String(status).toLowerCase().trim();
    if (sStr !== "active" && sStr !== "true" && status !== true && status !== 1) {
      return false;
    }
  }

  const rawProv = game?.game_provider || game?.provider || game?.game_category || "";
  const provClean = cleanStr(rawProv);
  if (!provClean) return false;

  if (brand?.match && typeof brand.match === "function") {
    return brand.match(provClean);
  }

  const targetProv = cleanStr(brand?.providerKey);
  const targetId = cleanStr(brand?.id);
  const targetTitle = cleanStr(brand?.title);

  return (
    provClean === targetProv ||
    provClean === targetId ||
    provClean === targetTitle ||
    (targetProv && provClean.includes(targetProv))
  );
};

export default function FantasyListPage() {
  const { brandId } = useParams();
  const navigate = useNavigate();
  const { user, interCasino } = useUser();
  const isInterCasinoActive =
    interCasino !== false &&
    interCasino !== "false" &&
    interCasino !== 0 &&
    user?.interCasino !== false &&
    user?.interCasino !== "false" &&
    user?.interCasino !== 0;

  const [selectedBrandId, setSelectedBrandId] = useState(
    brandId || DEDICATED_PROVIDER_TABS[0]?.id || "smart"
  );
  const [settingsGames, setSettingsGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(false);

  // Live game launch state (iframe overlay)
  const [liveGameUrl, setLiveGameUrl] = useState(null);
  const [liveGameName, setLiveGameName] = useState("");
  const [showLiveGame, setShowLiveGame] = useState(false);
  const [launchingGameId, setLaunchingGameId] = useState(null);

  // Sync route param with selectedBrandId
  useEffect(() => {
    if (brandId) {
      setSelectedBrandId(brandId);
    }
  }, [brandId]);

  // 1. Fetch getSettingGameList on mount (purely dynamic from API response)
  useEffect(() => {
    let isMounted = true;
    const fetchGameList = async () => {
      try {
        setLoadingGames(true);
        const res = await getSettingGameList();
        if (!isMounted) return;

        // Support all response structures: res.data, res.data.data, res.data.result, res.result, res
        let rawList = [];
        if (Array.isArray(res)) {
          rawList = res;
        } else if (Array.isArray(res?.data)) {
          rawList = res.data;
        } else if (Array.isArray(res?.data?.data)) {
          rawList = res.data.data;
        } else if (Array.isArray(res?.data?.result)) {
          rawList = res.data.result;
        } else if (Array.isArray(res?.data?.games)) {
          rawList = res.data.games;
        } else if (Array.isArray(res?.result)) {
          rawList = res.result;
        } else if (Array.isArray(res?.games)) {
          rawList = res.games;
        }

        const activeList = rawList.filter((item) => {
          if (!item) return false;
          const status = item?.game_status ?? item?.status;
          if (status === undefined || status === null || status === "") return true;
          const sStr = String(status).toLowerCase().trim();
          return sStr === "active" || sStr === "true" || status === true || status === 1;
        });

        setSettingsGames(activeList);
      } catch (err) {
        console.error("Error fetching getSettingGameList in Fantasy:", err);
      } finally {
        if (isMounted) setLoadingGames(false);
      }
    };

    fetchGameList();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter dedicated provider tabs: only show providers that have matching games in getSettingGameList
  const allBrands = useMemo(() => {
    if (settingsGames.length > 0) {
      return DEDICATED_PROVIDER_TABS.filter((brand) =>
        settingsGames.some((game) => matchesBrand(game, brand))
      );
    }
    return loadingGames ? [] : DEDICATED_PROVIDER_TABS;
  }, [settingsGames, loadingGames]);

  // Determine current active brand item
  const currentBrand = useMemo(() => {
    const list = allBrands.length > 0 ? allBrands : DEDICATED_PROVIDER_TABS;
    const targetClean = cleanStr(selectedBrandId);
    return (
      list.find((b) => {
        const bIdClean = cleanStr(b.id);
        const bProvClean = cleanStr(b.providerKey);
        const bTitleClean = cleanStr(b.title);
        return (
          bIdClean === targetClean ||
          bProvClean === targetClean ||
          bTitleClean === targetClean
        );
      }) || list[0]
    );
  }, [selectedBrandId, allBrands]);

  // Sync selectedBrandId to first available brand if current brand has no games
  useEffect(() => {
    if (allBrands && allBrands.length > 0) {
      const targetClean = cleanStr(selectedBrandId);
      const matched = allBrands.find((b) => {
        const bIdClean = cleanStr(b.id);
        const bProvClean = cleanStr(b.providerKey);
        const bTitleClean = cleanStr(b.title);
        return (
          bIdClean === targetClean ||
          bProvClean === targetClean ||
          bTitleClean === targetClean
        );
      });

      if (!matched) {
        setSelectedBrandId(allBrands[0].id);
        navigate(`/fantasy-list/${allBrands[0].id}`, { replace: true });
      }
    }
  }, [allBrands, selectedBrandId, navigate]);

  // Brand click handler
  const handleBrandClick = (brand) => {
    setSelectedBrandId(brand.id);
    navigate(`/fantasy-list/${brand.id}`, { replace: true });
  };

  // Filter games strictly by game_provider matching the selected brand
  const displayedGames = useMemo(() => {
    if (!settingsGames || settingsGames.length === 0 || !currentBrand) return [];
    return settingsGames.filter((game) => matchesBrand(game, currentBrand));
  }, [settingsGames, currentBrand]);

  // Game launch handler
  const handleGameClick = async (game) => {
          // 0. Bet Lock check
      if (user?.betLock === true) {
        showToast.error(
          "Your betting access is locked. Please contact support."
        );
        return;
      }
    const gameId =
      game?.game_identifier ||
      game?.apiGame?.game_identifier ||
      game?.apiGame?._id ||
      game?._id ||
      game?.gameId ||
      game?.id;
    const gameName =
      game?.game_name ||
      game?.name ||
      game?.apiGame?.game_name ||
      "Fantasy Game";

    // 0. InterCasino blocked check
    if (!isInterCasinoActive) {
      showToast.error("access has been blocked by upline");
      return;
    }

    // 1. Not logged in
    if (!user || !user?.role || user?.role?.length === 0) {
      showToast.error("Please login to access!");
      return;
    }

    // 2. Logged in as demo user
    if (user?.role === "demo") {
      showToast.error("Sorry for inconvenience! USE Real ID to play all these games.");
      return;
    }

    // 3. Real user -> Launch game
    try {
      setLaunchingGameId(gameId);
      setLiveGameName(gameName);

      const res = await getSoftapiGamesUrl(gameId);
      const launchUrl = res?.data?.url || res?.data || res?.url;

      if (launchUrl) {
        setLiveGameUrl(launchUrl);
        setShowLiveGame(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        showToast.error("Launch URL not found for this game.");
      }
    } catch (err) {
      console.error("Error launching fantasy game:", err);
      showToast.error(err?.message || "Error launching game.");
    } finally {
      setLaunchingGameId(null);
    }
  };

  return (
    <div className="fantasy-page">
      <MenuTabs />
      <div className="fantasy-container">
        {/* Horizontal Provider Bar: Dim Fantasy, smart, popok, pascal, our, spribe, scratch, darwin, gemini, studio21, beon, jacktop, Kingmidas */}
        <div className="fantasy-brands-bar">
          {allBrands.map((brand) => {
            const isActive = currentBrand?.id === brand.id;
            return (
              <button
                key={brand.id}
                type="button"
                className={`fantasy-brand-tab ${isActive ? "active" : ""}`}
                onClick={() => handleBrandClick(brand)}
              >
                <span>{brand.title}</span>
              </button>
            );
          })}
        </div>

        {/* Live Game Iframe Viewer */}
        {showLiveGame && liveGameUrl && (
          <div className="fantasy-tv-container">
            <div className="fantasy-tv-header">
              <span>Live Game : {liveGameName}</span>
              <button
                className="fantasy-tv-close"
                onClick={() => setShowLiveGame(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <div className="fantasy-tv-iframe-box">
              <iframe
                src={liveGameUrl}
                title={liveGameName}
                allow="autoplay; fullscreen"
              />
            </div>
          </div>
        )}

        {/* 7-Column Games Grid matching Screenshots */}
        <div className="fantasy-games-container">
          {loadingGames && displayedGames.length === 0 ? (
            <div className="text-center w-100 py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : displayedGames.length > 0 ? (
            <div className="fantasy-games-grid">
              {displayedGames.map((game, index) => {
                const imgUrl = getGameImage(game);
                const gameName =
                  game?.game_name ||
                  game?.name ||
                  "Game";
                const gameId =
                  game?.game_identifier ||
                  game?.apiGame?.game_identifier ||
                  game?.apiGame?._id ||
                  game?._id;

                return (
                  <div
                    key={gameId || index}
                    className="fantasy-card"
                    onClick={() => handleGameClick(game)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleGameClick(game);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    title={gameName}
                  >
                    {/* Loading feedback overlay */}
                    {launchingGameId === gameId && (
                      <div className="fantasy-loading-overlay">
                        <div className="spinner-border spinner-border-sm text-light" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </div>
                    )}

                    {/* Card Image */}
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={gameName}
                        className="fantasy-card-img"
                        loading="lazy"
                        onError={(e) => {
                          const currentSrc = e.currentTarget.src || "";
                          if (!currentSrc.includes("sitethemedata.com")) {
                            const filename = currentSrc.split("/").pop();
                            e.currentTarget.src = `https://sitethemedata.com/casino_icons/other/${filename}`;
                          } else {
                            e.currentTarget.style.display = "none";
                            const fallback = e.currentTarget.nextElementSibling;
                            if (fallback) fallback.style.display = "flex";
                          }
                        }}
                      />
                    ) : null}

                    {/* Fallback if image fails or missing */}
                    <div
                      className="fantasy-card-fallback"
                      style={{ display: imgUrl ? "none" : "flex" }}
                    >
                      <i className="fas fa-gamepad" />
                      <span>{gameName}</span>
                    </div>

                    {/* Title overlay on hover */}
                    <div className="fantasy-card-title">
                      {gameName}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center w-100 py-5 text-white">
              No fantasy games found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
