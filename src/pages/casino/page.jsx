"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import "./casino.css";
import VideoStreaming from "@/components/VideoStreaming";
import CasinoHeader from "@/components/CasinoHeader";
import Title from "@/components/Title";
import Remark from "@/components/Remark";
import CasinoLastResults from "@/components/CasinoLastResults";
import CommonTable from "@/components/CommonTable";
import PlaceBetBox from "@/components/PlaceBetBox";
import CommonModal from "@/components/CommonModal";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  casinoBetPlaceRequest,
  checkGameRequest,
  getButtonList,
  getCasinoCard,
  getCasinoGameData,
  getCasinoPlaceBet,
  getCasinoRightSideRules,
  getCasinoRules,
  getCasinoStream,
  getGraphicIv,
  getLastResultData,
  getPlaceBet,
  getSportDetails,
  placeBetRequest,
} from "@/services/dashboard";
import StatisticsBox from "@/components/StatisticsBox";
import { casinoComponentMap } from "@/libs/casinoComponentMap";
import CasinoTitleHeaderMobile from "@/components/CasinoTitleHeaderMobile";
import { showToast } from "@/libs/toast-utilis";
import {
  formatAmount,
  getLocalStorage,
  kbcLabel,
  renderMinMaxBox,
} from "@/libs/utils";
import CasinoBottomResult from "@/components/CasinoBottomResult";
import { lastCasinoResultRequest } from "@/services/layout";
import Scorecard from "@/components/Scorecard";
import DisconnectionModal from "@/components/DisconnectionModal";
import { useUser } from "@/Context/UserProvider";
import { useDomainConfig } from "@/Context/DomainProvider";
import Flip from "@/components/CountdownTimer";
import Worli3TopMarkets from "@/components/Worli3TopMarkets";
import { buildCasinoSpotsData } from "@/libs/casinoExposure";

const CasinoPage = () => {
  const params = useParams();
  const rawId = params?.gameId;
  const id = useMemo(() => {
    if (!rawId) return rawId;
    let lower = String(rawId).toLowerCase();
    if (lower === "vluky7") lower = "vlucky7";
    if (
      lower.startsWith("v") &&
      !casinoComponentMap[rawId] &&
      !casinoComponentMap[lower] &&
      casinoComponentMap[lower.slice(1)]
    ) {
      return lower.slice(1);
    }
    return rawId;
  }, [rawId]);

  const isVirtualCasino = useMemo(() => {
    if (!rawId) return false;
    const lower = String(rawId).toLowerCase();
    return lower.startsWith("v");
  }, [rawId]);

  const virtualImage = useMemo(() => {
    if (!isVirtualCasino) return null;
    let lower = String(rawId).toLowerCase();
    if (lower === "vluky7") lower = "vlucky7";
    const vName = lower.startsWith("v") ? lower : `v${lower}`;
    return `/${vName}.png`;
  }, [isVirtualCasino, rawId]);

  const { user, casino, isCasinoThirdParty, setIsLoading, interCasino } =
    useUser();
  const localCasino = getLocalStorage()?.casino;
  const isCasinoActive =
    casino !== false &&
    casino !== "false" &&
    casino !== 0 &&
    user?.casino !== false &&
    user?.casino !== "false" &&
    user?.casino !== 0 &&
    (localCasino === undefined ||
      (localCasino !== false &&
        localCasino !== "false" &&
        localCasino !== 0));
  const isInterCasinoActive =
    interCasino !== false &&
    interCasino !== "false" &&
    interCasino !== 0 &&
    user?.interCasino !== false &&
    user?.interCasino !== "false" &&
    user?.interCasino !== 0;
  const domainConfig = useDomainConfig();

  const isTargetDomain = useMemo(() => {
    if (typeof window === "undefined") return false;
    const hostname = (window.location.hostname || "").toLowerCase();
    const configDomain = (domainConfig?.domain || "").toLowerCase();
    return (
      hostname.includes("allpanelexc7.com") ||
      configDomain.includes("allpanelexc7.com")
    );
  }, [domainConfig]);

  const isThirdPartyUser = Boolean(
    isCasinoThirdParty ||
    user?.isCasinoThirdParty === true ||
    user?.isCasinoThirdParty === "true" ||
    user?.isCasinoThirdParty === 1
  );

  const isDemoUser = user?.role === "demo";

  const shouldHideCasinoVideo =
    (isTargetDomain && isThirdPartyUser) || isDemoUser;
  const shouldUseThirdPartyCardApi = isTargetDomain && isThirdPartyUser;

  const [selectedBet, setSelectedBet] = useState(null);
  const [showBottomResult, setShowBottomResult] = useState({
    isShow: false,
    record: null,
  });
  const navigation = useNavigate();
  const location = useLocation();
  const [isInactive, setIsInactive] = useState(false);
  const [buttonList, setButtonList] = useState(null);
  const [gameRecord, setGameRecord] = useState(null);

  const [bookBet, setBookBet] = useState(null);
  const bookBetRef = useRef(null);
  const gameDataRef = useRef(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const [stake, setStake] = useState(0);
  const [myBets, setMyBets] = useState([]);
  const [activeTab, setActiveTab] = useState("Game");
  const [rulesModalShow, setRulesModalShow] = useState({
    isShow: false,
    record: null,
  });
  const [casinoRule, setCasinoRule] = useState(null);
  const [gameDetailPrivate, setGameDetailPrivate] = useState(null);
  const [gameData, setGameData] = useState(null);
  const [casinoCards, setCasinoCards] = useState([]);
  const [casinoLeftCards, setCasinoLeftCards] = useState([]);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const selectedMarketRef = useRef(null);
  const [lastResultData, setLastResultData] = useState(null);
  const [gameSportScoreDeltas, setGameSportScoreDeltas] = useState(null);
  const [scorecardUrl, setScorecardUrl] = useState("");
  const cricketTvDetailsRef = useRef(null);
  const gameEtId = id;
  const apiGameType = useMemo(() => {
    if (!rawId) return id;
    let lower = String(rawId).toLowerCase();
    if (lower === "vluky7") lower = "vlucky7";
    return isVirtualCasino ? lower : id || lower;
  }, [rawId, isVirtualCasino, id]);
  const lastResultCount = useRef(0);

  // Soft loading – UI always visible
  const [pageReady, setPageReady] = useState(false);

  const CRICKET_CASINO_GAMES = useMemo(
    () => ["superover3", "cmatch20", "cricketv3", "superover"],
    []
  );
  const isCricketCasinoGame = useMemo(() => {
    const currentId = String(id || rawId || gameEtId || "").toLowerCase();
    return CRICKET_CASINO_GAMES.includes(currentId);
  }, [id, rawId, gameEtId, CRICKET_CASINO_GAMES]);

  const currentRoundId = useMemo(() => {
    const raw =
      (Array.isArray(gameData) ? gameData[0]?.mid : null) ??
      (gameData ?? gameData?.t1)?.mid ??
      gameData?.t1?.oldgmid ??
      gameData?.t1?.gmid ??
      gameData?.mid ??
      (Array.isArray(gameData?.t2) ? gameData.t2[0]?.mid : null) ??
      cricketTvDetailsRef?.current?.oldgmid ??
      cricketTvDetailsRef?.current?.mid ??
      "";
    if (!raw) return "";
    const str = String(raw).trim();
    if (str.includes(".") && !isNaN(Number(str))) {
      return str.split(".")[0];
    }
    return str;
  }, [gameData]);

  const formatScorecardUrl = (url, roundId) => {
    if (!url) {
      return roundId
        ? `https://scorecard.daimond-api.site/?etid=4&gmid=${roundId}&v=6&theme=dark`
        : "";
    }
    let formatted = url;
    if (formatted.includes("scorecard.daimond-api.site")) {
      formatted = formatted.replace("etid=casino", "etid=4");
      if (!formatted.includes("etid=4")) {
        formatted = formatted.replace(/etid=[^&]+/, "etid=4");
      }
      if (!formatted.includes("v=5")) {
        formatted += formatted.includes("?") ? "&v=5" : "?v=5";
      }
    }
    return formatted;
  };

  const effectiveScorecardUrl = useMemo(() => {
    if (!isCricketCasinoGame) return "";
    if (scorecardUrl) return formatScorecardUrl(scorecardUrl, currentRoundId);
    if (currentRoundId) {
      return `https://scorecard.daimond-api.site/?etid=4&gmid=${currentRoundId}&v=6&theme=dark`;
    }
    return "";
  }, [isCricketCasinoGame, scorecardUrl, currentRoundId]);

  const lastScorecardRoundRef = useRef("");

  const fetchScorecardUrl = async (roundIdToUse) => {
    if (!isCricketCasinoGame) return;
    const targetRoundId = roundIdToUse || currentRoundId;
    if (!targetRoundId) return;

    try {
      const res = await axios.get(
        `https://e-event-data.uhdmovies.online/?data=${targetRoundId}`
      );
      if (res?.data?.score) {
        setScorecardUrl(formatScorecardUrl(res.data.score, targetRoundId));
        return;
      }
    } catch (err) {
      console.error("Error fetching event scorecard:", err);
    }

    try {
      const sportRes = await getSportDetails({
        etid: "4",
        gmid: targetRoundId,
      });
      if (sportRes?.scorecard_url) {
        setScorecardUrl(
          formatScorecardUrl(sportRes.scorecard_url, targetRoundId)
        );
        return;
      }
      if (sportRes?.scoreboard) {
        setGameSportScoreDeltas(sportRes.scoreboard);
      }
    } catch (err) {
      try {
        const sportResCasino = await getSportDetails({
          etid: "casino",
          gmid: targetRoundId,
        });
        if (sportResCasino?.scorecard_url) {
          setScorecardUrl(
            formatScorecardUrl(sportResCasino.scorecard_url, targetRoundId)
          );
          return;
        }
        if (sportResCasino?.scoreboard) {
          setGameSportScoreDeltas(sportResCasino.scoreboard);
        }
      } catch (e) {
        console.error("Error fetching sport details scorecard:", e);
      }
    }

    setScorecardUrl(
      `https://scorecard.daimond-api.site/?etid=4&gmid=${targetRoundId}&v=6&theme=dark`
    );
  };

  useEffect(() => {
    if (!isCricketCasinoGame) {
      setScorecardUrl("");
      setGameSportScoreDeltas(null);
      lastScorecardRoundRef.current = "";
      return;
    }

    if (currentRoundId && currentRoundId !== lastScorecardRoundRef.current) {
      lastScorecardRoundRef.current = currentRoundId;
      fetchScorecardUrl(currentRoundId);
    }
  }, [isCricketCasinoGame, currentRoundId]);

  const fetchBookBet = async (mid, gmid) => {
    try {
      const isCard32Game =
        ["card32", "card32eu", "pcard32", "tcard32", "goal2"].includes(
          String(apiGameType || gameEtId || "").toLowerCase()
        ) ||
        String(apiGameType || gameEtId || "").toLowerCase().includes("card32") ||
        String(apiGameType || gameEtId || "").toLowerCase().includes("goal2");
      let bookBet = null;
      if (isCard32Game) {
        bookBet = await getCasinoPlaceBet(mid, apiGameType, "pending");
      } else if (gmid) {
        bookBet = await getPlaceBet(gmid, "pending");
      } else {
        bookBet = await getCasinoPlaceBet(mid, apiGameType, "pending");
      }
      const rawData =
        Array.isArray(bookBet?.responseDataRaw) && bookBet.responseDataRaw.length > 0
          ? bookBet.responseDataRaw
          : Array.isArray(bookBet?.data?.responseDataRaw) && bookBet.data.responseDataRaw.length > 0
          ? bookBet.data.responseDataRaw
          : null;
      if (isCard32Game && rawData) {
        bookBet.spotsData = rawData;
        bookBet.responseDataRaw = rawData;
      } else if (!isCard32Game && bookBet?.bets?.length > 0) {
        const currentData = gameDataRef.current || gameData;
        bookBet.spotsData = buildCasinoSpotsData(currentData, bookBet.bets);
      }
      setBookBet(bookBet);
      bookBetRef.current = bookBet;
    } catch (error) { }
  };

  const fetchGameDeltas = async () => {
    try {
      const payload = { type: apiGameType };
      const data = await getCasinoGameData(payload);
      setGameDetailPrivate(data);
    } catch (error) {
      console.error("Error fetching game deltas:", error);
    }
  };

  const parseCardValue = (val) => {
    if (!val && val !== 0) return [];
    if (Array.isArray(val)) {
      return val.map((c) => String(c).trim()).filter(Boolean);
    }
    if (typeof val === "string") {
      return val
        .split(/[|,]/)
        .map((c) => c.trim())
        .filter(Boolean);
    }
    if (typeof val === "number") {
      return [String(val)];
    }
    return [];
  };

  const extractCardsFromResponse = (res) => {
    if (!res) return { cards: [], leftCard: [] };

    if (Array.isArray(res)) {
      if (res.length > 0 && typeof res[0] === "object" && res[0] !== null) {
        return {
          cards: parseCardValue(res[0]?.card || res[0]?.cards),
          leftCard: parseCardValue(res[0]?.lcard || res[0]?.leftCard),
        };
      }
      return { cards: parseCardValue(res), leftCard: [] };
    }

    if (typeof res === "string" || typeof res === "number") {
      return { cards: parseCardValue(res), leftCard: [] };
    }

    const target = res?.data?.data ?? res?.data ?? res;

    if (Array.isArray(target)) {
      if (
        target.length > 0 &&
        typeof target[0] === "object" &&
        target[0] !== null
      ) {
        return {
          cards: parseCardValue(target[0]?.card || target[0]?.cards),
          leftCard: parseCardValue(target[0]?.lcard || target[0]?.leftCard),
        };
      }
      return { cards: parseCardValue(target), leftCard: [] };
    }

    if (typeof target === "string" || typeof target === "number") {
      return { cards: parseCardValue(target), leftCard: [] };
    }

    const rawCard =
      target?.card ??
      target?.cards ??
      res?.data?.card ??
      res?.data?.cards ??
      res?.card ??
      res?.cards;

    const rawLCard =
      target?.lcard ??
      target?.leftCard ??
      res?.data?.lcard ??
      res?.data?.leftCard ??
      res?.lcard ??
      res?.leftCard;

    return {
      cards: parseCardValue(rawCard),
      leftCard: parseCardValue(rawLCard),
    };
  };

  const fetchCasinoCards = async () => {
    if (!shouldUseThirdPartyCardApi) return;
    try {
      const res = await getCasinoCard({ type: gameEtId || "dolidana" });
      const { cards, leftCard } = extractCardsFromResponse(res);
      setCasinoCards(cards);
      setCasinoLeftCards(leftCard);
    } catch (error) {
      console.error("Error fetching casino cards:", error);
    }
  };

  const lastMarketKey = useRef(null);

  const fetchGameData = async (isInitial = false) => {
    try {
      const payload = { type: apiGameType };
      const selectedJoker = bookBetRef?.current?.bets?.find(
        (item) => item?.selected?.length > 0
      );
      const joker = Number(selectedJoker?.selected ?? 14);
      if (gameEtId === "joker1") {
        payload["j"] = joker;
      }
      const data = await getCasinoGameData(payload);
      const isArray = Array.isArray(data);
      let activeItem = null;
      if (isArray) {
        if (!selectedMarketRef.current && data.length > 0) {
          const initial = data.find((m) => m.mtype === "OPEN") || data[0];
          selectedMarketRef.current = initial;
          setSelectedMarket(initial);
        }
        activeItem = selectedMarketRef.current || data[0];
      }
      const lastTime = isArray
        ? activeItem?.lt ?? 0
        : data?.lt ?? data?.t1?.lt;
      const fullTime = isArray
        ? activeItem?.ft ?? 0
        : data?.ft ?? data?.t1?.ft;
      const marketId = isArray
        ? activeItem?.mid
        : data?.mid ?? data?.t1?.mid ?? data?.t1?.oldgmid;
      const lastMarketId =
        lastMarketKey?.current && lastMarketKey?.current !== marketId;
      lastMarketKey.current = marketId;
      if (data?.isLastResult || isInitial || lastMarketId) {
        const lastResult = await getLastResultData({ gType: apiGameType });
        fetchBookBet(marketId, data?.t1?.gmid);
        setLastResultData({ ...lastResult });
        setSelectedBet(null);
        if (
          !["roulette11", "ourroullete", "roulette13", "roulette12"].includes(
            gameEtId
          )
        ) {
          setStake(0);
        }
        if (!!selectedBet?.selected) {
          selectedBet?.selected?.clear();
        }
      }
      if (isInitial) {
        lastResultCount.current = lastTime;
      } else if (lastTime === fullTime) {
        lastResultCount.current = fullTime;
      } else if (lastTime === 0) {
        lastResultCount.current = 0;
      }

      cricketTvDetailsRef.current = isArray ? null : data?.t1;
      gameDataRef.current = data;
      setGameData(data);
      if (bookBetRef.current?.bets?.length > 0) {
        const isCard32Game =
          ["card32", "card32eu", "pcard32", "tcard32", "goal2"].includes(
            String(apiGameType || gameEtId || "").toLowerCase()
          ) ||
          String(apiGameType || gameEtId || "").toLowerCase().includes("card32") ||
          String(apiGameType || gameEtId || "").toLowerCase().includes("goal2");
        const rawData =
          Array.isArray(bookBetRef.current?.responseDataRaw) && bookBetRef.current.responseDataRaw.length > 0
            ? bookBetRef.current.responseDataRaw
            : Array.isArray(bookBetRef.current?.data?.responseDataRaw) && bookBetRef.current.data.responseDataRaw.length > 0
            ? bookBetRef.current.data.responseDataRaw
            : null;
        if (isCard32Game && rawData) {
          bookBetRef.current.spotsData = rawData;
          bookBetRef.current.responseDataRaw = rawData;
          setBookBet((prev) => ({
            ...(prev || bookBetRef.current),
            responseDataRaw: rawData,
            spotsData: rawData,
          }));
        } else if (!isCard32Game) {
          const spotsData = buildCasinoSpotsData(data, bookBetRef.current.bets);
          bookBetRef.current.spotsData = spotsData;
          setBookBet((prev) => ({
            ...(prev || bookBetRef.current),
            spotsData,
          }));
        }
      }

      if (isInitial) {
        setPageReady(true);
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching game data:", error);
      if (isInitial) {
        setPageReady(true);
      }
      setIsLoading(false);
    }
  };

  const fetchButtonList = async (type = "casino") => {
    try {
      const res = await getButtonList(type);
      setButtonList((pre) => ({ ...pre, [type]: res?.data }));
    } catch (error) { }
  };

  const fetchCasinoRule = async () => {
    try {
      const rule = await getCasinoRightSideRules({ type: id });
      setCasinoRule(rule);
    } catch (error) { }
  };

  const checkGame = async () => {
    try {
      const res = await checkGameRequest({ gmid: id });
      setGameRecord(res);
    } catch (error) { }
  };

  // ========== FIXED: No setIsLoading(true), UI immediately visible ==========
  useEffect(() => {
    if (!id) return;

    // Do NOT set pageReady to false → no white flash
    // Do NOT call setIsLoading(true)

    fetchGameDeltas();

    if (
      [
        "teen20c",
        "teen20",
        "teen20v1",
        "pteen20",
        "tteen20",
        "teen8",
        "poker",
        "patti2",
        "teensin",
        "teen20b",
        "teenmuf",
      ].includes(id)
    ) {
      fetchCasinoRule();
    }

    let isMounted = true;
    let checkTimeout;

    const runFetch = async () => {
      await checkGame();
      if (isMounted) {
        checkTimeout = setTimeout(runFetch, 30000);
      }
    };

    runFetch();
    fetchButtonList();
    fetchGameData(true);

    if (shouldUseThirdPartyCardApi) {
      fetchCasinoCards();
    }

    let intervalGameScore;
    if (
      ["superover3", "cmatch20", "cricketv3", "superover"].includes(
        String(id || "").toLowerCase()
      )
    ) {
      fetchScorecardUrl();
      intervalGameScore = setInterval(() => {
        fetchScorecardUrl();
      }, 30000);
    }

    const interval = setInterval(() => {
      fetchGameData();
      if (shouldUseThirdPartyCardApi) {
        fetchCasinoCards();
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(checkTimeout);
      isMounted = false;
      if (intervalGameScore) clearInterval(intervalGameScore);
    };
  }, [id, apiGameType, shouldUseThirdPartyCardApi]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 1200);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleBetReset = () => {
    setSelectedBet(null);
    setStake(0);
    if (!!selectedBet?.selected) {
      selectedBet?.selected?.clear();
    }
  };

  const handleBetSelect = async (bet, data, gameData, selected) => {
    if (!user?.role) {
      showToast.error("Please login to access!");
      return;
    }
    const isOurCasino = !isVirtualCasino;
    if (isOurCasino ? !isCasinoActive : !isInterCasinoActive) {
      showToast.error("access has been blocked by upline");
      return;
    }
    if (user?.betLock) {
      showToast.error(
        "Your betting access is locked. Please contact support."
      );
      return;
    }
    if (
      ["roulette11", "ourroullete", "roulette13", "roulette12"].includes(
        gameEtId
      )
    ) {
      const odds = bet?.otype === "lay" ? bet?.l : bet?.b;
      if (bet.gstatus === "SUSPENDED" || !odds > 0) {
        return;
      }

      try {
        const payload = {
          subType: gameEtId,
          marketId: data?.mid,
          sectionId: bet?.i,
          subId: 0,
          uRate: bet?.otype === "lay" ? bet?.l : bet?.b,
          amount: stake,
          betType: bet?.otype ?? "back",
          gType: data?.gtype ?? apiGameType,
          sectionName: bet?.n,
          min: data?.min,
          max: data?.max,
        };
        const response = await casinoBetPlaceRequest(payload);
        showToast.success(response?.message);
        fetchBookBet(data?.mid);
      } catch (error) {
        showToast.error(error?.message);
      }
      setSelectedBet(null);
    } else if (gameEtId === "worli3") {
      const odds = bet?.otype === "lay" ? bet?.l : bet?.b;
      if (
        bet?.gstatus === "SUSPENDED" ||
        bet?.mtype === "CLOSED" ||
        !(odds > 0)
      ) {
        return;
      }

      const betStake = Number(bet?.coinAmount || stake || 0);
      if (!betStake || betStake <= 0) {
        showToast.error("Please select coin!!!");
        return;
      }
      const multiple = Number(bet?.stakeMultiple || 1);
      const totalAmount = Number(bet?.amount || multiple * betStake);

      if (totalAmount > 1000) {
        showToast.error("Maximum limit is 1k");
        return;
      }

      const exposureLimit = Number(user?.exp_limit || 0);
      if (exposureLimit > 0 && totalAmount > exposureLimit) {
        showToast.error("Exposure limit exceeded.");
        return;
      }

      const targetMid =
        bet?.mid ||
        data?.mid ||
        selectedMarket?.mid ||
        (Array.isArray(gameData)
          ? gameData[0]?.mid
          : (gameData ?? gameData?.t1)?.mid);

      try {
        const payload = {
          subType: bet?.subtype || "single",
          marketId: targetMid,
          sectionId: bet?.sid ?? 1,
          subId: bet?.subId ?? 0,
          uRate: odds,
          amount: totalAmount,
          betType: bet?.otype ?? "back",
          gType: data?.gtype ?? apiGameType,
          sectionName: bet?.nat,
          min: bet?.min,
          max: bet?.max || 1000,
          profit: 0,
          bhav: bet?.otype === "lay" ? bet?.lbhav : bet?.bbhav,
          liveBook: {
            [targetMid]: [],
          },
        };
        if (!!selected) {
          const selectedVal = Array.isArray(selected?.value)
            ? selected?.value?.join()
            : selected?.value;
          payload.selected = selectedVal;
        }
        const response = await casinoBetPlaceRequest(payload);
        showToast.success(response?.message);
        fetchBookBet(targetMid, gameData?.t1?.gmid);
      } catch (error) {
        showToast.error(error?.message);
      } finally {
        selected?.clear?.();
      }
      setSelectedBet(null);
    } else if (
      ["superover3", "superover2", "superover", "cricketv3"].includes(
        gameEtId
      )
    ) {
      setStake(0);
      setSelectedBet({ bet, odds: data, data: gameData, selected });
    } else {
      const odds = bet?.otype === "lay" ? bet?.l : bet?.b;
      if (bet.gstatus === "SUSPENDED" || !odds > 0) {
        return;
      }
      setStake(0);
      setSelectedBet({
        bet,
        data,
        odds: {
          odds: odds,
          otype: bet?.otype,
        },
        selected,
      });
    }
  };

  const handleBetSubmit = async (profit = 0) => {
    if (!user?.role?.length > 0) {
      showToast.error("Please login to access!");
      return;
    }
    const isOurCasino = !isVirtualCasino;
    if (isOurCasino ? !isCasinoActive : !isInterCasinoActive) {
      showToast.error("access has been blocked by upline");
      return;
    }
    if (user?.betLock) {
      showToast.error(
        "Your betting access is locked. Please contact support."
      );
      return;
    }

    if (
      ["superover3", "superover2", "superover", "cricketv3"].includes(
        gameEtId
      )
    ) {
      await handleGameBettingSubmit(profit);
    } else {
      await handleCasinoBetSubmit(profit);
    }
  };

  const totalMatchedBetAmount = useMemo(() => {
    return (bookBet?.bets || []).reduce(
      (total, item) => total + Number(item?.amount || 0),
      0
    );
  }, [bookBet?.bets]);

  const handleGameBettingSubmit = async (profit = 0) => {
    const min = ["match", "match1"].includes(selectedBet?.data?.gtype)
      ? selectedBet?.data?.min > 0
        ? selectedBet?.data?.min
        : selectedBet?.data?.minb
      : selectedBet?.bet?.min;
    const max =
      selectedBet?.data?.gtype === "match"
        ? selectedBet?.data?.maxb > 0
          ? selectedBet?.data?.maxb
          : selectedBet?.data?.max
        : ["match1"].includes(selectedBet?.data?.gtype)
          ? selectedBet?.data?.max > 0
            ? selectedBet?.data?.max
            : selectedBet?.data?.maxb
          : selectedBet?.bet?.max;
    const currentBetAmount = Number(stake || 0);

    const exposureLimit = Number(user?.exp_limit || 0);
    if (currentBetAmount > exposureLimit) {
      showToast.error("Exposure limit exceeded.");
      return;
    }

    try {
      const payload = {
        etid: gameData?.t1?.etid,
        cid: gameData?.t1?.cid,
        cType: gameData?.t1?.gtype,
        gameId: gameData?.t1?.gmid,
        marketId: selectedBet?.data?.mid,
        sectionId: selectedBet?.bet?.sid,
        uRate: selectedBet?.odds?.odds,
        oRate: selectedBet?.odds?.odds,
        amount: stake,
        betType: selectedBet?.odds?.otype,
        eventName: gameData?.t1?.ename,
        marketName: selectedBet?.data?.mname,
        sectionName: selectedBet?.bet?.nat,
        gType: selectedBet?.data?.gtype ?? apiGameType,
        profit: profit,
        size: selectedBet?.odds?.size,
        min: min,
        max: max,
        iscc:
          (Array.isArray(gameDetailPrivate)
            ? gameDetailPrivate[0]?.iscc
            : gameDetailPrivate?.iscc) ??
          cricketTvDetailsRef.current?.iscc ??
          gameData?.t1?.iscc ??
          0,
        liveBook: {
          [selectedBet?.data?.mid]: ["match", "match1"].includes(
            selectedBet?.data?.gtype
          )
            ? selectedBet?.data?.section?.map(({ sid }) => {
              const liveBook = Number(
                (
                  selectedBet?.data?.gtype !== "match1"
                    ? selectedBet?.bet?.sid === sid
                      ? (selectedBet?.odds?.otype === "lay" ? -1 : 1) *
                      ((stake * parseFloat(selectedBet?.odds?.odds)) /
                        100)
                      : (selectedBet?.odds?.otype === "lay" ? 1 : -1) *
                      stake
                    : selectedBet?.bet?.sid === sid
                      ? (selectedBet?.odds?.otype === "lay" ? -1 : 1) *
                      ((parseFloat(selectedBet?.odds?.odds) - 1) * stake)
                      : (selectedBet?.odds?.otype === "lay" ? 1 : -1) * stake
                ).toFixed(2)
              );
              return { sid, liveBook };
            })
            : [],
        },
      };

      if (["match", "match1"].includes(selectedBet?.data?.gtype)) {
        payload.sections = selectedBet?.data?.section?.map(({ sid, nat }) => ({
          sid,
          nat,
        }));
      }
      const response = await placeBetRequest(payload);
      showToast.success(response?.message);
      fetchBookBet(gameData?.t1?.mid, gameData?.t1?.gmid);
    } catch (error) {
      showToast.error(error?.message);
    }
    setSelectedBet(null);
    setStake(0);
  };

  const handleCasinoBetSubmit = async (profit = 0) => {
    const currentBetAmount = selectedBet?.bet?.stakeMultiple
      ? Number(selectedBet?.bet?.stakeMultiple) * Number(stake || 0)
      : Number(stake || 0);

    const exposureLimit = Number(user?.exp_limit || 0);
    if (currentBetAmount > exposureLimit) {
      showToast.error("Exposure limit exceeded.");
      return;
    }
    try {
      if (gameEtId === "teen62" || selectedBet?.data?.gtype === "teen62") {
        if (selectedBet?.bet) {
          selectedBet.bet.min = 100;
        }
      }
      const targetMid =
        selectedBet?.bet?.mid ||
        selectedMarket?.mid ||
        (Array.isArray(gameData)
          ? gameData[0]?.mid
          : (gameData ?? gameData?.t1)?.mid);

      const payload = {
        subType: selectedBet?.bet?.subtype,
        marketId: targetMid,
        sectionId: selectedBet?.bet?.sid,
        subId: selectedBet?.bet?.subId ?? 0,
        uRate:
          selectedBet?.bet?.otype === "lay"
            ? selectedBet?.bet?.l
            : selectedBet?.bet?.b,
        amount: selectedBet?.bet?.stakeMultiple
          ? selectedBet?.bet?.stakeMultiple * stake
          : stake,
        betType: selectedBet?.bet?.otype ?? "back",
        gType: selectedBet?.data?.gtype ?? apiGameType,
        sectionName: selectedBet?.bet?.nat,
        min: selectedBet?.bet?.min,
        max: selectedBet?.bet?.max,
        profit: profit,
        bhav:
          selectedBet?.bet?.otype === "lay"
            ? selectedBet?.bet?.lbhav
            : selectedBet?.bet?.bbhav,
        liveBook: {
          [targetMid]: [],
        },
      };
      if (!!selectedBet?.selected) {
        const selectedVal =
          gameEtId === "kbc"
            ? JSON.stringify(selectedBet?.selected?.value)
            : Array.isArray(selectedBet?.selected?.value)
              ? selectedBet?.selected?.value?.join()
              : selectedBet?.selected?.value;
        payload.selected = selectedVal;
        selectedBet?.selected?.clear();
      }
      if (selectedBet?.bet?.ucard && selectedBet?.bet?.type === "random") {
        payload.ucard = selectedBet?.bet?.ucard;
        payload.type = selectedBet?.bet?.type;
      }
      const response = await casinoBetPlaceRequest(payload);
      showToast.success(response?.message);
      fetchBookBet(targetMid, gameData?.t1?.gmid);
    } catch (error) {
      showToast.error(error?.message);
    }
    setSelectedBet(null);
    setStake(0);
  };

  const handleRulesClick = async () => {
    try {
      const gtype = gameEtId;
      const rulesRes = await getCasinoRules({ gtype: gtype });
      setRulesModalShow({
        isShow: true,
        record: rulesRes,
      });
    } catch (error) {
      console.error("Failed to fetch rules:", error);
    }
  };

  const bookBetting = useMemo(() => {
    return (bookBet?.bets || []).map((item) => {
      const bettingClass = item?.betType === "lay" ? "lay" : "back";
      const isMogamboOrRace20 = ["mogambo", "race20"].includes(
        item?.gType?.toLowerCase()
      );
      const hideDisplayValue =
        ["superover2", "superover3", "superover"].includes(
          item?.cType?.toLowerCase()
        ) && item?.gType?.toLowerCase() === "fancy1";

      let displayValue;
      if (isMogamboOrRace20) {
        if (Number(item?.bhav) !== 0 && item?.bhav != null) {
          displayValue = item.bhav;
        } else {
          displayValue =
            item?.betType === "lay" ? item?.lsize : item?.bsize;
        }
      } else {
        if (Number(item?.bhav) !== 0 && item?.bhav != null) {
          displayValue = item.bhav;
        } else if (Number(item?.size) !== 0 && item?.size != null) {
          displayValue = item.size;
        } else {
          displayValue =
            item?.betType === "lay" ? item?.lsize : item?.bsize;
        }
      }

      return {
        "Matched Bet": (
          <div className={bettingClass}>
            {hideDisplayValue
              ? item?.sectionName
              : `${item?.sectionName}/${displayValue}`}
          </div>
        ),
        Odds: <div className={bettingClass}>{item?.uRate}</div>,
        Stake: <div className={bettingClass}>{item?.amount}</div>,
      };
    });
  }, [bookBet?.bets]);

  const isExcludedGame = [
    "queen",
    "3cardj",
    "worli2",
    "worli",
    "worli3",
  ].includes(gameEtId);

  useEffect(() => {
    const marketId = Array.isArray(gameData)
      ? selectedMarket?.mid || gameData[0]?.mid
      : gameData?.mid ?? gameData?.t1?.mid ?? gameData?.t1?.oldgmid;

    if (marketId) {
      fetchBookBet(marketId, gameData?.t1?.gmid);
    }
  }, [gameData, selectedMarket]);

  const GameConfig = casinoComponentMap?.[gameEtId];
  const checkResultCard = [
    "roulette12",
    "roulette13",
    "roulette11",
    "ourroullete",
  ].includes(gameEtId);
  const hideLeftSection = ["superover2"].includes(gameEtId);

  const onReconnect = () => {
    setIsInactive(false);
  };

  const onHome = () => {
    navigation("/casino-list/LC/4");
  };

  const [streamUrl, setStreamUrl] = useState("");
  const [streamLoading, setStreamLoading] = useState(false);

  const fetchCasinoTvData = async () => {
    if (shouldHideCasinoVideo) {
      setStreamUrl("");
      return;
    }
    try {
      setStreamLoading(true);
      const res = await getGraphicIv({ type: gameEtId });
      setStreamUrl(res?.stream_url || "");
    } catch (error) {
      console.error("Error fetching casino TV data:", error);
      setStreamUrl("");
    } finally {
      setStreamLoading(false);
    }
  };

  useEffect(() => {
    if (!shouldHideCasinoVideo) {
      fetchCasinoTvData();
    } else {
      setStreamUrl("");
    }
  }, [shouldHideCasinoVideo, gameEtId]);

  return (
    <div className="casino-page w-100">
      <DisconnectionModal
        onReconnect={onReconnect}
        onHome={onHome}
        isInactive={isInactive}
        setIsInactive={setIsInactive}
        timeout={189000}
      />

      <div className="center-container">
        <div className="casino-page-container ball-by-ball">
          {/* Header – always visible immediately */}
          {gameEtId === "worli3" ? (
            <Worli3TopMarkets
              markets={Array.isArray(gameData) ? gameData : []}
              selectedMarket={selectedMarket}
              onSelectMarket={(market) => {
                setSelectedMarket(market);
                selectedMarketRef.current = market;
                if (market?.mid) {
                  fetchBookBet(market.mid);
                }
              }}
              onRulesClick={handleRulesClick}
            />
          ) : (
            <CasinoHeader
              title={
                lastResultData?.res1?.cname ??
                lastResultData?.g?.cname ??
                GameConfig?.title ??
                ""
              }
              onClick={!isExcludedGame ? handleRulesClick : null}
              showRoundId={true}
              roundId={
                (gameData ?? gameData?.t1)?.mid ??
                gameData?.t1?.oldgmid ??
                ""
              }
            />
          )}

          <CasinoTitleHeaderMobile
            activeTab={activeTab}
            placedBetCount={bookBet?.bets?.length ?? 0}
            roundId={`Round ID: ${(gameData ?? gameData?.t1)?.mid ??
              gameData?.t1?.oldgmid ??
              ""
              }`}
            onTabChange={setActiveTab}
            gameTabLabel={GameConfig?.title || "Game"}
          />

          {gameSportScoreDeltas && (
            <Scorecard scoreboard={gameSportScoreDeltas} />
          )}

          <div
            className={
              [
                "roulette12",
                "roulette13",
                "roulette11",
                "ourroullete",
              ].includes(gameEtId)
                ? "position-relative roulette-main-page"
                : ""
            }
          >
            <VideoStreaming
              isTimer={true}
              roundId={
                (Array.isArray(gameData) ? gameData[0]?.mid : null) ??
                (gameData ?? gameData?.t1)?.mid ??
                gameData?.t1?.oldgmid ??
                ""
              }
              gameEtId={gameEtId}
              hideLeftSection={hideLeftSection}
              resultScore={
                checkResultCard
                  ? (Array.isArray(gameData) ? gameData[0]?.card : null) ??
                  gameData?.card ??
                  (Array.isArray(gameData?.t1)
                    ? gameData?.t1?.[0]?.card
                    : gameData?.t1?.card)
                  : (Array.isArray(gameData) ? gameData[0]?.rdesc : null) ??
                  gameData?.rdesc ??
                  (Array.isArray(gameData?.t1)
                    ? gameData?.t1?.[0]?.rdesc
                    : gameData?.t1?.rdesc)
              }
              cards={
                (
                  (Array.isArray(gameData) ? gameData[0]?.card : null) ??
                  gameData?.card ??
                  (Array.isArray(gameData?.t1)
                    ? gameData?.t1?.[0]?.card
                    : gameData?.t1?.card)
                )?.length > 0
                  ? (
                    (Array.isArray(gameData) ? gameData[0]?.card : null) ??
                    gameData?.card ??
                    (Array.isArray(gameData?.t1)
                      ? gameData?.t1?.[0]?.card
                      : gameData?.t1?.card)
                  )
                    ?.split(/[|,]/)
                    ?.map((c) => c?.trim())
                    ?.filter(Boolean)
                  : casinoCards?.length > 0
                    ? casinoCards
                    : []
              }
              leftCard={
                (
                  (Array.isArray(gameData) ? gameData[0]?.lcard : null) ??
                  gameData?.lcard ??
                  (Array.isArray(gameData?.t1)
                    ? gameData?.t1?.[0]?.lcard
                    : gameData?.t1?.lcard)
                )?.length > 0
                  ? (
                    (Array.isArray(gameData) ? gameData[0]?.lcard : null) ??
                    gameData?.lcard ??
                    (Array.isArray(gameData?.t1)
                      ? gameData?.t1?.[0]?.lcard
                      : gameData?.t1?.lcard)
                  )
                    ?.split(/[|,]/)
                    ?.map((c) => c?.trim())
                    ?.filter(Boolean)
                  : casinoLeftCards?.length > 0
                    ? casinoLeftCards
                    : []
              }
              count={lastResultCount?.current}
              bookBet={bookBet}
              isInactive={isInactive}
              hideVideo={shouldHideCasinoVideo}
              url={
                shouldHideCasinoVideo
                  ? null
                  : streamUrl
                // ||
                // (id?.length > 0
                //   ? `https://testing-stream.uhdmovies.online/casino-player.php?id=${gameEtId}`
                //   : null)
              }
            />

            {activeTab === "Game" ? (
              <div className="casino-detail detail-page-container position-relative">
                {/* UI always shows – no full white screen */}
                {gameEtId && GameConfig ? (
                  <>
                    <GameConfig.component
                      data={gameData}
                      selectedMarket={selectedMarket}
                      chartData={lastResultData?.g}
                      onSelect={handleBetSelect}
                      selectedBet={selectedBet}
                      stake={stake}
                      lastResultData={lastResultData}
                      bookBet={bookBet}
                      setStake={setStake}
                      gameEtId={gameEtId}
                      {...(GameConfig?.extraProps ?? {})}
                    />

                    {/* Soft loading indicator only */}
                    {!pageReady && (
                      <div className="text-center py-2">
                        <div
                          className="spinner-border spinner-border-sm text-primary"
                          role="status"
                        />
                        <span className="ms-2 text-white small">
                          Updating...
                        </span>
                      </div>
                    )}

                    {gameData?.remark && <Remark text={gameData?.remark} />}

                    {gameEtId !== "worli3" && (
                      <Title
                        label="Last Result"
                        linkText="View All"
                        linkHref={`/casino-results?type=${gameEtId}`}
                        className="mt-1"
                      />
                    )}

                    {gameEtId !== "worli3" &&
                      lastResultData?.res?.length > 0 && (
                        <CasinoLastResults
                          results={lastResultData?.res}
                          gameEtId={gameEtId}
                          displayValue={GameConfig.displayValue}
                          onClick={async (marketId) => {
                            try {
                              const response = await lastCasinoResultRequest({
                                gmid: 0,
                                mid: marketId,
                                gtype: gameEtId,
                                dtype: "cs",
                              });

                              let bookBetData = null;
                              if (
                                [
                                  "superover3",
                                  "superover2",
                                  "superover",
                                  "cricketv3",
                                ].includes(gameEtId)
                              ) {
                                bookBetData = await getPlaceBet(marketId);
                              } else {
                                bookBetData = await getCasinoPlaceBet(
                                  marketId,
                                  gameEtId,
                                  false,
                                  false
                                );
                              }
                              const totalProfit = bookBetData?.bets?.reduce(
                                (sum, bet) => sum + (bet.profit || 0),
                                0
                              );

                              if (response?.t1?.rid) {
                                setShowBottomResult({
                                  isShow: true,
                                  record: response,
                                  bets: bookBetData?.bets,
                                  profit: totalProfit,
                                });
                              }
                            } catch (error) {
                              console.error(
                                "Error fetching last result:",
                                error
                              );
                            }
                          }}
                        />
                      )}

                    <div className="d-block d-xl-none mt-2">
                      {[
                        "teen20c",
                        "teen20",
                        "teen20v1",
                        "pteen20",
                        "tteen20",
                        "teen8",
                        "poker",
                        "patti2",
                        "teensin",
                        "teen20b",
                        "teenmuf",
                      ].includes(id) &&
                        casinoRule?.length > 0 && (
                          <>
                            <Title label="Rules" />
                            {casinoRule?.map((item, index) => (
                              <React.Fragment key={index}>
                                <CommonTable
                                  className="border-some"
                                  title={item?.hed}
                                  columns={["Hand", "Payout"]}
                                  rows={item?.child?.map((val) => ({
                                    Payout: val?.resval,
                                    Hand: val?.nat,
                                  }))}
                                />
                              </React.Fragment>
                            ))}
                          </>
                        )}

                      {["ourroullete"].includes(id) && gameData?.sub2 && (
                        <div className="sidebar-box my-bet-container roulette-rules mt-2 w-50 d-md-none">
                          <CommonTable
                            className="border-some roulette-rules"
                            columns={[
                              "Single",
                              "Split",
                              "Street",
                              "Corner",
                            ]}
                            rows={[gameData?.sub2]}
                          />
                        </div>
                      )}

                      {["superover"].includes(id) && (
                        <>
                          <Title label="ENGLAND vs RSA Inning's Card Rules" />
                          <CommonTable
                            className="super-over-rule"
                            columns={["Cards", "Count", "Value"]}
                            rows={[
                              {
                                Cards: (
                                  <>
                                    <img
                                      src="/v91/static/front/img/superover/cards/cardA.png"
                                      alt="Card A"
                                    />
                                    <span className="ms-2">X</span>
                                  </>
                                ),
                                Count: "5",
                                Value: (
                                  <img
                                    src="/v91/static/front/img/superover/balls/ball1.png"
                                    alt="Ball 1"
                                  />
                                ),
                              },
                              {
                                Cards: (
                                  <>
                                    <img
                                      src="/v91/static/front/img/superover/cards/card2.png"
                                      alt="Card 2"
                                    />
                                    <span className="ms-2">X</span>
                                  </>
                                ),
                                Count: "5",
                                Value: (
                                  <img
                                    src="/v91/static/front/img/superover/balls/ball2.png"
                                    alt="Ball 2"
                                  />
                                ),
                              },
                              {
                                Cards: (
                                  <>
                                    <img
                                      src="/v91/static/front/img/superover/cards/card3.png"
                                      alt="Card 3"
                                    />
                                    <span className="ms-2">X</span>
                                  </>
                                ),
                                Count: "5",
                                Value: (
                                  <img
                                    src="/v91/static/front/img/superover/balls/ball3.png"
                                    alt="Ball 3"
                                  />
                                ),
                              },
                              {
                                Cards: (
                                  <>
                                    <img
                                      src="/v91/static/front/img/superover/cards/card4.png"
                                      alt="Card 4"
                                    />
                                    <span className="ms-2">X</span>
                                  </>
                                ),
                                Count: "5",
                                Value: (
                                  <img
                                    src="/v91/static/front/img/superover/balls/ball4.png"
                                    alt="Ball 4"
                                  />
                                ),
                              },
                              {
                                Cards: (
                                  <>
                                    <img
                                      src="/v91/static/front/img/superover/cards/card6.png"
                                      alt="Card 6"
                                    />
                                    <span className="ms-2">X</span>
                                  </>
                                ),
                                Count: "5",
                                Value: (
                                  <img
                                    src="/v91/static/front/img/superover/balls/ball6.png"
                                    alt="Ball 6"
                                  />
                                ),
                              },
                              {
                                Cards: (
                                  <>
                                    <img
                                      src="/v91/static/front/img/superover/cards/card10.png"
                                      alt="Card 10"
                                    />
                                    <span className="ms-2">X</span>
                                  </>
                                ),
                                Count: "5",
                                Value: (
                                  <img
                                    src="/v91/static/front/img/superover/balls/ball0.png"
                                    alt="Ball 0"
                                  />
                                ),
                              },
                              {
                                Cards: (
                                  <>
                                    <img
                                      src="/v91/static/front/img/superover/cards/cardK.png"
                                      alt="Card K"
                                    />
                                    <span className="ms-2">X</span>
                                  </>
                                ),
                                Count: "5",
                                Value: (
                                  <>
                                    <span>Wicket</span>
                                    <img
                                      src="/v91/static/front/img/superover/balls/wicket.png"
                                      alt="Wicket"
                                    />
                                  </>
                                ),
                              },
                            ]}
                          />
                        </>
                      )}

                      {["trap"].includes(id) && (
                        <div className="trap-number-icon d-flex">
                          <img src="/v91/static/front/img/trap13.png" />
                          <img src="/v91/static/front/img/trap14.png" />
                          <img src="/v91/static/front/img/trap15.png" />
                        </div>
                      )}

                      {["dolidana"].includes(id) && (
                        <>
                          <Title label="Rules" />
                          <CommonTable
                            className="doli-dana-rules w-100"
                            columns={["Win", "Loss"]}
                            rows={[
                              {
                                Win: (
                                  <>
                                    <img src="/v91/static/front/img/dice3.png" />
                                    <img src="/v91/static/front/img/dice3.png" />
                                  </>
                                ),
                                Loss: (
                                  <>
                                    <img src="/v91/static/front/img/dice1.png" />
                                    <img src="/v91/static/front/img/dice1.png" />
                                  </>
                                ),
                              },
                              {
                                Win: (
                                  <>
                                    <img src="/v91/static/front/img/dice5.png" />
                                    <img src="/v91/static/front/img/dice5.png" />
                                  </>
                                ),
                                Loss: (
                                  <>
                                    <img src="/v91/static/front/img/dice2.png" />
                                    <img src="/v91/static/front/img/dice2.png" />
                                  </>
                                ),
                              },
                              {
                                Win: (
                                  <>
                                    <img src="/v91/static/front/img/dice6.png" />
                                    <img src="/v91/static/front/img/dice6.png" />
                                  </>
                                ),
                                Loss: (
                                  <>
                                    <img src="/v91/static/front/img/dice4.png" />
                                    <img src="/v91/static/front/img/dice4.png" />
                                  </>
                                ),
                              },
                              {
                                Win: (
                                  <>
                                    <img src="/v91/static/front/img/dice5.png" />
                                    <img src="/v91/static/front/img/dice6.png" />
                                  </>
                                ),
                                Loss: (
                                  <>
                                    <img src="/v91/static/front/img/dice1.png" />
                                    <img src="/v91/static/front/img/dice2.png" />
                                  </>
                                ),
                              },
                            ]}
                          />
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4 text-white">
                    <div
                      className="spinner-border spinner-border-sm text-primary"
                      role="status"
                    />
                    <span className="ms-2">Loading markets...</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="pleased-bet-table-wrapper">
                <CommonTable
                  columns={["Matched Bet", "Odds", "Stake"]}
                  rows={bookBetting ?? []}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right sidebar – always visible */}
      <div className="sidebar right-sidebar casino-right-sidebar">
        {!["worli3", "worli", "worli2"].includes(gameEtId) && (
          <StatisticsBox stats={lastResultData?.g} />
        )}

        {!!selectedBet && (
          <div className="mb-1">
            <Title
              label="Place Bet"
              className="mt-0"
              leftText={`Range: ${formatAmount(
                selectedBet?.bet?.min
              )} To ${formatAmount(selectedBet?.bet?.max)}`}
            />
            <PlaceBetBox
              selectedBet={selectedBet}
              stake={stake}
              setStake={setStake}
              onSubmit={handleBetSubmit}
              buttonList={buttonList}
              buttonListType={"casino"}
              handleBetReset={handleBetReset}
              fetchButtonList={fetchButtonList}
              isCasino={true}
              setSelectedBet={setSelectedBet}
            />
          </div>
        )}

        {isMobileView && (
          <CommonModal
            show={selectedBet}
            className="rules-model"
            onHide={handleBetReset}
            title="Place Bet"
            defaultPadding="p-0"
          >
            <PlaceBetBox
              selectedBet={selectedBet}
              stake={stake}
              setStake={setStake}
              onSubmit={handleBetSubmit}
              buttonList={buttonList}
              buttonListType={"casino"}
              handleBetReset={handleBetReset}
              fetchButtonList={fetchButtonList}
              isCasino={true}
              setSelectedBet={setSelectedBet}
              isMobileView={isMobileView}
              bookBet={bookBet?.spotsData}
            />
          </CommonModal>
        )}

        {["trap"].includes(id) && (
          <div className="trap-number-icon d-flex">
            <img src="/v91/static/front/img/trap13.png" />
            <img src="/v91/static/front/img/trap14.png" />
            <img src="/v91/static/front/img/trap15.png" />
          </div>
        )}

        {["lottcard"].includes(id) && (
          <div className="lottery-buttons">
            <button className="btn btn-lottery">Repeat</button>
            <button className="btn btn-lottery">Clear</button>
            <button className="btn btn-lottery">Remove</button>
          </div>
        )}

        <Title label="My Bet" />
        {id !== "kbc" && (
          <div className="pleased-bet-table-wrapper">
            <CommonTable
              columns={["Matched Bet", "Odds", "Stake"]}
              rows={bookBetting ?? []}
            />
          </div>
        )}

        {id === "kbc" && (
          <div className="my-bets">
            {bookBet?.bets?.map((item, index) => {
              let selected;
              try {
                selected = item?.selected
                  ? JSON.parse(item.selected)
                  : null;
              } catch {
                selected = item?.selected;
              }
              return (
                <div
                  className="kbcbtesbox casino-place-bet-row back-border"
                  key={index}
                >
                  {selected &&
                    Object.keys(selected)?.length > 0 &&
                    Object.keys(selected)
                      ?.filter((key) => key !== "bt")
                      ?.sort(
                        (a, b) => selected[a]?.sid - selected[b]?.sid
                      )
                      ?.map((val, i) => (
                        <div className="bet-box" key={i}>
                          <span>{`[Q${i + 1}] ${selected?.[val]?.nat
                            }`}</span>
                        </div>
                      ))}

                  {selected && selected?.bt > 0 && (
                    <div className="text-center">
                      <div
                        className={
                          selected?.bt === 1
                            ? "fivebtn"
                            : selected?.bt === 2
                              ? "hbtn"
                              : "fbtn"
                        }
                      >
                        {kbcLabel[selected?.bt]}
                      </div>
                    </div>
                  )}
                  <div className="w-100 text-center text-fancy">
                    <b>{item?.amount}</b>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {[
          "teen20c",
          "teen20",
          "teen20v1",
          "pteen20",
          "tteen20",
          "teen8",
          "poker",
          "patti2",
          "teensin",
          "teen20b",
          "teenmuf",
        ].includes(id) &&
          casinoRule?.length > 0 && (
            <>
              <Title label="Rules" />
              {casinoRule?.map((item, index) => (
                <React.Fragment key={index}>
                  <CommonTable
                    className="border-some"
                    title={item?.hed}
                    columns={["Hand", "Payout"]}
                    rows={item?.child?.map((val) => ({
                      Payout: val?.resval,
                      Hand: val?.nat,
                    }))}
                  />
                </React.Fragment>
              ))}
            </>
          )}

        {["ourroullete"].includes(id) && gameData?.sub2 && (
          <>
            <Title label="Rates" />
            <CommonTable
              className="border-some roulette-rules"
              columns={["Single", "Split", "Street", "Corner"]}
              rows={[gameData?.sub2]}
            />
          </>
        )}

        {["superover"].includes(id) && (
          <>
            <Title label="ENGLAND vs RSA Inning's Card Rules" />
            <CommonTable
              className="super-over-rule"
              columns={["Cards", "Count", "Value"]}
              rows={[
                {
                  Cards: (
                    <>
                      <img
                        src="/v91/static/front/img/superover/cards/cardA.png"
                        alt="Card A"
                      />
                      <span className="ms-2">X</span>
                    </>
                  ),
                  Count: "5",
                  Value: (
                    <img
                      src="/v91/static/front/img/superover/balls/ball1.png"
                      alt="Ball 1"
                    />
                  ),
                },
                {
                  Cards: (
                    <>
                      <img
                        src="/v91/static/front/img/superover/cards/card2.png"
                        alt="Card 2"
                      />
                      <span className="ms-2">X</span>
                    </>
                  ),
                  Count: "5",
                  Value: (
                    <img
                      src="/v91/static/front/img/superover/balls/ball2.png"
                      alt="Ball 2"
                    />
                  ),
                },
                {
                  Cards: (
                    <>
                      <img
                        src="/v91/static/front/img/superover/cards/card3.png"
                        alt="Card 3"
                      />
                      <span className="ms-2">X</span>
                    </>
                  ),
                  Count: "5",
                  Value: (
                    <img
                      src="/v91/static/front/img/superover/balls/ball3.png"
                      alt="Ball 3"
                    />
                  ),
                },
                {
                  Cards: (
                    <>
                      <img
                        src="/v91/static/front/img/superover/cards/card4.png"
                        alt="Card 4"
                      />
                      <span className="ms-2">X</span>
                    </>
                  ),
                  Count: "5",
                  Value: (
                    <img
                      src="/v91/static/front/img/superover/balls/ball4.png"
                      alt="Ball 4"
                    />
                  ),
                },
                {
                  Cards: (
                    <>
                      <img
                        src="/v91/static/front/img/superover/cards/card6.png"
                        alt="Card 6"
                      />
                      <span className="ms-2">X</span>
                    </>
                  ),
                  Count: "5",
                  Value: (
                    <img
                      src="/v91/static/front/img/superover/balls/ball6.png"
                      alt="Ball 6"
                    />
                  ),
                },
                {
                  Cards: (
                    <>
                      <img
                        src="/v91/static/front/img/superover/cards/card10.png"
                        alt="Card 10"
                      />
                      <span className="ms-2">X</span>
                    </>
                  ),
                  Count: "5",
                  Value: (
                    <img
                      src="/v91/static/front/img/superover/balls/ball0.png"
                      alt="Ball 0"
                    />
                  ),
                },
                {
                  Cards: (
                    <>
                      <img
                        src="/v91/static/front/img/superover/cards/cardK.png"
                        alt="Card K"
                      />
                      <span className="ms-2">X</span>
                    </>
                  ),
                  Count: "5",
                  Value: (
                    <>
                      <span>Wicket</span>
                      <img
                        src="/v91/static/front/img/superover/balls/wicket.png"
                        alt="Wicket"
                      />
                    </>
                  ),
                },
              ]}
            />
          </>
        )}

        {["dolidana"].includes(id) && (
          <>
            <Title label="Rules" />
            <CommonTable
              className="doli-dana-rules w-100"
              columns={["Win", "Loss"]}
              rows={[
                {
                  Win: (
                    <>
                      <img src="/v91/static/front/img/dice3.png" />
                      <img src="/v91/static/front/img/dice3.png" />
                    </>
                  ),
                  Loss: (
                    <>
                      <img src="/v91/static/front/img/dice1.png" />
                      <img src="/v91/static/front/img/dice1.png" />
                    </>
                  ),
                },
                {
                  Win: (
                    <>
                      <img src="/v91/static/front/img/dice5.png" />
                      <img src="/v91/static/front/img/dice5.png" />
                    </>
                  ),
                  Loss: (
                    <>
                      <img src="/v91/static/front/img/dice2.png" />
                      <img src="/v91/static/front/img/dice2.png" />
                    </>
                  ),
                },
                {
                  Win: (
                    <>
                      <img src="/v91/static/front/img/dice6.png" />
                      <img src="/v91/static/front/img/dice6.png" />
                    </>
                  ),
                  Loss: (
                    <>
                      <img src="/v91/static/front/img/dice4.png" />
                      <img src="/v91/static/front/img/dice4.png" />
                    </>
                  ),
                },
                {
                  Win: (
                    <>
                      <img src="/v91/static/front/img/dice5.png" />
                      <img src="/v91/static/front/img/dice6.png" />
                    </>
                  ),
                  Loss: (
                    <>
                      <img src="/v91/static/front/img/dice1.png" />
                      <img src="/v91/static/front/img/dice2.png" />
                    </>
                  ),
                },
              ]}
            />
          </>
        )}
      </div>

      {/* Rules Modal */}
      <CommonModal
        show={rulesModalShow?.isShow}
        className="rules-model"
        record={rulesModalShow?.record}
        onHide={() => setRulesModalShow({ isShow: false, record: null })}
        title={`${lastResultData?.res1?.cname ??
          lastResultData?.g?.cname ??
          GameConfig?.title ??
          ""
          } Rules`}
        size="lg"
      >
        {Array.isArray(rulesModalShow?.record) ? (
          rulesModalShow.record.map((item, index) => (
            <div
              className="rules-wrapper"
              key={index}
              dangerouslySetInnerHTML={{ __html: item?.rules || item }}
            />
          ))
        ) : typeof rulesModalShow?.record === "string" ? (
          <div
            className="rules-wrapper"
            dangerouslySetInnerHTML={{ __html: rulesModalShow.record }}
          />
        ) : typeof rulesModalShow?.record?.data === "string" ? (
          <div
            className="rules-wrapper"
            dangerouslySetInnerHTML={{
              __html: rulesModalShow.record.data,
            }}
          />
        ) : Array.isArray(rulesModalShow?.record?.data) ? (
          rulesModalShow.record.data.map((item, index) => (
            <div
              className="rules-wrapper"
              key={index}
              dangerouslySetInnerHTML={{ __html: item?.rules || item }}
            />
          ))
        ) : rulesModalShow?.record?.rules ? (
          <div
            className="rules-wrapper"
            dangerouslySetInnerHTML={{
              __html: rulesModalShow.record.rules,
            }}
          />
        ) : null}
      </CommonModal>

      {showBottomResult?.isShow && (
        <CasinoBottomResult
          show={showBottomResult?.isShow}
          record={showBottomResult?.record}
          onHide={() =>
            setShowBottomResult({ isShow: false, record: null })
          }
          gameEtId={apiGameType}
          bets={showBottomResult?.bets}
          profit={showBottomResult?.profit}
        />
      )}
    </div>
  );
};

export default CasinoPage;