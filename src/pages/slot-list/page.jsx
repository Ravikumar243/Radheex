"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./slot-list.css";
import {
  getSettingGameList,
  getSettingsGameList,
  getSoftapiBrands,
  getSoftapiGames,
  getSoftapiGamesUrl,
} from "@/services/dashboard";
import { useUser } from "@/Context/UserProvider";
import { showToast } from "@/libs/toast-utilis";
import { MenuTabs } from "@/components/LatestEvents";

const STORAGE_URL = import.meta.env.VITE_API_STORAGE || "https://allpanelex.site/sport/";

// 33 Game Providers strictly matching the screenshots in exact order from Jili to EGT
export const SLOT_PROVIDERS = [
  { id: "jili", title: "Jili", keywords: ["jili"] },
  { id: "amigo", title: "Amigo", keywords: ["amigo", "amigogaming"] },
  { id: "turbogames", title: "Turbo Games", keywords: ["turbogames", "turbo games", "turbo"] },
  { id: "redtiger", title: "Red Tiger", keywords: ["redtiger", "red tiger", "rt"] },
  { id: "1x2gaming", title: "1X2 Gaming", keywords: ["1x2gaming", "1x2 gaming", "1x2", "1x2network"] },
  { id: "bbgames", title: "BB Games", keywords: ["bbgames", "bb games", "bb"] },
  { id: "booongo", title: "Booongo", keywords: ["booongo", "bng", "3oaks", "threeoaks"] },
  { id: "dragoonsoft", title: "Dragoon Soft", keywords: ["dragoonsoft", "dragoon soft", "ds"] },
  { id: "pocketgame", title: "Pocket Game", keywords: ["pocketgame", "pocket game", "pgsoft", "pg soft", "pg"] },
  { id: "evoplay", title: "Evoplay", keywords: ["evoplay", "evo play"] },
  { id: "fantasmagames", title: "Fantasma Games", keywords: ["fantasmagames", "fantasma games", "fantasma"] },
  { id: "habanero", title: "Habanero", keywords: ["habanero", "hb"] },
  { id: "hacksawgaming", title: "Hacksaw Gaming", keywords: ["hacksawgaming", "hacksaw gaming", "hacksaw"] },
  { id: "irondogstudio", title: "Iron Dog Studio", keywords: ["irondogstudio", "iron dog studio", "irondog", "iron dog"] },
  { id: "kalambagames", title: "Kalamba Games", keywords: ["kalambagames", "kalamba games", "kalamba"] },
  { id: "ladyluck", title: "Lady Luck", keywords: ["ladyluck", "lady luck", "ladyluckgames"] },
  { id: "nolimitcity", title: "Nolimit city", keywords: ["nolimitcity", "nolimit city", "nolimit"] },
  { id: "omigaming", title: "OMI Gaming", keywords: ["omigaming", "omi gaming", "omi"] },
  { id: "onetouch", title: "OneTouch", keywords: ["onetouch", "one touch"] },
  { id: "playpearls", title: "PlayPearls", keywords: ["playpearls", "play pearls"] },
  { id: "pushgaming", title: "Push Gaming", keywords: ["pushgaming", "push gaming", "push"] },
  { id: "quickspin", title: "Quickspin", keywords: ["quickspin", "quick spin", "qs"] },
  { id: "relaxgaming", title: "Relax Gaming", keywords: ["relaxgaming", "relax gaming", "relax"] },
  { id: "rtgslots", title: "RTG Slots", keywords: ["rtgslots", "rtg slots", "rtg", "realtimegaming"] },
  { id: "spearheadstudios", title: "Spearhead Studios", keywords: ["spearheadstudios", "spearhead studios", "spearhead"] },
  { id: "slotmill", title: "Slotmill", keywords: ["slotmill", "slot mill"] },
  { id: "splitrockgaming", title: "Splitrock Gaming", keywords: ["splitrockgaming", "splitrock gaming", "splitrock"] },
  { id: "thunderkick", title: "Thunderkick", keywords: ["thunderkick", "thunder kick"] },
  { id: "woohoogames", title: "Woohoo Games", keywords: ["woohoogames", "woohoo games", "woohoo"] },
  { id: "yggdrasil", title: "Yggdrasil", keywords: ["yggdrasil"] },
  { id: "virtualgames", title: "Virtual Games", keywords: ["virtualgames", "virtual games", "virtual"] },
  { id: "kingmidas", title: "Kingmidas", keywords: ["kingmidas", "king midas", "midas"] },
  { id: "egt", title: "EGT", keywords: ["egt", "amusnet", "euro games technology"] },
];

// Below line Game Categories matching the screenshot
export const SLOT_CATEGORIES = [
  "Slot Game",
  "Table Game",
  "Fish Game",
  "Crash Game",
];

const cleanStr = (str) =>
  String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

// Match game with selected game_provider
const matchesProvider = (game, provider) => {
  if (!provider) return false;
  const gameProv = cleanStr(game?.game_provider || game?.provider || "");
  const pId = cleanStr(provider.id);
  const pTitle = cleanStr(provider.title);
  const pApi = cleanStr(provider.apiBrandId);

  if (
    gameProv &&
    (gameProv === pId ||
      gameProv === pTitle ||
      (pApi && gameProv === pApi))
  ) {
    return true;
  }

  const altProv = cleanStr(game?.provider_name || game?.brand || "");
  const targetCheck = gameProv || altProv;

  if (targetCheck && provider.keywords) {
    const matched = provider.keywords.some((kw) => {
      const kwClean = cleanStr(kw);
      return (
        targetCheck === kwClean ||
        targetCheck.includes(kwClean) ||
        kwClean.includes(targetCheck)
      );
    });
    if (matched) return true;
  }

  // Fallback: if game_provider is empty but game_category has provider name
  const cat = cleanStr(game?.game_category);
  if (!gameProv && cat && provider.keywords) {
    return provider.keywords.some((kw) => {
      const kwClean = cleanStr(kw);
      return cat === kwClean || cat.includes(kwClean);
    });
  }

  return false;
};

// Match game with selected game_category
const matchesCategory = (game, category) => {
  if (!category) return true;
  const target = cleanStr(category); // "slotgame", "tablegame", "fishgame", "crashgame"
  const cat = cleanStr(game?.game_category || game?.category || "");
  const name = cleanStr(
    game?.game_name || game?.gameName || game?.title || game?.name || ""
  );
  const type = cleanStr(game?.gameType || game?.type || game?.gtype || "");

  // Direct exact match
  if (cat === target) return true;

  if (target === "slotgame") {
    if (
      cat === "slot" ||
      cat === "slots" ||
      cat.includes("slot") ||
      game?.game_slot_status === true ||
      game?.game_slot_status === "true" ||
      game?.game_slot_status === 1
    ) {
      return true;
    }
    // If not matching table, fish, or crash, default to slot game
    const isTable =
      cat.includes("table") ||
      cat.includes("board") ||
      type.includes("table") ||
      name.includes("roulette") ||
      name.includes("blackjack") ||
      name.includes("baccarat") ||
      name.includes("poker");
    const isFish =
      cat.includes("fish") ||
      type.includes("fish") ||
      name.includes("fish") ||
      name.includes("fishing");
    const isCrash =
      cat.includes("crash") ||
      type.includes("crash") ||
      name.includes("crash") ||
      name.includes("aviator") ||
      name.includes("fly") ||
      name.includes("mines");

    return !isTable && !isFish && !isCrash;
  }

  if (target === "tablegame") {
    return (
      cat === "table" ||
      cat === "tables" ||
      cat.includes("table") ||
      cat.includes("board") ||
      cat.includes("card") ||
      type.includes("table") ||
      type.includes("card") ||
      name.includes("roulette") ||
      name.includes("blackjack") ||
      name.includes("baccarat") ||
      name.includes("poker") ||
      name.includes("teenpatti") ||
      name.includes("sicbo") ||
      name.includes("dragon") ||
      name.includes("andar")
    );
  }

  if (target === "fishgame") {
    return (
      cat === "fish" ||
      cat.includes("fish") ||
      cat.includes("fishing") ||
      type.includes("fish") ||
      name.includes("fish") ||
      name.includes("fishing") ||
      name.includes("hunter") ||
      name.includes("ocean")
    );
  }

  if (target === "crashgame") {
    return (
      cat === "crash" ||
      cat.includes("crash") ||
      cat.includes("instant") ||
      type.includes("crash") ||
      name.includes("crash") ||
      name.includes("aviator") ||
      name.includes("fly") ||
      name.includes("rocket") ||
      name.includes("spaceman") ||
      name.includes("mines")
    );
  }

  return cat.includes(target);
};

// Helper to resolve image URL with proper fallbacks
const getGameImage = (game) => {
  const rawImage =
    game?.game_image ||
    game?.image ||
    game?.icon ||
    game?.imgUrl ||
    game?.imgpath ||
    game?.banner ||
    game?.img ||
    game?.thumbnail ||
    game?.gameIcon ||
    game?.url_thumb;

  if (!rawImage) return null;
  if (
    rawImage.startsWith("http://") ||
    rawImage.startsWith("https://") ||
    rawImage.startsWith("data:")
  ) {
    return rawImage;
  }
  if (game?.imgpath && !game?.image && !game?.imgUrl && !game?.game_image) {
    return `/casino-icons/lc/${game.imgpath}`;
  }
  const cleanStorageUrl = (STORAGE_URL || "").replace(/\/+$/, "");
  const cleanImagePath = String(rawImage).replace(/^\/+/, "");
  return `${cleanStorageUrl}/${cleanImagePath}`;
};

export default function SlotListPage() {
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

  const [selectedBrandId, setSelectedBrandId] = useState(brandId || "jili");
  const [activeCategory, setActiveCategory] = useState("Slot Game");
  const [settingsGames, setSettingsGames] = useState([]);
  const [apiBrands, setApiBrands] = useState([]);
  const [softapiGames, setSoftapiGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(false);

  // Live game launch state
  const [liveGameUrl, setLiveGameUrl] = useState(null);
  const [liveGameName, setLiveGameName] = useState("");
  const [showLiveGame, setShowLiveGame] = useState(false);
  const [launchingGameId, setLaunchingGameId] = useState(null);

  const brandsTrackRef = useRef(null);

  // Sync selectedBrandId when route param changes
  useEffect(() => {
    if (brandId) {
      setSelectedBrandId(brandId);
    }
  }, [brandId]);

  // 1. Fetch getSettingGameList on mount (master game list)
  useEffect(() => {
    let isMounted = true;
    const fetchSettingsGames = async () => {
      try {
        setLoadingGames(true);
        const res = await getSettingGameList();
        if (!isMounted) return;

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
          if (status !== undefined && status !== null && status !== "") {
            const sStr = String(status).toLowerCase().trim();
            return sStr === "active" || sStr === "true" || status === true || status === 1;
          }
          return true;
        });

        setSettingsGames(activeList);
      } catch (err) {
        console.error("Error fetching getSettingGameList in Slot Games:", err);
      } finally {
        if (isMounted) setLoadingGames(false);
      }
    };

    fetchSettingsGames();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch softapi brands on mount for API brand ID mapping
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res = await getSoftapiBrands();
        const brandList = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : [];
        setApiBrands(brandList);
      } catch (err) {
        console.error("Error fetching softapi brands in Slot Games:", err);
      }
    };
    fetchBrands();
  }, []);

  // Map the 33 screenshot providers to API brand IDs
  const mappedBrands = useMemo(() => {
    return SLOT_PROVIDERS.map((item) => {
      const match = apiBrands.find((b) => {
        const title = (b?.brandTitle || b?.title || b?.name || b?.code || "").toLowerCase();
        const idStr = String(b?._id || b?.id || "").toLowerCase();
        return (
          idStr === item.id ||
          item.keywords.some((kw) => title.includes(kw) || idStr.includes(kw))
        );
      });
      return {
        ...item,
        apiBrandId: match ? String(match._id || match.id) : null,
      };
    });
  }, [apiBrands]);

  // Filter providers to only those that have matching games in getSettingGameList
  const visibleBrands = useMemo(() => {
    if (settingsGames.length > 0) {
      return mappedBrands.filter((brand) =>
        settingsGames.some((g) => matchesProvider(g, brand))
      );
    }
    return loadingGames ? [] : mappedBrands;
  }, [mappedBrands, settingsGames, loadingGames]);

  // Determine current active brand item
  const currentBrand = useMemo(() => {
    const list = visibleBrands.length > 0 ? visibleBrands : mappedBrands;
    const targetClean = cleanStr(selectedBrandId);
    return (
      list.find((b) => {
        const bIdClean = cleanStr(b.id);
        const bTitleClean = cleanStr(b.title);
        const bApiClean = cleanStr(b.apiBrandId);
        return (
          bIdClean === targetClean ||
          bTitleClean === targetClean ||
          (bApiClean && bApiClean === targetClean)
        );
      }) || list[0]
    );
  }, [selectedBrandId, visibleBrands, mappedBrands]);

  // Sync selectedBrandId to first available brand if current brand has no games
  useEffect(() => {
    if (visibleBrands && visibleBrands.length > 0) {
      const targetClean = cleanStr(selectedBrandId);
      const matched = visibleBrands.find((b) => {
        const bIdClean = cleanStr(b.id);
        const bTitleClean = cleanStr(b.title);
        const bApiClean = cleanStr(b.apiBrandId);
        return (
          bIdClean === targetClean ||
          bTitleClean === targetClean ||
          (bApiClean && bApiClean === targetClean)
        );
      });

      if (!matched) {
        setSelectedBrandId(visibleBrands[0].id);
        navigate(`/slot-list/${visibleBrands[0].id}`, { replace: true });
      }
    }
  }, [visibleBrands, selectedBrandId, navigate]);

  // 3. Fetch softapi games as secondary fallback when brand has apiBrandId
  useEffect(() => {
    const targetId = currentBrand?.apiBrandId || currentBrand?.id;
    if (!targetId) {
      setSoftapiGames([]);
      setLoadingGames(false);
      return;
    }

    let isMounted = true;
    const fetchSoftapiGames = async () => {
      try {
        setLoadingGames(true);
        setSoftapiGames([]); // Clear old games immediately on provider change
        const res = await getSoftapiGames(targetId);
        if (!isMounted) return;

        let gameList = [];
        if (Array.isArray(res?.data?.games)) {
          gameList = res.data.games;
        } else if (Array.isArray(res?.data?.data?.games)) {
          gameList = res.data.data.games;
        } else if (Array.isArray(res?.data?.data)) {
          gameList = res.data.data;
        } else if (Array.isArray(res?.data?.result)) {
          gameList = res.data.result;
        } else if (Array.isArray(res?.data)) {
          gameList = res.data;
        } else if (Array.isArray(res)) {
          gameList = res;
        }

        setSoftapiGames(Array.isArray(gameList) ? gameList : []);
      } catch (err) {
        if (!isMounted) return;
        setSoftapiGames([]);
      } finally {
        if (isMounted) {
          setLoadingGames(false);
        }
      }
    };

    fetchSoftapiGames();
    return () => {
      isMounted = false;
    };
  }, [currentBrand]);

  // Auto-switch to "Slot Game" category if current provider has games there but none in activeCategory
  useEffect(() => {
    if (!currentBrand) return;

    const hasMatches =
      settingsGames.some(
        (g) => matchesProvider(g, currentBrand) && matchesCategory(g, activeCategory)
      ) ||
      softapiGames.some((g) => matchesCategory(g, activeCategory));

    if (!hasMatches) {
      const hasSlotMatches =
        settingsGames.some(
          (g) => matchesProvider(g, currentBrand) && matchesCategory(g, "Slot Game")
        ) || softapiGames.length > 0;

      if (hasSlotMatches && activeCategory !== "Slot Game") {
        setActiveCategory("Slot Game");
      }
    }
  }, [currentBrand, settingsGames, softapiGames, activeCategory]);

  // Brand click handler
  const handleBrandSelect = (brand) => {
    const targetId = brand.id;
    setSelectedBrandId(targetId);
    setSoftapiGames([]); // Clear old games immediately on click
    setLoadingGames(true);
    navigate(`/slot-list/${targetId}`, { replace: true });
  };

  // Horizontal scroll handler for providers bar
  const scrollBrands = (direction) => {
    if (brandsTrackRef.current) {
      const trackWidth = brandsTrackRef.current.clientWidth;
      const scrollAmount = direction === "left" ? -trackWidth * 0.75 : trackWidth * 0.75;
      brandsTrackRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  // Filter games based on selected provider and active category
  const displayedGames = useMemo(() => {
    // 1. Primary data source: settingsGames filtered by game_provider AND game_category
    if (settingsGames.length > 0) {
      const providerCategoryMatches = settingsGames.filter(
        (g) => matchesProvider(g, currentBrand) && matchesCategory(g, activeCategory)
      );

      if (providerCategoryMatches.length > 0) {
        return providerCategoryMatches;
      }

      // If activeCategory is "Slot Game" and no specific category match was found,
      // show provider's games from settingsGames
      const providerMatches = settingsGames.filter((g) => matchesProvider(g, currentBrand));
      if (providerMatches.length > 0 && activeCategory === "Slot Game") {
        return providerMatches;
      }
    }

    // 2. Secondary fallback: softapiGames for this brand
    if (softapiGames.length > 0) {
      const softCategoryMatches = softapiGames.filter((g) =>
        matchesCategory(g, activeCategory)
      );
      if (softCategoryMatches.length > 0) {
        return softCategoryMatches;
      }
      if (activeCategory === "Slot Game") {
        return softapiGames;
      }
    }

    // 3. Fallback: if settingsGames has games matching this category across all slot providers
    if (settingsGames.length > 0 && !currentBrand) {
      return settingsGames.filter((g) => matchesCategory(g, activeCategory));
    }

    return [];
  }, [settingsGames, softapiGames, currentBrand, activeCategory]);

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
      game?.gameId ||
      game?.game_uid ||
      game?._id ||
      game?.id;
    const gameName =
      game?.game_name ||
      game?.gameName ||
      game?.title ||
      game?.gname ||
      game?.name ||
      "Slot Game";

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
      console.error("Error launching game:", err);
      showToast.error(err?.message || "Error launching game.");
    } finally {
      setLaunchingGameId(null);
    }
  };

  return (
    <div className="slot-page">
      <MenuTabs />
      <div className="slot-page-main">
        {/* Top Game Providers Scrollable Bar (Jili to EGT) */}
        <div className="brands-header-bar">
          <button
            className="brands-scroll-btn left"
            onClick={() => scrollBrands("left")}
            title="Previous providers"
            type="button"
          >
            <i className="fas fa-chevron-left" />
          </button>

          <div className="brands-track" ref={brandsTrackRef}>
            {(visibleBrands.length > 0 ? visibleBrands : (loadingGames ? [] : mappedBrands)).map((brand) => {
              const isActive =
                String(brand.id).toLowerCase() === String(currentBrand?.id).toLowerCase() ||
                String(brand.title).toLowerCase() === String(currentBrand?.title).toLowerCase() ||
                (brand.apiBrandId && String(brand.apiBrandId) === String(currentBrand?.apiBrandId));

              return (
                <button
                  key={brand.id}
                  type="button"
                  className={`brand-tab-btn ${isActive ? "active" : ""}`}
                  onClick={() => handleBrandSelect(brand)}
                  title={brand.title}
                >
                  <span>{brand.title}</span>
                </button>
              );
            })}
          </div>

          <button
            className="brands-scroll-btn right"
            onClick={() => scrollBrands("right")}
            title="Next providers"
            type="button"
          >
            <i className="fas fa-chevron-right" />
          </button>
        </div>

        {/* Below Line Game Category Tabs (Slot Game, Table Game, Fish Game, Crash Game) */}
        <div className="slot-category-bar">
          {SLOT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`slot-category-tab ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Live Game Iframe Viewer */}
        {showLiveGame && liveGameUrl && (
          <div className="slot-live-tv-container">
            <div className="slot-live-tv-header">
              <span>Live Game : {liveGameName}</span>
              <button
                className="slot-live-tv-close"
                onClick={() => setShowLiveGame(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <div className="slot-live-tv-iframe-box">
              <iframe
                src={liveGameUrl}
                title={liveGameName}
                allow="autoplay; fullscreen"
              />
            </div>
          </div>
        )}

        {/* Games Grid (6-7 image cards across) */}
        <div className="slot-games-wrapper">
          {loadingGames && displayedGames.length === 0 ? (
            <div className="text-center w-100 py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : displayedGames.length > 0 ? (
            <div className="slot-games-grid">
              {displayedGames.map((game, index) => {
                const imgUrl = getGameImage(game);
                const gameName =
                  game?.game_name ||
                  game?.gameName ||
                  game?.title ||
                  game?.gname ||
                  game?.name ||
                  "Game";
                const gameId =
                  game?.game_identifier ||
                  game?.gameId ||
                  game?.game_uid ||
                  game?._id ||
                  game?.id;

                return (
                  <div
                    key={gameId || index}
                    className="slot-game-card"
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
                    {launchingGameId === gameId && (
                      <div className="slot-game-loading-overlay">
                        <div className="spinner-border spinner-border-sm text-light" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </div>
                    )}

                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={gameName}
                        className="slot-game-image"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                          const fallback = e.currentTarget.nextElementSibling;
                          if (fallback) fallback.style.display = "flex";
                        }}
                      />
                    ) : null}

                    <div
                      className="slot-game-card-fallback"
                      style={{ display: imgUrl ? "none" : "flex" }}
                    >
                      <i className="fas fa-gamepad" />
                      <span>{gameName}</span>
                    </div>

                    <div className="slot-game-overlay-title">
                      {gameName}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center w-100 py-5 text-white">
              No games found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
