"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./live-casino-list.css";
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

// Level-1 Brand Tabs matching the screenshot
const LIVE_CASINO_BRANDS = [
  {
    id: "creedroomz",
    title: "Creedroomz",
    brandCode: "bc",
    defaultBrandId: "24",
    keywords: ["creedroomz", "creed", "bc", "betconstruct"],
  },
  {
    id: "evolution",
    title: "Evolution",
    brandCode: "evo",
    defaultBrandId: "evo",
    keywords: ["evolution", "evo"],
  },
  {
    id: "ezugi",
    title: "EZUGI",
    brandCode: "ezugi",
    defaultBrandId: "ezugi",
    keywords: ["ezugi"],
  },
  {
    id: "cockfight",
    title: "CockFight",
    brandCode: "cockfight",
    defaultBrandId: "cockfight",
    keywords: ["cockfight", "cock fight", "cock"],
  },
  {
    id: "redcarat",
    title: "Red Carat",
    brandCode: "redcarat",
    defaultBrandId: "redcarat",
    keywords: ["red carat", "redcarat"],
  },
  {
    id: "jacktop",
    title: "Jacktop",
    brandCode: "jacktop",
    defaultBrandId: "jacktop",
    keywords: ["jacktop", "jack top"],
  },
  {
    id: "holi",
    title: "Holi",
    brandCode: "holi",
    defaultBrandId: "holi",
    keywords: ["holi"],
  },
];

// Level-2 Sub-Tabs matching the screenshot
const LIVE_CASINO_SUB_TABS = [
  { id: "roulette", name: "Roulette" },
  { id: "blackjack", name: "Blackjack" },
  { id: "baccarat", name: "Baccarat" },
  { id: "poker", name: "Poker" },
  { id: "keno", name: "Keno" },
  { id: "gameshow", name: "Game Show" },
  { id: "other", name: "Other" },
];

/* DUMMY_OLD_START
  // Row 1
  {
    gameId: "cr_kickoff_roulette",
    gameName: "Kickoff Roulette",
    title: "KICKOFF ROULETTE",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette11.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/kickoff_roulette.jpg",
  },
  {
    gameId: "cr_swift_roulette",
    gameName: "Swift Roulette 8 In One",
    title: "SWIFT ROULETTE 8 IN ONE",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette12.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/swift_roulette.jpg",
  },
  {
    gameId: "cr_roulette_a",
    gameName: "Roulette A",
    title: "ROULETTE A",
    category: "roulette",
    imgpath: "roulette13.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_a.jpg",
  },
  {
    gameId: "cr_roulette_auto",
    gameName: "Roulette Auto",
    title: "ROULETTE AUTO",
    category: "roulette",
    imgpath: "ourroullete.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_auto.jpg",
  },
  {
    gameId: "cr_roulette_auto_speed",
    gameName: "Roulette Auto Speed",
    title: "ROULETTE AUTO SPEED",
    category: "roulette",
    imgpath: "roulette12.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_auto_speed.jpg",
  },
  {
    gameId: "cr_roulette_classic_1",
    gameName: "Roulette",
    title: "ROULETTE",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette11.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_classic_1.jpg",
  },
  {
    gameId: "cr_roulette_classic_2",
    gameName: "Roulette",
    title: "ROULETTE",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette13.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_classic_2.jpg",
  },

  // Row 2
  {
    gameId: "cr_roulette_classic_3",
    gameName: "Roulette",
    title: "ROULETTE",
    category: "roulette",
    titleColor: "gold",
    imgpath: "ourroullete.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_classic_3.jpg",
  },
  {
    gameId: "cr_roulette_classic_4",
    gameName: "Roulette",
    title: "ROULETTE",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette12.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_classic_4.jpg",
  },
  {
    gameId: "cr_roulette_ftv",
    gameName: "Roulette FTV",
    title: "ROULETTE FTV",
    category: "roulette",
    imgpath: "roulette11.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_ftv.jpg",
  },
  {
    gameId: "cr_roulette_popok",
    gameName: "Roulette Popok",
    title: "ROULETTE POPOK",
    category: "roulette",
    imgpath: "roulette13.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_popok.jpg",
  },
  {
    gameId: "cr_roulette_vision_a",
    gameName: "Roulette Vision A",
    title: "ROULETTE VISION A",
    category: "roulette",
    imgpath: "ourroullete.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_vision_a.jpg",
  },
  {
    gameId: "cr_roulette_vision_vip",
    gameName: "Roulette Vision VIP",
    title: "ROULETTE VISION VIP",
    category: "roulette",
    titleColor: "green",
    imgpath: "roulette12.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_vision_vip.jpg",
  },
  {
    gameId: "cr_roulette_classic_5",
    gameName: "Roulette",
    title: "ROULETTE",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette11.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_classic_5.jpg",
  },

  // Row 3
  {
    gameId: "cr_roulette_felt",
    gameName: "Roulette",
    title: "ROULETTE",
    category: "roulette",
    titleColor: "gold",
    imgpath: "ourroullete.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_felt.jpg",
  },
  {
    gameId: "cr_roulette_a_aurum",
    gameName: "Roulette A Aurum",
    title: "ROULETTE A AURUM",
    category: "roulette",
    titleColor: "gold",
    flag: "🇦🇲",
    imgpath: "roulette13.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_a_aurum.jpg",
  },
  {
    gameId: "cr_roulette_auto_aurum",
    gameName: "Roulette Auto Aurum",
    title: "ROULETTE AUTO AURUM",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette12.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_auto_aurum.jpg",
  },
  {
    gameId: "cr_roulette_b_aurum",
    gameName: "Roulette B Aurum",
    title: "ROULETTE B AURUM",
    category: "roulette",
    titleColor: "gold",
    flag: "🇦🇲",
    imgpath: "roulette11.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_b_aurum.jpg",
  },
  {
    gameId: "cr_roulette_c_aurum",
    gameName: "Roulette C Aurum",
    title: "ROULETTE C AURUM",
    category: "roulette",
    titleColor: "gold",
    flag: "🇹🇷",
    imgpath: "ourroullete.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_c_aurum.jpg",
  },
  {
    gameId: "cr_roulette_d_aurum",
    gameName: "Roulette D Aurum",
    title: "ROULETTE D AURUM",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette13.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_d_aurum.jpg",
  },
  {
    gameId: "cr_roulette_f_aurum",
    gameName: "Roulette F Aurum",
    title: "ROULETTE F AURUM",
    category: "roulette",
    titleColor: "gold",
    flag: "🇦🇪",
    imgpath: "roulette12.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_f_aurum.jpg",
  },

  // Row 4
  {
    gameId: "cr_roulette_ftv_aurum",
    gameName: "Roulette FTV Aurum",
    title: "ROULETTE FTV AURUM",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette11.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_ftv_aurum.jpg",
  },
  {
    gameId: "cr_roulette_popok_aurum",
    gameName: "Roulette Popok Aurum",
    title: "ROULETTE POPOK AURUM",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette13.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_popok_aurum.jpg",
  },
  {
    gameId: "cr_roulette_aurum_1",
    gameName: "Roulette Aurum",
    title: "ROULETTE AURUM",
    category: "roulette",
    titleColor: "gold",
    imgpath: "ourroullete.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_aurum_1.jpg",
  },
  {
    gameId: "cr_roulette_vision_a_aurum",
    gameName: "Roulette Vision A Aurum",
    title: "ROULETTE VISION A AURUM",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette12.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_vision_a_aurum.jpg",
  },
  {
    gameId: "cr_roulette_vip_aurum",
    gameName: "Roulette VIP Aurum",
    title: "ROULETTE VIP AURUM",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette11.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_vip_aurum.jpg",
  },
  {
    gameId: "cr_roulette_aurum_2",
    gameName: "Roulette Aurum",
    title: "ROULETTE AURUM",
    category: "roulette",
    titleColor: "gold",
    imgpath: "roulette13.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_aurum_2.jpg",
  },
  {
    gameId: "cr_roulette_brasileira_aurum",
    gameName: "Roulette Brasileira Aurum",
    title: "ROULETTE BRASILEIRA AURUM",
    category: "roulette",
    titleColor: "gold",
    flag: "🇧🇷",
    imgpath: "ourroullete.jpg",
    imgUrl: "https://nd.sprintstaticdata.com/casino-icons/creedroomz/roulette_brasileira_aurum.jpg",
  DUMMY_OLD_END */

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
  const pCode = cleanStr(provider.brandCode);
  const pDefaultId = cleanStr(provider.defaultBrandId);
  const pApiBrandId = cleanStr(provider.apiBrandId);

  if (
    gameProv &&
    (gameProv === pId ||
      gameProv === pTitle ||
      gameProv === pCode ||
      gameProv === pDefaultId ||
      gameProv === pApiBrandId)
  ) {
    return true;
  }

  const altProv = cleanStr(game?.provider_name || game?.brand || "");
  const targetCheck = gameProv || altProv;

  if (targetCheck && provider.keywords) {
    return provider.keywords.some((kw) => {
      const kwClean = cleanStr(kw);
      return targetCheck === kwClean || targetCheck.includes(kwClean) || kwClean.includes(targetCheck);
    });
  }

  return false;
};

// Match game with selected game_category (and fallback to name/type)
const matchesCategory = (game, subTabId) => {
  if (!subTabId) return true;

  const cat = cleanStr(game?.game_category || game?.category || "");
  const name = cleanStr(game?.game_name || game?.gameName || game?.gname || game?.name || game?.title || "");
  const type = cleanStr(game?.gameType || game?.type || "");
  const gmid = cleanStr(game?.game_identifier || game?.gameId || game?.game_uid || game?._id || "");

  const isMatch = (term) => {
    const tClean = cleanStr(term);
    return cat.includes(tClean) || name.includes(tClean) || type.includes(tClean) || gmid.includes(tClean);
  };

  switch (subTabId) {
    case "roulette":
      return cat === "roulette" || isMatch("roulette") || isMatch("roleta");
    case "blackjack":
      return cat === "blackjack" || isMatch("blackjack") || isMatch("black jack") || type.includes("bj");
    case "baccarat":
      return cat === "baccarat" || isMatch("baccarat") || isMatch("bacarat") || isMatch("dragontiger") || isMatch("dt");
    case "poker":
      return cat === "poker" || isMatch("poker") || isMatch("holdem") || isMatch("teenpatti");
    case "keno":
      return cat === "keno" || isMatch("keno");
    case "gameshow":
      return (
        cat === "gameshow" ||
        cat === "gameshows" ||
        cat.includes("gameshow") ||
        cat.includes("show") ||
        isMatch("gameshow") ||
        isMatch("show") ||
        isMatch("wheel") ||
        isMatch("crazy") ||
        isMatch("monopoly") ||
        isMatch("mega") ||
        isMatch("dream") ||
        isMatch("cashorcrash") ||
        isMatch("sweetbonanza")
      );
    case "other":
      return (
        !matchesCategory(game, "roulette") &&
        !matchesCategory(game, "blackjack") &&
        !matchesCategory(game, "baccarat") &&
        !matchesCategory(game, "poker") &&
        !matchesCategory(game, "keno") &&
        !matchesCategory(game, "gameshow")
      );
    default:
      return true;
  }
};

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
  if (rawImage.startsWith("http://") || rawImage.startsWith("https://") || rawImage.startsWith("data:")) {
    return rawImage;
  }
  if (game?.imgpath && !game?.image && !game?.imgUrl && !game?.game_image) {
    return `/casino-icons/lc/${game.imgpath}`;
  }
  const cleanStorageUrl = (STORAGE_URL || "").replace(/\/+$/, "");
  const cleanImagePath = String(rawImage).replace(/^\/+/, "");
  return `${cleanStorageUrl}/${cleanImagePath}`;
};

export default function LiveCasinoListPage() {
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

  const [apiBrands, setApiBrands] = useState([]);
  const [activeBrandId, setActiveBrandId] = useState(brandId || "24");
  const [activeSubTab, setActiveSubTab] = useState("roulette");
  const [settingsLiveGames, setSettingsLiveGames] = useState([]);
  const [games, setGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(false);

  // Sync activeBrandId when route param changes
  useEffect(() => {
    if (brandId) {
      setActiveBrandId(brandId);
    }
  }, [brandId]);

  // Live game launch state (iframe overlay)
  const [liveGameUrl, setLiveGameUrl] = useState(null);
  const [liveGameName, setLiveGameName] = useState("");
  const [showLiveGame, setShowLiveGame] = useState(false);
  const [launchingGameId, setLaunchingGameId] = useState(null);

  // 1. Fetch getSettingsGameList on mount
  useEffect(() => {
    let isMounted = true;
    const fetchSettingsLive = async () => {
      try {
        setLoadingGames(true);
        const res = await getSettingsGameList();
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

        setSettingsLiveGames(activeList);
      } catch (err) {
        console.error("Error fetching getSettingsGameList in Live Casino:", err);
      } finally {
        if (isMounted) setLoadingGames(false);
      }
    };

    fetchSettingsLive();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch softapi brands on mount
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
        console.error("Error fetching softapi brands in Live Casino:", err);
      }
    };
    fetchBrands();
  }, []);

  // Map the 7 predefined Live Casino brands strictly till Holi
  const mappedBrands = useMemo(() => {
    return LIVE_CASINO_BRANDS.map((item) => {
      const match = apiBrands.find((b) => {
        const title = (b?.brandTitle || b?.title || b?.name || b?.code || "").toLowerCase();
        const idStr = String(b?._id || b?.id || "").toLowerCase();
        return (
          idStr === item.defaultBrandId ||
          item.keywords.some((kw) => title.includes(kw) || idStr.includes(kw))
        );
      });
      return {
        ...item,
        apiBrandId: match ? String(match._id || match.id) : item.defaultBrandId,
      };
    });
  }, [apiBrands]);

  // Filter providers to only those that have games in getSettingsGameList
  const visibleBrands = useMemo(() => {
    if (settingsLiveGames.length > 0) {
      return mappedBrands.filter((brand) =>
        settingsLiveGames.some((g) => matchesProvider(g, brand))
      );
    }
    return loadingGames ? [] : mappedBrands;
  }, [mappedBrands, settingsLiveGames, loadingGames]);

  // Determine current active brand item
  const currentBrand = useMemo(() => {
    const list = visibleBrands.length > 0 ? visibleBrands : mappedBrands;
    return (
      list.find(
        (b) =>
          String(b.id).toLowerCase() === String(activeBrandId).toLowerCase() ||
          String(b.apiBrandId).toLowerCase() === String(activeBrandId).toLowerCase() ||
          String(b.defaultBrandId).toLowerCase() === String(activeBrandId).toLowerCase()
      ) || list[0]
    );
  }, [activeBrandId, visibleBrands, mappedBrands]);

  // Sync activeBrandId to first available brand if current brand has no games
  useEffect(() => {
    if (visibleBrands && visibleBrands.length > 0) {
      const matched = visibleBrands.find(
        (b) =>
          String(b.id).toLowerCase() === String(activeBrandId).toLowerCase() ||
          String(b.apiBrandId).toLowerCase() === String(activeBrandId).toLowerCase() ||
          String(b.defaultBrandId).toLowerCase() === String(activeBrandId).toLowerCase()
      );
      if (!matched) {
        const firstId = visibleBrands[0].id || visibleBrands[0].defaultBrandId;
        setActiveBrandId(firstId);
        navigate(`/live-casino-list/CS/${firstId}`, { replace: true });
      }
    }
  }, [visibleBrands, activeBrandId, navigate]);

  // 3. Fetch games when currentBrand changes
  useEffect(() => {
    if (!currentBrand) return;

    let isMounted = true;
    const fetchGames = async () => {
      try {
        setLoadingGames(true);
        setGames([]); // Clear previous provider games immediately
        const targetId = currentBrand.apiBrandId || currentBrand.defaultBrandId || currentBrand.id;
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

        setGames(Array.isArray(gameList) ? gameList : []);
      } catch (err) {
        if (!isMounted) return;
        console.error("Error fetching games for live casino brand:", err);
        setGames([]);
      } finally {
        if (isMounted) {
          setLoadingGames(false);
        }
      }
    };

    fetchGames();
    return () => {
      isMounted = false;
    };
  }, [currentBrand]);

  // Auto-switch sub-tab if current brand has no games in current subTab
  useEffect(() => {
    if (!currentBrand) return;

    const currentMatches =
      settingsLiveGames.some(
        (g) => matchesProvider(g, currentBrand) && matchesCategory(g, activeSubTab)
      ) || games.some((g) => matchesCategory(g, activeSubTab));

    if (!currentMatches) {
      for (const tab of LIVE_CASINO_SUB_TABS) {
        const hasMatch =
          settingsLiveGames.some(
            (g) => matchesProvider(g, currentBrand) && matchesCategory(g, tab.id)
          ) || games.some((g) => matchesCategory(g, tab.id));
        if (hasMatch) {
          setActiveSubTab(tab.id);
          break;
        }
      }
    }
  }, [currentBrand, settingsLiveGames, games, activeSubTab]);

  // Brand click handler
  const handleBrandClick = (brand) => {
    const targetId = brand.id || brand.defaultBrandId || brand.apiBrandId;
    setActiveBrandId(targetId);
    setGames([]); // Clear old games immediately on click
    setLoadingGames(true);
    navigate(`/live-casino-list/CS/${targetId}`, { replace: true });
  };

  // Sub-tab click handler
  const handleSubTabClick = (subTabId) => {
    setActiveSubTab(subTabId);
  };

  // Filter games based on active game_provider (top bar: Creedroomz to Holi) and game_category (bottom bar: Roulette to Other)
  const displayedGames = useMemo(() => {
    // 1. Primary data source: settingsLiveGames filtered strictly for THIS provider
    if (settingsLiveGames.length > 0) {
      const brandCategoryMatches = settingsLiveGames.filter(
        (g) => matchesProvider(g, currentBrand) && matchesCategory(g, activeSubTab)
      );

      if (brandCategoryMatches.length > 0) return brandCategoryMatches;
    }

    // 2. Secondary data source: softapi games for THIS brand
    if (games.length > 0) {
      const apiFiltered = games.filter((g) => matchesCategory(g, activeSubTab));
      if (apiFiltered.length > 0) return apiFiltered;

      // If activeSubTab is "other" and no specific category matches, return all softapi games for this brand
      if (activeSubTab === "other") return games;
    }

    return [];
  }, [settingsLiveGames, games, activeSubTab, currentBrand]);

  // Find which categories have games for the currently selected brand
  const availableCategoriesForBrand = useMemo(() => {
    if (displayedGames.length > 0 || settingsLiveGames.length === 0 || !currentBrand) return [];

    const brandGames = settingsLiveGames.filter((g) => matchesProvider(g, currentBrand));
    if (brandGames.length === 0) return [];

    const catsWithGames = [];
    LIVE_CASINO_SUB_TABS.forEach((tab) => {
      const cnt = brandGames.filter((g) => matchesCategory(g, tab.id)).length;
      if (cnt > 0) {
        catsWithGames.push({ ...tab, count: cnt });
      }
    });

    return catsWithGames;
  }, [displayedGames.length, settingsLiveGames, currentBrand]);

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
      "Live Casino";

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
      console.error("Error launching live casino game:", err);
      showToast.error(err?.message || "Error launching game.");
    } finally {
      setLaunchingGameId(null);
    }
  };

  return (
    <div className="live-casino-page">
      <MenuTabs />
      <div className="live-casino-container">
        {/* Level-1 Brand Bar: Creedroomz, Evolution, EZUGI, CockFight, Red Carat, Jacktop, Holi */}
        <div className="live-casino-brands-bar">
          {(visibleBrands.length > 0 ? visibleBrands : (loadingGames ? [] : mappedBrands)).map((brand) => {
            const isActive = currentBrand?.id === brand.id;
            return (
              <button
                key={brand.id}
                type="button"
                className={`live-casino-brand-tab ${isActive ? "active" : ""}`}
                onClick={() => handleBrandClick(brand)}
              >
                <span>{brand.title}</span>
              </button>
            );
          })}
        </div>

        {/* Level-2 Sub-Tabs Bar: Roulette, Blackjack, Baccarat, Poker, Keno, Game Show, Other */}
        <div className="live-casino-subtabs-bar">
          {LIVE_CASINO_SUB_TABS.map((tab) => {
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`live-casino-subtab ${isActive ? "active" : ""}`}
                onClick={() => handleSubTabClick(tab.id)}
              >
                <span>{tab.name}</span>
              </button>
            );
          })}
        </div>

        {/* Live Game Iframe Viewer */}
        {showLiveGame && liveGameUrl && (
          <div className="live-casino-tv-container">
            <div className="live-casino-tv-header">
              <span>Live Game : {liveGameName}</span>
              <button
                className="live-casino-tv-close"
                onClick={() => setShowLiveGame(false)}
                type="button"
              >
                ×
              </button>
            </div>
            <div className="live-casino-tv-iframe-box">
              <iframe
                src={liveGameUrl}
                title={liveGameName}
                allow="autoplay; fullscreen"
              />
            </div>
          </div>
        )}

        {/* 7-Column Games Grid matching the screenshot */}
        <div className="live-casino-games-container">
          {loadingGames && games.length === 0 ? (
            <div className="text-center w-100 py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : displayedGames.length > 0 ? (
            <div className="live-casino-games-grid">
              {displayedGames.map((game, index) => {
                const imgUrl = getGameImage(game);
                const gameName =
                  game?.game_name ||
                  game?.title ||
                  game?.gameName ||
                  game?.gname ||
                  game?.name ||
                  "Game";
                const gameId =
                  game?.game_identifier ||
                  game?.gameId ||
                  game?.game_uid ||
                  game?._id ||
                  game?.id;
                const titleColor = game?.titleColor || "";
                const flag = game?.flag || null;

                return (
                  <div
                    key={gameId || index}
                    className="live-casino-card"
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
                      <div className="live-casino-loading-overlay">
                        <div className="spinner-border spinner-border-sm text-light" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                      </div>
                    )}

                    {/* Top-left Provider watermark */}
                    <div className="live-casino-card-watermark">
                      {game?.game_provider || currentBrand?.title || ""}
                    </div>

                    {/* Top-right flag badge */}
                    {flag && <div className="live-casino-card-flag">{flag}</div>}

                    {/* Card Image */}
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={gameName}
                        className="live-casino-card-img"
                        loading="lazy"
                        onError={(e) => {
                          const currentSrc = e.currentTarget.src || "";
                          if (!currentSrc.includes("sitethemedata.com")) {
                            const filename = currentSrc.split("/").pop();
                            if (filename) {
                              e.currentTarget.src = `https://sitethemedata.com/casino_icons/other/${filename}`;
                            }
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
                      className="live-casino-card-fallback"
                      style={{ display: imgUrl ? "none" : "flex" }}
                    >
                      <i className="fas fa-gem" />
                      <span>{gameName}</span>
                    </div>

                    {/* Bottom Title Bar matching screenshot styling */}
                    <div className={`live-casino-card-title ${titleColor}`}>
                      {gameName}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center w-100 py-5 text-white">
              <div className="mb-2" style={{ fontSize: "16px", fontWeight: "600" }}>
                No {LIVE_CASINO_SUB_TABS.find((t) => t.id === activeSubTab)?.name || "games"} found under {currentBrand?.title || "selected provider"}.
              </div>

              {/* If this provider has games in other categories */}
              {availableCategoriesForBrand.length > 0 && (
                <div className="mt-4">
                  <div className="text-muted mb-2" style={{ fontSize: "13.5px", color: "#a0aec0" }}>
                    Other categories available in {currentBrand?.title}:
                  </div>
                  <div className="d-flex flex-wrap justify-content-center gap-2">
                    {availableCategoriesForBrand.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        className="btn btn-sm text-white"
                        style={{
                          backgroundColor: "#173868",
                          border: "1px solid #0963a0",
                          padding: "6px 16px",
                          fontWeight: "600",
                          borderRadius: "4px",
                          cursor: "pointer",
                        }}
                        onClick={() => handleSubTabClick(tab.id)}
                      >
                        View {tab.name} ({tab.count} {tab.count === 1 ? "game" : "games"})
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
