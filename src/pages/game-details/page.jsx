"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import moment from "moment";
import "./game-details.css";
import CasinoHeader from "@/components/CasinoHeader";
import Title from "@/components/Title";
import CommonTable from "@/components/CommonTable";
import PlaceBetBox from "@/components/PlaceBetBox";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  checkGameRequest,
  getButtonList,
  getCricketTvData,
  getCurrentIp,
  getGamePrivateData,
  getGamePrivateRecords,
  getHighlightProductData,
  getPlaceBet,
  getSportDetails,
  getSportsStream,
  placeBetRequest,
} from "@/services/dashboard";
// import { connectSocket, disconnectSocket } from "@/services/socket";
import BookmakerTable from "@/components/BookmakerTable";
import FancyBetsTable from "@/components/FancyBetsTable";
import MatchTable from "@/components/MatchTable";
import OddEvenBetsTable from "@/components/OddEvenBetsTable";
import CricketCasinoTable from "@/components/CricketCasinoTable";
import FancyBetsOneTable from "@/components/FancyBetsOneTable";
import CombinedTable from "@/components/CombinedTable";
import { Link } from "react-router-dom";
import Scorecard from "@/components/Scorecard";
import HorseRacingBanner from "@/components/HorseRacingBanner";
import CasinoTitleHeaderMobile from "@/components/CasinoTitleHeaderMobile";
import { showToast } from "@/libs/toast-utilis";
import { useUser } from "@/Context/UserProvider";
import CommonModal from "@/components/CommonModal";
import {
  calculateCombinedRunnersStakes,
  cleanBookmaker,
  cleanMarketDisplay,
  cleanNormal1,
  computeCashoutTwoRunnerBest,
  formatAmount,
  getLocalStorage,
  processGameMarkets,
  sortGameMarkets,
  sport,
} from "@/libs/utils";
import { useDomainConfig } from "@/Context/DomainProvider";
import { apiClient } from "@/http-config/APIClient";
import axios from "axios";

const GameDetailPage = () => {
  const { gameId, gameEtId } = useParams();
  const navigation = useNavigate();
  const { user, setIsLoading } = useUser();
  const config = useDomainConfig();
  const [gameDetailPrivate, setGameDetailPrivate] = useState(null);
  const isAllPanelExc =
    (typeof window !== "undefined" && (
      window?.location?.hostname?.includes("allpanelexc.com") ||
      window?.location?.hostname === "localhost"
    )) ||
    (typeof config?.domain === "string" && (
      config.domain.includes("allpanelexc.com")
    ));
  const isHorseRacing =
    String(gameEtId) === "10" ||
    sport?.[gameEtId] === "horse racing" ||
    String(gameDetailPrivate?.etid) === "10" ||
    (typeof gameDetailPrivate?.cname === "string" && gameDetailPrivate.cname.toLowerCase().includes("horse"));
  const [gameRecord, setGameRecord] = useState(null);
  const [selectedBet, setSelectedBet] = useState(null);
  const [selectedRunnerIds, setSelectedRunnerIds] = useState([]);
  const [isMobileView, setIsMobileView] = useState(false);
  const [activeTab, setActiveTab] = useState("ODDS");
  const [stake, setStake] = useState(0);

  useEffect(() => {
    setSelectedRunnerIds([]);
  }, [gameId]);

  const handleToggleRunner = (sid) => {
    setSelectedRunnerIds((prev) => {
      const exists = prev.includes(sid);
      const updated = exists ? prev.filter((id) => id !== sid) : [...prev, sid];
      if (updated.length < 2 && selectedBet?.customBetType === "combinedBet") {
        setSelectedBet(null);
        setStake(0);
      }
      return updated;
    });
  };
  const [gameSportScoreDeltas, setGameSportScoreDeltas] = useState(null);
  const [bookBet, setBookBet] = useState(null);
  const [gameData, setGameData] = useState(null);
  const sortedGameData = useMemo(() => {
    return processGameMarkets(gameData, bookBet);
  }, [gameData, bookBet]);
  const [highlightProduct, setHighlightProduct] = useState(null);
  const [buttonList, setButtonList] = useState(null);
  const [liveTvUrl, setLiveTvUrl] = useState(false);
  const cricketTvDetailsRef = useRef(null);
  const [graphicLiveTv, setGraphicLiveTv] = useState(null);
  const [currentIp, setCurrentId] = useState(null);
  const location = useLocation();
  const tv = location?.state?.tv !== undefined
    ? (location?.state?.tv === true || location?.state?.tv === 1 || location?.state?.tv === '1' || location?.state?.tv === 'true')
    : (gameDetailPrivate?.tv === true || gameDetailPrivate?.tv === 1 || gameDetailPrivate?.tv === '1' || gameDetailPrivate?.tv === 'true');
  const [showScoreIframe, setShowScoreIframe] =
    useState(false);
  const [showTvMobile, setShowTvMobile] = useState(false);
  const fetchBookBet = async () => {
    try {
      const bookBet = await getPlaceBet(gameId, "pending");
      setBookBet(bookBet);
    } catch (error) { }
  };
  // const fetchSportScoreDeltas = async () => {
  //   try {
  //     const isStarted = cricketTvDetailsRef?.current?.stime
  //       ? new Date() >= new Date(cricketTvDetailsRef?.current?.stime)
  //       : true;
  //     if (
  //       cricketTvDetailsRef?.current?.oldgmid &&
  //       gameEtId === "4" &&
  //       isStarted
  //     ) {
  //       const data = await getSportDetails({
  //         gmid: gameId,
  //         etid: gameEtId,
  //       });
  //       setGameSportScoreDeltas(data?.scoreboard);
  //     }
  //   } catch (error) { }
  // };
  const fetchGameDeltas = async (user) => {
    try {
      const payload = {
        etid: gameEtId,
        gmid: gameId,
      };

      const data = await getGamePrivateData(payload);
      console.log("Game Private Data Response:", data);
      cricketTvDetailsRef.current = data;
      setGameDetailPrivate(data);
      // if (
      //   data.tv &&
      //   data.gtv &&
      //   data.gtv > 0 &&
      //   user?.role === "demo"
      // ) {
      // fetchLiveGraphicTvUrl();
      // }
      // fetchSportScoreDeltas();
    } catch (error) {
      console.error("Error fetching game deltas:", error);
    }
  };
  const fetchHighlightProductData = async () => {
    try {
      const data = await getHighlightProductData();
      setHighlightProduct(data);
    } catch (error) {
      console.error("Error fetching highlight product data:", error);
    }
  };
  const fetchButtonList = async (type = "game") => {
    try {
      const res = await getButtonList(type);
      setButtonList((pre) => ({ ...pre, [type]: res?.data }));
    } catch (error) { }
  };
  // const fetchGameData = async () => {
  //   try {
  //     const payload = {
  //       etid: gameEtId,
  //       gmid: gameId,
  //       vir: true,
  //     };
  //     let data = await getGamePrivateRecords(payload);
  //     if (data) {
  //       // if (Array.isArray(data)) {
  //       //   data = data.map((item) => {
  //       //     const isBm1 =
  //       //       String(item?.mname || "").trim().toLowerCase() === "bookmaker1" ||
  //       //       String(item?.mname || "").trim().toLowerCase() === "bookmaker 1";
  //       //     return isBm1 ? { ...item, mname: "Bookmaker" } : item;
  //       //   });
  //       // }
  //       if (isHorseRacing && isAllPanelExc && Array.isArray(data)) {
  //         data = data.map((item) => ({
  //           ...item,
  //           min: 100,
  //           max: 100000,
  //           maxb: 100000,
  //           section: Array.isArray(item?.section)
  //             ? item.section.map((sec) => ({
  //               ...sec,
  //               min: 100,
  //               max: 100000,
  //             }))
  //             : item?.section,
  //         }));
  //       }
  //       setGameData(data);
  //     } else {
  //       // When request times out or disconnects, mark current markets as suspended
  //       setGameData((prev) => {
  //         if (!prev || !Array.isArray(prev)) return prev;
  //         return prev.map((item) => ({
  //           ...item,
  //           ...(isHorseRacing && isAllPanelExc ? { min: 100, max: 100000, maxb: 100000 } : {}),
  //           status: "SUSPENDED",
  //           section: Array.isArray(item?.section)
  //             ? item.section.map((sec) => ({
  //               ...sec,
  //               ...(isHorseRacing && isAllPanelExc ? { min: 100, max: 100000 } : {}),
  //               gstatus: "SUSPENDED",
  //               gscode: 0,
  //             }))
  //             : item?.section,
  //         }));
  //       });
  //     }
  //     setIsLoading(false);
  //   } catch (error) {
  //     console.error("Error fetching game deltas:", error);
  //     setIsLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   connectSocket();
  //   return () => {
  //     disconnectSocket();
  //   };
  // }, []);
  const fetchGameData = async () => {
    try {
      const payload = {
        etid: gameEtId,
        gmid: gameId,
        vir: true,
      };

      const data = await getGamePrivateRecords(payload);

      if (data) {
        setGameData(data);
      } else {
        setGameData((prev) => {
          if (!prev || !Array.isArray(prev)) return prev;

          return prev.map((item) => ({
            ...item,
            status: "SUSPENDED",
            section: Array.isArray(item?.section)
              ? item.section.map((sec) => ({
                ...sec,
                gstatus: "SUSPENDED",
                gscode: 0,
              }))
              : item?.section,
          }));
        });
      }

      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching game deltas:", error);
      setIsLoading(false);
    }
  };

  const fetchCurrentIp = async () => {
    try {
      const currentIp = await getCurrentIp();
      setCurrentId(currentIp?.ip);
    } catch (error) { }
  };
  const checkGame = async () => {
    try {
      const res = await checkGameRequest({ gmid: gameId, etid: gameEtId });
      setGameRecord(res);
      console.log("Check Game Response:", res);
    } catch (error) {
      if (!error?.data?.isActive) {
        navigation("/");
      }
    }
  };
  useEffect(() => {
    setIsLoading(true);
    fetchCurrentIp();
    const data = getLocalStorage();
    const user = data?.user;
    if (!gameId && !gameId?.length > 0) {
      // update logic here or redirect to list
      // notFound();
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
    fetchGameDeltas(user);
    fetchGameData();
    if (user?.role?.length > 0) {
      fetchBookBet();
      fetchButtonList();
    }
    // const intervalGameScore = setInterval(() => {
    //   fetchSportScoreDeltas();
    // }, 10000);
    const interval = setInterval(() => {
      fetchGameData();
    }, 450);
    fetchHighlightProductData();
    return () => {
      clearInterval(interval);
      // clearInterval(intervalGameScore);
      clearTimeout(checkTimeout);
      isMounted = false;
    };
  }, [gameId]);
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

  const handleBetSelect = (bet, o, data, extraProps) => {
    if (!user?.role?.length > 0) {
      showToast.error("Please login to access!");
      return;
    }
    if (user?.betLock) {
      showToast.error("Your betting access is locked. Please contact support.");
      return;
    }
    const isRemoved =
      String(bet?.gstatus || "").toUpperCase() === "REMOVED" ||
      String(bet?.status || "").toUpperCase() === "REMOVED" ||
      (Boolean(bet?.rdt) && Number(bet?.adfa) > 0);
    if (isRemoved) {
      showToast.error("Runner is removed.");
      return;
    }
    const isSuspended = isHorseRacing
      ? data?.status === "SUSPENDED" ||
      (bet?.gstatus?.length > 0
        ? !["ACTIVE", "OPEN"].includes(bet?.gstatus)
        : false)
      : bet?.gstatus?.length > 0
        ? !["ACTIVE", "OPEN"].includes(bet?.gstatus)
        : data?.status === "SUSPENDED";

    if (isSuspended) {
      showToast.error("Market is suspended.");
      return;
    }
    // if (extraProps?.customBetType !== "cashoutBet" && ((data?.gtype === "match" && parseFloat(o?.odds) > 4) || (data?.gtype === "match1" && parseFloat(o?.odds) > 400))) { showToast.error(data?.gtype === "match" ? "Odds more than 4 are not allowed." : "Bookmaker odds more than 400 are not allowed."); return; } // 2026-08-26 Added bet restriction logic for match odds and bookmaker stake.
    if (!isAllPanelExc && extraProps?.customBetType !== "cashoutBet" && extraProps?.customBetType !== "combinedBet" && ((data?.gtype === "match" && parseFloat(o?.odds) > 4) || (data?.gtype === "match1" && parseFloat(o?.odds) > 400))) { showToast.error(data?.gtype === "match" ? "Odds more than 4 are not allowed." : "Bookmaker odds more than 400 are not allowed."); return; } // 2026-08-26 Added bet restriction logic for match odds and bookmaker stake.
    // const adjustedBet =
    //   isHorseRacing && isAllPanelExc
    //     ? { ...bet, min: bet?.min || 100, max: bet?.max || 100000 }
    //     : bet;
    // const adjustedData =
    //   isHorseRacing && isAllPanelExc
    //     ? { ...data, min: 100, max: 100000, maxb: 100000 }
    //     : data;
    setStake(0);
    setSelectedBet({
      bet,
      odds: o,
      data,
      ...extraProps,
    });
    setStake(0);
    setSelectedBet({ bet: adjustedBet, odds: o, data: adjustedData, ...extraProps });
  };

  const cleanNumber = (val) => {
    if (val === undefined || val === null) return 0;
    const cleaned = String(val).replace(/[,₹$£]/g, "").trim();
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
  };

  const parseFormattedAmount = (formattedStr) => {
    if (!formattedStr) return 0;
    const str = String(formattedStr).trim().toUpperCase();
    if (str.endsWith("K")) {
      const val = parseFloat(str.replace("K", ""));
      return val * 1000;
    }
    if (str.endsWith("L")) {
      const val = parseFloat(str.replace("L", ""));
      return val * 100000;
    }
    return parseFloat(str) || 0;
  };

  const formatAmountHelper = (num) => {
    num = Number(num);
    if (num >= 100000) {
      return (num / 100000) % 1 === 0
        ? `${num / 100000}L`
        : `${(num / 100000).toFixed(1)}L`;
    } else if (num >= 1000) {
      return (num / 1000) % 1 === 0
        ? `${num / 1000}k`
        : `${(num / 1000).toFixed(1)}k`;
    }
    return num % 1 === 0 ? String(num) : num?.toFixed(2);
  };

  const handleBetSubmit = async (profit = 0, odds) => {
    const currentMarket = gameData?.find((m) => String(m?.mid) === String(selectedBet?.data?.mid));

    const isCombinedBet =
      selectedBet?.customBetType === "combinedBet" ||
      selectedBet?.isCombined ||
      selectedBet?.bet?.isCombined;

    if (isCombinedBet) {
      const runners = selectedBet?.combinedRunners || [];
      if (!runners.length) return;

      const anyRemoved = runners.some((r) => {
        const liveRunner = currentMarket?.section?.find((s) => String(s?.sid) === String(r?.sid));
        return (
          String(liveRunner?.gstatus || "").toUpperCase() === "REMOVED" ||
          String(liveRunner?.status || "").toUpperCase() === "REMOVED" ||
          (Boolean(liveRunner?.rdt) && Number(liveRunner?.adfa) > 0)
        );
      });
      if (anyRemoved) {
        showToast.error("One or more runners are removed.");
        return;
      }
      const anySuspended = runners.some((r) => {
        const liveRunner = currentMarket?.section?.find((s) => String(s?.sid) === String(r?.sid));
        return isHorseRacing
          ? liveRunner?.gstatus?.length > 0
            ? !["ACTIVE", "OPEN"].includes(liveRunner?.gstatus)
            : false
          : liveRunner?.gstatus?.length > 0
            ? !["ACTIVE", "OPEN"].includes(liveRunner?.gstatus)
            : currentMarket?.status === "SUSPENDED";
      });
      if (anySuspended || currentMarket?.status === "SUSPENDED") {
        showToast.error("Market is suspended.");
        return;
      }

      const totalStake = cleanNumber(stake);
      if (totalStake <= 0) {
        showToast.error("Please enter a valid stake.");
        return;
      }

      let min = ["match", "match1", "cricketcasino"].includes(selectedBet?.data?.gtype)
        ? selectedBet?.data?.min
        : selectedBet?.bet?.min;
      let max =
        selectedBet?.data?.gtype === "match"
          ? (selectedBet?.data?.maxb > 0 ? selectedBet?.data?.maxb : selectedBet?.data?.max)
          : ["match1", "cricketcasino"].includes(selectedBet?.data?.gtype)
            ? selectedBet?.data?.max
            : selectedBet?.bet?.max;
      const baseMinPerRunner = 100;
      const minTotalStake = runners.length * baseMinPerRunner; // 200 for 2 runners
      min = minTotalStake;
      max = 100000;

      if (totalStake < minTotalStake) {
        showToast.error(`Minimum bet amount is ${minTotalStake}.`);
        return;
      }
      if (max > 0 && totalStake > max) {
        showToast.error(`Maximum bet amount is ${formatAmountHelper(max)}.`);
        return;
      }

      let individualStakes = calculateCombinedRunnersStakes(runners, totalStake, baseMinPerRunner);

      const betType = selectedBet?.odds?.otype || "back";
      const isLay = betType === "lay";

      try {
        let lastResponse = null;
        for (let i = 0; i < runners.length; i++) {
          const runner = runners[i];
          const runnerStake = individualStakes[i];
          if (runnerStake <= 0) continue;
          const runnerOdds = Number(runner.odds);
          const runnerProfit = isLay
            ? runnerStake
            : ((runnerOdds - 1) * runnerStake).toFixed(2);

          const payload = {
            etid: gameEtId,
            cid: gameDetailPrivate?.cid,
            gameId: gameId,
            marketId: selectedBet?.data?.mid,
            sectionId: runner.sid,
            uRate: runnerOdds,
            oRate: runnerOdds,
            amount: runnerStake,
            betType: betType,
            nat: runner.nat,
            eventName: gameDetailPrivate?.ename,
            cname: gameDetailPrivate?.cname,
            marketName: selectedBet?.data?.mname,
            sectionName: runner.nat,
            gType: selectedBet?.data?.gtype,
            profit: runnerProfit,
            size: runner?.size || 0,
            min: baseMinPerRunner,
            max: max,
            customBetType: undefined,
            iscc:
              (Array.isArray(gameDetailPrivate)
                ? gameDetailPrivate[0]?.iscc
                : gameDetailPrivate?.iscc) ??
              cricketTvDetailsRef.current?.iscc ??
              0,
          };
          const response = await placeBetRequest(payload);
          lastResponse = response;
        }
        showToast.success(lastResponse?.message || "Bet placed Successfully");
        fetchBookBet();
      } catch (error) {
        showToast.error(error?.message || "Failed to place bet.");
        fetchBookBet();
      }
      setSelectedBet(null);
      setStake(0);
      return;
    }

    const currentRunner = currentMarket?.section?.find((s) => String(s?.sid) === String(selectedBet?.bet?.sid));
    const isRunnerRemoved =
      String(currentRunner?.gstatus || "").toUpperCase() === "REMOVED" ||
      String(currentRunner?.status || "").toUpperCase() === "REMOVED" ||
      (Boolean(currentRunner?.rdt) && Number(currentRunner?.adfa) > 0);
    if (isRunnerRemoved) {
      showToast.error("Runner is removed.");
      return;
    }
    const isRunnerSuspended = isHorseRacing
      ? currentMarket?.status === "SUSPENDED" ||
      (currentRunner?.gstatus?.length > 0
        ? !["ACTIVE", "OPEN"].includes(currentRunner?.gstatus)
        : false)
      : currentRunner?.gstatus?.length > 0
        ? !["ACTIVE", "OPEN"].includes(currentRunner?.gstatus)
        : currentMarket?.status === "SUSPENDED";

    if (isRunnerSuspended) {
      showToast.error("Market is suspended.");
      return;
    }
    // if (selectedBet?.customBetType !== "cashoutBet" && ((selectedBet?.data?.gtype === "match" && parseFloat(odds ?? selectedBet?.odds?.odds) > 4) || (selectedBet?.data?.gtype === "match1" && parseFloat(odds ?? selectedBet?.odds?.odds) > 400))) { showToast.error(selectedBet?.data?.gtype === "match" ? "Odds more than 4 are not allowed." : "Bookmaker odds more than 400 are not allowed."); return; } // 2026-08-26 Added bet restriction logic for match odds and bookmaker stake.
    // ----------------------updated on 30th oct------------------
    //  if (!window?.location?.hostname?.includes("allpanelexc.com") && !config?.domain?.includes("allpanelexc.com") && selectedBet?.customBetType !== "cashoutBet" && ((selectedBet?.data?.gtype === "match" && parseFloat(odds ?? selectedBet?.odds?.odds) > 4) || (selectedBet?.data?.gtype === "match1" && parseFloat(odds ?? selectedBet?.odds?.odds) > 400))) { showToast.error(selectedBet?.data?.gtype === "match" ? "Odds more than 4 are not allowed." : "Bookmaker odds more than 400 are not allowed."); return; } // 2026-08-26 Added bet restriction logic for match odds and bookmaker stake.
    if (!isAllPanelExc && selectedBet?.customBetType !== "cashoutBet" && ((selectedBet?.data?.gtype === "match" && parseFloat(odds ?? selectedBet?.odds?.odds) > 4) || (selectedBet?.data?.gtype === "match1" && parseFloat(odds ?? selectedBet?.odds?.odds) > 400))) { showToast.error(selectedBet?.data?.gtype === "match" ? "Odds more than 4 are not allowed." : "Bookmaker odds more than 400 are not allowed."); return; } // 2026-08-26 Added bet restriction logic for match odds and bookmaker stake.
    /*
    const exposureLimit = Number(user?.exp_limit || 0);
    const currentExposure = Math.abs(Number(user?.exp || 0));
    const currentStake = Number(stake || 0);

    const remainingExposure = exposureLimit - currentExposure;

    console.log({
      exposureLimit,
      currentExposure,
      remainingExposure,
      currentStake,
    });

    if (remainingExposure <= 0) {
      showToast.error("Exposure limit reached.");
      return;
    }

    if (currentStake > remainingExposure) {
      showToast.error(
        `Maximum allowed bet is ${remainingExposure}.`
      );
      return;
    }
    */
    //  ---------------backend logic ---------------------?
    // let expBal = 0;
    // if (["match", "match1"].includes(selectedBet?.data?.gtype)) {
    //   const spotsData = bookBet?.spotsData?.find(
    //     (s) => String(s?.mid) === String(selectedBet?.data?.mid)
    //   );

    //   const sections = selectedBet?.data?.section || [];
    //   const currentWorstCase = sections.reduce((worst, item) => {
    //     const matched = spotsData?.sdata?.find((d) => String(d?.sid) === String(item?.sid));
    //     const amount = Number(matched?.amount || 0);
    //     return amount < worst ? amount : worst;
    //   }, 0);

    //   const projectedWorstCase = sections.reduce((worst, item) => {
    //     const matched = spotsData?.sdata?.find((d) => String(d?.sid) === String(item?.sid));
    //     const currentAmount = Number(matched?.amount || 0);

    //     const isLay = selectedBet?.odds?.otype === "lay";
    //     const isMatchedSid = selectedBet?.bet?.sid === item?.sid;
    //     const oddsVal = Number(selectedBet?.odds?.odds || 0);
    //     const stakeVal = Number(stake || 0);

    //     let delta = 0;
    //     if (selectedBet?.data?.gtype === "match1") {
    //       if (isMatchedSid) {
    //         delta = isLay ? -((stakeVal * oddsVal) / 100) : (stakeVal * oddsVal) / 100;
    //       } else {
    //         delta = isLay ? stakeVal : -stakeVal;
    //       }
    //     } else {
    //       if (isMatchedSid) {
    //         delta = isLay ? -(stakeVal * (oddsVal - 1)) : stakeVal * (oddsVal - 1);
    //       } else {
    //         delta = isLay ? stakeVal : -stakeVal;
    //       }
    //     }

    //     const projectedAmount = currentAmount + delta;
    //     return projectedAmount < worst ? projectedAmount : worst;
    //   }, 0);

    //   expBal = projectedWorstCase - currentWorstCase;
    // } else {
    //   expBal = -Number(stake || 0);
    // }

    // const userBalance = Number(user?.balance || user?.availableBalance || 0);
    // const currentExpVal = Number(user?.exp || 0);
    // const expLimit = Number(user?.exp_limit || 0);

    // const newExposure = Math.abs(currentExpVal + expBal);

    // if (expBal < 0) {
    //   if (expLimit > 0 && newExposure > expLimit) {
    //     showToast.error(`Exposure limit is low. Your limit is ${expLimit}, current exposure is ${Math.abs(currentExpVal)}.`);
    //     return;
    //   }

    //   const currentBuffer = Number((userBalance + currentExpVal).toFixed(2));
    //   const projectedBuffer = Number((currentBuffer + expBal).toFixed(2));

    //   if (projectedBuffer < -0.01) {
    //     showToast.error("Insufficient balance.");
    //     return;
    //   }
    // }
    // -------------------------------------------------

    // let min = ["match", "match1"].includes(selectedBet?.data?.gtype)
    //   ? selectedBet?.data?.min > 0
    //     ? selectedBet?.data?.min
    //     : selectedBet?.data?.min
    //   : selectedBet?.bet?.min;
    // let max = ["match", "match1"].includes(selectedBet?.data?.gtype)
    //   ? selectedBet?.data?.maxb > 0
    //     ? selectedBet?.data?.maxb
    //     : selectedBet?.data?.max
    //   : selectedBet?.bet?.max;


    let min = ["match", "match1", "cricketcasino"].includes(selectedBet?.data?.gtype)
      ? selectedBet?.data?.min
      : selectedBet?.bet?.min;
    let max =
      selectedBet?.data?.gtype === "match"
        ? (selectedBet?.data?.maxb > 0 ? selectedBet?.data?.maxb : selectedBet?.data?.max)
        : ["match1", "cricketcasino"].includes(selectedBet?.data?.gtype)
          ? selectedBet?.data?.max
          : selectedBet?.bet?.max;

    // if (isHorseRacing && isAllPanelExc) {
    //   min = 100;
    //   max = 100000;
    // }

    const stakeVal = cleanNumber(stake);
    const minVal = parseFormattedAmount(formatAmountHelper(cleanNumber(min)));
    const maxVal = parseFormattedAmount(formatAmountHelper(cleanNumber(max)));

    if (minVal > 0 && stakeVal < minVal) {
      showToast.error(`Minimum bet amount is ${formatAmountHelper(min)}.`);
      return;
    }
    if (maxVal > 0 && stakeVal > maxVal) {
      showToast.error(`Maximum bet amount is ${formatAmountHelper(max)}.`);
      return;
    }
    try {
      const payload = {
        etid: gameEtId,
        cid: gameDetailPrivate?.cid,
        gameId: gameId,
        marketId: selectedBet?.data?.mid,
        sectionId: selectedBet?.bet?.sid,
        uRate: odds ?? selectedBet?.odds?.odds,
        oRate: odds ?? selectedBet?.odds?.odds,
        amount: stake,
        betType: selectedBet?.odds?.otype,
        nat: selectedBet?.bet?.nat,
        eventName: gameDetailPrivate?.ename,
        cname: gameDetailPrivate?.cname,
        marketName: selectedBet?.data?.mname,
        sectionName: selectedBet?.bet?.nat,
        gType: selectedBet?.data?.gtype,
        // profit: profit,
        profit: profit === "-" ? 0 : profit,
        size: selectedBet?.odds?.size,
        min: min,
        max: max,
        customBetType: selectedBet?.customBetType,
        iscc:
          (Array.isArray(gameDetailPrivate)
            ? gameDetailPrivate[0]?.iscc
            : gameDetailPrivate?.iscc) ??
          cricketTvDetailsRef.current?.iscc ??
          0,
      };
      const response = await placeBetRequest(payload);
      showToast.success(response?.message);
      fetchBookBet();
    } catch (error) {
      showToast.error(error?.message);
    }
    setSelectedBet(null);
    setStake(0);
  };

  const handleBetReset = () => {
    setSelectedBet(null);
    setStake(0);
  };
  const [scorecardUrl, setScorecardUrl] = useState("");
  const getDefaultScorecardHeight = (etid) => {
    if (String(etid) === "4") return 155;
    return ["1", "2", "8"].includes(String(etid)) ? 250 : 215;
  };

  const scorecardIframeRef = useRef(null);
  const lastMousePosRef = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const [scorecardHeight, setScorecardHeight] = useState(
    getDefaultScorecardHeight(gameEtId)
  );

  useEffect(() => {
    setScorecardHeight(getDefaultScorecardHeight(gameEtId));
  }, [gameEtId]);

  // --- Toggle click/unclick logic for scorecard (commented out for now) ---
  /*
  useEffect(() => {
    const handlePointer = (e) => {
      if (!scorecardIframeRef.current) return;
      const rect = scorecardIframeRef.current.getBoundingClientRect();
      lastMousePosRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        width: rect.width,
        height: rect.height,
      };
    };

    window.addEventListener("pointermove", handlePointer, { passive: true });
    window.addEventListener("mousemove", handlePointer, { passive: true });
    window.addEventListener("pointerdown", handlePointer, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointer);
      window.removeEventListener("mousemove", handlePointer);
      window.removeEventListener("pointerdown", handlePointer);
    };
  }, []);

  useEffect(() => {
    let focusResetTimer = null;
    const handleWindowBlur = () => {
      // When the user clicks inside the scorecard iframe, window loses focus to the iframe
      setTimeout(() => {
        if (document.activeElement === scorecardIframeRef.current) {
          console.log("🔔 [Scorecard Iframe Click Detected]");
          setScorecardHeight((prev) => {
            const currentH = prev || 155;
            // 1. If currently at collapsed / base height (<= 180px, e.g. 155px):
            // Clicking the arrow opens it to 295px
            if (currentH <= 180) {
              return 295;
            }

            // 2. If currently expanded (295px or 500px):
            // Clicking bottom icons (Lineup, Commentary, Charts, Partnerships, Score) MUST keep it expanded!
            // Lineup / detail tabs -> 470px
            // Score tab (leftmost ~20%) -> 295px
            const { x, width } = lastMousePosRef.current;
            const xRatio = width > 0 ? x / width : 0.5;
            if (xRatio < 0.2) {
              return 295; // Score tab selected
            }
            return 470; // Lineup, Commentary, Scorecard, Charts, Partnerships selected
          });

          // Softly re-focus window after user click has finished so subsequent clicks are also detected
          clearTimeout(focusResetTimer);
          focusResetTimer = setTimeout(() => {
            try {
              if (scorecardIframeRef.current) {
                scorecardIframeRef.current.blur();
              }
              window.focus();
            } catch { }
          }, 350);
        }
      }, 50);
    };

    window.addEventListener("blur", handleWindowBlur);
    return () => {
      clearTimeout(focusResetTimer);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, []);
  */

  const applyScorecardHeight = (val) => {
    let h = Math.round(val);
    if (h >= 40 && h <= 1500) {
      setScorecardHeight(h);
    }
  };

  const handleScorecardLoad = () => {
    // Send resize connect handshake to cloudfront scoreboard embed
    try {
      scorecardIframeRef.current?.contentWindow?.postMessage(
        { type: "scoreboard:resize:connect", version: 1 },
        "*"
      );
    } catch { }

    try {
      const doc = scorecardIframeRef.current?.contentDocument;
      if (doc && doc.body) {
        console.log("🔔 [Scorecard iframe is same-origin!] Attaching observers.");
        const updateHeight = () => {
          try {
            const h = doc.body.scrollHeight || doc.documentElement.scrollHeight || 0;
            if (h > 0) applyScorecardHeight(h);
          } catch { }
        };
        const observer = new MutationObserver(updateHeight);
        observer.observe(doc.body, { childList: true, subtree: true, attributes: true });
        doc.addEventListener("click", () => {
          setTimeout(updateHeight, 50);
          setTimeout(updateHeight, 250);
        });
        updateHeight();
      }
    } catch {
      // Cross-origin iframe (expected)
    }
  };

  useEffect(() => {
    const sendConnect = () => {
      try {
        scorecardIframeRef.current?.contentWindow?.postMessage(
          { type: "scoreboard:resize:connect", version: 1 },
          "*"
        );
      } catch { }
    };

    sendConnect();
    const t1 = setTimeout(sendConnect, 300);
    const t2 = setTimeout(sendConnect, 800);
    const t3 = setTimeout(sendConnect, 1500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [gameId, scorecardUrl]);

  useEffect(() => {
    const findHeightInObject = (obj, depth = 0) => {
      if (!obj || typeof obj !== "object" || depth > 3) return null;
      for (const key of Object.keys(obj)) {
        const val = obj[key];
        if (/height/i.test(key) || key === "h") {
          const num = parseFloat(val);
          if (!isNaN(num) && num >= 70 && num <= 2500) return num;
        }
        if (typeof val === "object" && val !== null) {
          const found = findHeightInObject(val, depth + 1);
          if (found !== null) return found;
        }
      }
      return null;
    };

    const handleScorecardMessage = (event) => {
      try {
        let data = event.data;
        if (!data) return;
        console.log("🔔 [Scorecard PostMessage Received]:", event.origin, data);

        // Direct cloudfront scoreboard embed resize protocol
        if (data?.type === "scoreboard:resize" && Number.isFinite(data?.height)) {
          const h = Math.round(data.height);
          if (h >= 40 && h <= 2500) {
            setScorecardHeight(h);
            return;
          }
        }

        // Parse JSON string if applicable
        if (typeof data === "string") {
          try {
            data = JSON.parse(data);
          } catch {
            // Check iframe-resizer format e.g. "[iFrameSizer]...:height:..."
            if (data.includes("[iFrameSizer]")) {
              const parts = data.split(":");
              for (let i = 1; i < parts.length; i++) {
                const h = parseFloat(parts[i]);
                if (!isNaN(h) && h >= 70 && h <= 2500) {
                  applyScorecardHeight(h);
                  return;
                }
              }
            }

            // Pattern like "height: 450" or "450" or "450px"
            const match = data.match(/(?:height|h)?[:=]?\s*(\d+(?:\.\d+)?)\s*(?:px)?$/i);
            if (match) {
              const val = parseFloat(match[1]);
              if (!isNaN(val) && val >= 70 && val <= 2500) {
                applyScorecardHeight(val);
                return;
              }
            }
          }
        }

        // Direct numeric message
        if (typeof data === "number") {
          if (data >= 70 && data <= 2500) {
            applyScorecardHeight(data);
            return;
          }
        }

        // Object payload
        if (typeof data === "object" && data !== null) {
          // 1. If exact height is found in the payload, use it
          const foundHeight = findHeightInObject(data);
          if (foundHeight !== null) {
            applyScorecardHeight(foundHeight);
            return;
          }

          // 2. Check for explicit tab names
          const tab = (data.tab || data.activeTab || data.selectedTab || data.name || data.type || "").toString().toLowerCase();
          if (tab) {
            if (
              tab.includes("lineup") ||
              tab.includes("squad") ||
              tab.includes("partnership") ||
              tab.includes("chart") ||
              tab.includes("scorecard") ||
              tab.includes("commentary")
            ) {
              applyScorecardHeight(470);
              return;
            } else if (tab.includes("score")) {
              applyScorecardHeight(295);
              return;
            }
          }

          // 3. Check for boolean expand/collapse actions
          if (data.expanded === false || data.isExpanded === false || data.type === "collapse" || data.action === "collapse") {
            applyScorecardHeight(155);
            return;
          }
          if (data.expanded === true || data.isExpanded === true || data.type === "expand" || data.action === "expand") {
            applyScorecardHeight(295);
            return;
          }
        }
      } catch (err) {
        console.error("Error handling scorecard message:", err);
      }
    };

    window.addEventListener("message", handleScorecardMessage);
    return () => {
      window.removeEventListener("message", handleScorecardMessage);
    };
  }, [gameEtId]);
  // useEffect(() => {
  //   const getScorecardUrl = async () => {
  //     try {
  //       const response = await axios.get(import.meta.env.VITE_SCORECARD_API, {
  //         params: {
  //           key: import.meta.env.VITE_SCORECARD_KEY,
  //           etid: gameEtId,
  //           gmid: gameId,
  //         },
  //       });

  //       if (response.data?.scorecard_url) {
  //         setScorecardUrl(response.data.scorecard_url);
  //       }
  //     } catch (error) {
  //       console.error("Error fetching scorecard:", error);
  //     }
  //   };

  //   if (gameId) {
  //     getScorecardUrl();
  //   }
  // }, [gameId]);
  const [streamUrl, setStreamUrl] = useState("");
  const [streamLoading, setStreamLoading] = useState(false);
  const fetchCricketTvData = async () => {
    try {
      setStreamLoading(true);

      const res = await getCricketTvData({
        gmid: gameId,
      });
      setStreamUrl(res?.stream_url || "");
    } catch (error) {
      console.error("Error fetching cricket TV data:", error);
      setStreamUrl("");
    } finally {
      setStreamLoading(false);
    }
  };
  useEffect(() => {
    fetchCricketTvData();
  }, []);
  const liveTvIframe = useMemo(() => {
    console.log("Live TV URL:", streamUrl, "Game Detail Private:", gameDetailPrivate, "Game ID:", gameId);
    return (
      <div className="live-tv">
        {tv === true && (
          // <iframe
          //   // src={`${import.meta.env.VITE_API_SPORTS_VIDEO_STREAMING_URL}?gmid=${gameDetailPrivate?.gmid ?? gameId}`}
          //   // src="https://live.cricketid.xyz/directStream?gmid=526545242&key=D247yfhffia1bjqbdj3821qdqd085313xadqd"
          //   src={`${import.meta.env.VITE_DTV_URL}?gmid=${gameDetailPrivate?.gmid ?? gameId}`}

          //   allow="autoplay"
          //   style={{ width: "100%", border: "0px" }}
          // ></iframe>
          <iframe
            src={streamUrl}
            allow="autoplay"
            style={{
              width: "100%",
              // height: "100%",
              border: "0",
            }}
          />
        )}
      </div>
    );
  }, [streamUrl, tv, gameDetailPrivate, gameId]);

  const calculateProfit = (row) => {
    //     const rate = Number(row?.uRate || 0);
    // const amount = Number(row?.amount || 0);
    const gType = String(row?.gType || row?.gtype || "").toLowerCase();
    const marketName = String(row?.marketName || row?.market_name || row?.mname || "").trim().toLowerCase();

    if (gType === "fancy1" || gType === "fancy1_m" || marketName === "fancy1" || marketName === "fancy1_m") {
      return "-";
    }

    const rate = Number(row?.uRate || 0);
    const amount = Number(row?.amount || 0);

    // Specifically for Normal market:
    // BLUE BET: profit = size * amount / 100, loss = amount
    // PINK BET: profit = amount, loss = size * amount / 100
    if (marketName === "normal" || marketName === "normal1" || cleanNormal1(marketName) === "normal") {
      const isLay = String(row?.betType || "").toLowerCase() === "lay";
      const sizeVal = Number(
        row?.size ?? (isLay ? (row?.lsize ?? row?.rate ?? 100) : (row?.bsize ?? row?.rate ?? 100))
      );
      return ((sizeVal * amount) / 100).toFixed(2);
    }

    if (marketName.includes("bookmaker") || gType === "match1") {
      return ((rate / 100) * amount).toFixed(2);
    }

    if (
      gType === "fancy" ||
      //  gType === "fancy1" ||
      gType === "khado" ||
      gType === "meter"
    ) {
      let size;

      if (gType === "khado" || gType === "meter") {
        size = Number(row?.size || 0);
        // } else if (gType === "fancy" || gType === "fancy1") {
      } else if (gType === "fancy") {
        size = Number(row?.lsize || 0);
      }

      if (size > 0) {
        return ((size / 100) * amount).toFixed(2);
      }

      return (rate * amount).toFixed(2);
    }

    return ((rate - 1) * amount).toFixed(2);
  };

  const bookBetting = useMemo(() => {
    return (
      bookBet?.bets?.map((item) => {
        const bettingClass = item?.betType === "lay" ? "lay" : "back";
        const isLay = String(item?.betType || "").toLowerCase() === "lay";
        const isFancy1 = ["fancy1", "fancy1_m"].includes(String(item?.gType || item?.gtype || item?.marketName || "").toLowerCase());
        const profit = calculateProfit(item);
        const amount = item?.amount ?? 0;
        const cleanMName = cleanMarketDisplay(item?.marketName);
        const cleanSecName = cleanMarketDisplay(item?.sectionName);
        const showMarketName = [
          "Bookmaker",
          "Bookermaker 2",
          "MATCH_ODDS",
        ].includes(cleanMName) || [
          "Bookmaker",
          "Bookmaker1",
          "MATCH_ODDS",
        ].includes(item?.marketName);

        return {
          "Matched Bet": (
            <div className={bettingClass}>
              {`${item?.marketName === "TIED_MATCH" ? "TYE / " : ""
                }${cleanSecName}${showMarketName ? ` / ${cleanMName}` : ""
                }${item?.gType === "fancy" || cleanMName === "Normal"
                  ? ` / ${item?.size}`
                  : item?.gType === "oddeven"
                    ? item?.betType === "lay"
                      ? " / ODD"
                      : " / EVEN"
                    : ""
                }`}
            </div>
          ),
          Odds: <div className={bettingClass}>{item?.uRate}</div>,
          Stake: <div className={bettingClass}>{amount}</div>,
          Profit: (
            <div className={`text-right ${bettingClass}`}>
              {isFancy1 ? "-" : (isLay ? amount : profit)}
            </div>
          ),
          Loss: (
            <div className={`text-right ${bettingClass}`}>
              {isFancy1 ? amount : (isLay ? profit : amount)}
            </div>
          ),
        };
      }) ?? []
    );
  }, [bookBet]);

  const show_other_fancies = useMemo(() => {
    if (gameEtId === "1" || gameEtId === "2" || gameEtId === "8") {
      return config?.show_other_fancies
    }
    return true;
  }, [config, gameEtId]);

  const checkScoreAvailability = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_SPORTS_VIDEO_STREAMING_URL}?gmid=${gameId}`
      );

      const html = await res.text();

      const containsImg =
        html.includes("<img");

      const containsIframe =
        html.includes("<iframe");

      setShowScoreIframe(
        containsIframe && !containsImg
      );

    } catch (error) {
      console.log(
        "Score iframe check failed:",
        error
      );

      setShowScoreIframe(false);
    }
  };
  useEffect(() => {
    if (tv === true && gameId) {
      checkScoreAvailability();
    }
  }, [tv, gameId]);
  const fetchSportScoreDeltas = async () => {
    try {
      const res = await getSportDetails({
        etid: gameEtId,
        gmid: gameId,
      });

      if (res?.scorecard_url) {
        setScorecardUrl(res.scorecard_url);
      }
    } catch (err) {
      console.error("Stream API Error:", err);
      setScorecardUrl("");
    } finally {
      setStreamLoading(false);
    }
  };

  useEffect(() => {
    fetchSportScoreDeltas()
  }, [])

  const isSportExchange = typeof window !== "undefined" && !window.location.hostname.includes("allpanelex.site");
  const hasExposure = !!selectedBet && isSportExchange && selectedBet?.data?.gtype === "match1" && !!bookBet?.spotsData?.some((s) => String(s.mid) === String(selectedBet?.data?.mid));
  console.log(gameDetailPrivate, 'cnamamam')

  return (
    <div className="casino-page w-100">
      <div className="center-container">
        <div className="casino-page-container ball-by-ball">
          {!isHorseRacing && (
            <CasinoHeader
              title={gameDetailPrivate?.ename ?? ""}
              onClick={null}
              showRoundId={false}
              roundId={gameDetailPrivate?.stime ?? ""}
            />
          )}
          
          <div className="d-xl-none">
            {tv === true && showTvMobile && (
              <div className="mb-2">
                {user?.role === "demo" ? (
                  <img
                    src="/demolock1.webp"
                    alt="Live Match"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  liveTvIframe
                )}
              </div>
            )}
          </div>
          {isHorseRacing ? (
            activeTab === "ODDS" && (
              <HorseRacingBanner
                gameDetailPrivate={gameDetailPrivate}
                gameData={gameData}
              />
            )
          ) : (
            scorecardUrl &&
            activeTab === "ODDS" && (
              <div
                className={`scorestats ${["1", "2", "8"].includes(String(gameEtId)) ? "etid-250" : ""}`}
                data-etid={gameEtId}
                style={{
                  position: "relative",
                  height: scorecardHeight ? `${scorecardHeight}px` : `${getDefaultScorecardHeight(gameEtId)}px`,
                  minHeight: scorecardHeight ? `${scorecardHeight}px` : (["1", "2", "8"].includes(String(gameEtId)) ? "250px" : (String(gameEtId) === "4" ? "160px" : "125px")),
                  maxHeight: scorecardHeight ? `${scorecardHeight}px` : `${getDefaultScorecardHeight(gameEtId)}px`,
                  transition: "height 0.25s ease, max-height 0.25s ease",
                  overflow: "hidden",
                }}
              >
                {/* Toggle button overlay ONLY when expanded: clicking where the cursor is collapses back to 155px */}
                {/* {String(gameEtId) === "4" && (scorecardHeight || 155) > 180 && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setScorecardHeight(155);
                      if (scorecardIframeRef.current) {
                        try {
                          scorecardIframeRef.current.blur();
                        } catch { }
                      }
                    }}
                    style={{
                      position: "absolute",
                      top: "112px",
                      right: "0px",
                      width: "48px",
                      height: "40px",
                      cursor: "pointer",
                      zIndex: 10,
                      background: "transparent",
                    }}
                    title="Collapse scorecard"
                  />
                )} */}
                <iframe
                  ref={scorecardIframeRef}
                  onLoad={handleScorecardLoad}
                  // src={`https://scorecard.daimond-api.site/?etid=${gameEtId}&gmid=${gameId}${String(gameEtId) === "4" ? "&v=6&theme=dark" : ""
                  //   }`}
                  src={`https://dzfytm4o128av.cloudfront.net/embed/${gameId}?theme=dark`}
                  frameBorder="0"
                  scrolling="no"
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "block",
                    border: 0,
                    overflow: "hidden",
                  }}
                ></iframe>
              </div>
            )
          )}
          <CasinoTitleHeaderMobile
            activeTab={activeTab}
            placedBetCount={bookBet?.bets?.length ?? 0}
            gameTabLabel={"ODDS"}
            placedBetLabel={"MATCHED BET"}
            roundId=""
            onTabChange={setActiveTab}
            tv={tv}
            showTvMobile={showTvMobile}
            onTvToggle={() => setShowTvMobile((prev) => !prev)}
          />
          {activeTab === "ODDS" ? (
            <div
              className={`casino-detail game-details-page-container position-relative ${sport?.[gameEtId]}`}
            >
              {sortedGameData?.length > 0 &&
                sortedGameData
                  // ?.filter((item) => gameRecord?.bet_config?.[item?.gtype])
                  ?.map((item, index) => {
                    const mnameCleanLower = cleanMarketDisplay(item?.mname)?.toLocaleLowerCase();
                    if (!show_other_fancies && !["match_odds", "bookmaker"].includes(mnameCleanLower) && item?.gtype !== "match1") {
                      const isFootballUnder = gameEtId === "1" && item?.mname?.toLocaleLowerCase()?.includes("under");
                      if (!isFootballUnder) return null;
                    }

                    const isMatchOdds =
                      String(item?.mname || "").toUpperCase().replace(/\s+/g, "_") === "MATCH_ODDS" &&
                      item?.gtype === "match";

                    const combinedRunners = isMatchOdds
                      ? item?.section?.filter((s) => selectedRunnerIds.includes(String(s?.sid)))
                      : [];

                    return (
                      <React.Fragment key={index}>
                        {isMatchOdds && combinedRunners?.length >= 2 && (
                          <div className={`market-${item?.dtype || 12} combined-market-wrapper mb-2`}>
                            <Title
                              label="COMBINED"
                              className="mt-1 game-details-title"
                            />
                            <CombinedTable
                              runners={combinedRunners}
                              market={item}
                              onSelect={handleBetSelect}
                              selectedBet={selectedBet}
                            />
                          </div>
                        )}
                        <div
                          className={`market-${item?.dtype} ${item?.gtype === "oddeven" || item?.gtype === "fancy1" || item?.gtype === "fancy1_m"
                            ? "full-w-tbl"
                            : ""
                            }`}
                        >
                          <Title
                            label={cleanMarketDisplay(item?.mname)}
                            isSuspended={item?.status === "SUSPENDED"}
                            className="mt-1 game-details-title"
                            // cashout={gameDetailPrivate?.cname !== "Test Matches" && ["match1", "match"].includes(item?.gtype)}
                            cashout={gameDetailPrivate && gameDetailPrivate?.cname !== "Test Matches" && ["match1", "match"].includes(item?.gtype)}
                            cashoutDisabled={
                              !(bookBet?.bets?.some((bet) => String(bet?.marketId) === String(item?.mid)) ||
                                bookBet?.spotsData?.some((spot) => String(spot?.mid) === String(item?.mid)))
                            }
                            onCashOut={() => {
                              // if (item?.status === "SUSPENDED") {
                              //   return;
                              // }

                              const results = [];
                              const sections = item?.section || [];
                              const spotsData = bookBet?.spotsData?.find(
                                (bet) => String(bet?.mid) === String(item?.mid),
                              );

                              if (!spotsData || !sections.length) return;
                              const result = computeCashoutTwoRunnerBest(
                                spotsData.sdata,
                                item.section,
                                item?.gtype,
                              );
                              if (!result?.success) {
                                showToast.error(
                                  result?.message || "You are not eligible for cashout!",
                                );
                                return;
                              }

                              const chosen = result.chosen;
                              if (!chosen) {
                                showToast.error("No cashout option available.");
                                return;
                              }
                              // Find the target section (team)
                              // const targetTeam = sections.find(
                              //   (s) => s.sid === chosen.targetSid,
                              // );

                              // if (!targetTeam) return;
                              const targetTeam = sections.find(
                                (s) => String(s.sid) === String(chosen.targetSid)
                              );

                              if (!targetTeam) {
                                showToast.error("Target team not found.");
                                return;
                              }
                              // Determine bet type from strategy ('backLower' -> 'back', 'layHigher' -> 'lay')
                              const betType = chosen.strategy.startsWith("back")
                                ? "back"
                                : "lay";

                              // Find/Construct the odds object expected by handleBetSelect
                              // We use the odds from chosen, but might need other props from the actual market odds entry
                              const marketOddsObj = targetTeam?.odds?.find(
                                (o) => o.otype === betType && o.odds > 0,
                              );

                              // Construct the odds object.
                              // IMPORTANT: Use chosen.odds and chosen.stake
                              const safeOdds = Number(chosen.odds);
                              // Ensure we pass a valid number for odds, falling back to 0 if NaN
                              const validOdds = Number.isFinite(safeOdds)
                                ? safeOdds
                                : 0;

                              const finalOddsObj = {
                                ...(marketOddsObj || {}),
                                odds: validOdds,
                                size: chosen.stake,
                                otype: betType,
                              };

                              const { odds: _collisionOdds, ...safeChosen } =
                                chosen;

                              // console.log("Cashout Debug: Chosen", chosen);
                              // console.log("Cashout Debug: Final Odds Obj", finalOddsObj, "SafeOdds:", safeOdds);
                              // console.log("chosen.stake", chosen.stake);

                              handleBetSelect(targetTeam, finalOddsObj, item, {
                                ...safeChosen,
                                customBetType: "cashoutBet",
                              });

                              setStake(chosen.stake);
                            }}
                          />
                          {item?.gtype === "match1" ? (
                            <BookmakerTable
                              // data={
                              //   isHorseRacing && isAllPanelExc
                              //     ? { ...item, min: 100, max: 100000, maxb: 100000 }
                              //     : item
                              // }
                                                     data={
                                isHorseRacing
                                  ? {
                                    ...item,
                                    ...(item?.umaxbof > 0
                                      ? { max: item.umaxbof, maxb: item.umaxbof }
                                      : {}),

                                  }
                                  : item
                              }
                              // data={item}
                              onSelect={handleBetSelect}
                              selectedBet={selectedBet}
                              stake={stake}
                              spotsData={bookBet?.spotsData?.find(
                                (data) => String(data?.mid) === String(item?.mid),
                              )}
                            // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                            />
                          ) : ["fancy", "meter", "khado"].includes(item?.gtype) ? (
                            <FancyBetsTable
                              // data={
                              //   isHorseRacing && isAllPanelExc
                              //     ? { ...item, min: 100, max: 100000, maxb: 100000 }
                              //     : item
                              // }
                                                     data={
                                isHorseRacing
                                  ? {
                                    ...item,
                                    ...(item?.umaxbof > 0
                                      ? { max: item.umaxbof, maxb: item.umaxbof }
                                      : {}),

                                  }
                                  : item
                              }
                              // data={item}
                              onSelect={handleBetSelect}
                              selectedBet={selectedBet}
                              stake={stake}
                              spotsData={bookBet?.spotsData?.find(
                                (data) => String(data?.mid) === String(item?.mid),
                              )}
                              isPart={item?.gtype !== "khado"}
                              isKhado={item?.gtype === "khado"}
                            // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                            />
                          ) : (item?.gtype === "fancy1" || item?.gtype === "fancy1_m") ? (
                            <FancyBetsOneTable
                              // data={
                              //   isHorseRacing && isAllPanelExc
                              //     ? { ...item, min: 100, max: 100000, maxb: 100000 }
                              //     : item
                              // }
                                                     data={
                                isHorseRacing
                                  ? {
                                    ...item,
                                    ...(item?.umaxbof > 0
                                      ? { max: item.umaxbof, maxb: item.umaxbof }
                                      : {}),

                                  }
                                  : item
                              }
                              // data={item}
                              onSelect={handleBetSelect}
                              selectedBet={selectedBet}
                              stake={stake}
                              spotsData={bookBet?.spotsData?.find(
                                (data) => String(data?.mid) === String(item?.mid),
                              )}
                              bookBet={bookBet}
                            // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                            />
                          ) : item?.gtype === "match" ? (
                            <MatchTable
                              // data={
                              //   isHorseRacing && isAllPanelExc
                              //     ? { ...item, min: 100, max: 100000, maxb: 100000 }
                              //     : item
                              // }
                              data={
                                isHorseRacing
                                  ? {
                                    ...item,
                                    ...(item?.umaxbof > 0
                                      ? { max: item.umaxbof, maxb: item.umaxbof }
                                      : {}),

                                  }
                                  : item
                              }
                              // data={item}
                              gmid={item?.gmid || gameId}
                              isHorseRacing={isHorseRacing}
                              onSelect={handleBetSelect}
                              selectedBet={selectedBet}
                              stake={stake}
                              spotsData={bookBet?.spotsData?.find(
                                (data) => String(data?.mid) === String(item?.mid),
                              )}
                              bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                              selectedRunnerIds={isMatchOdds ? selectedRunnerIds : []}
                              onToggleRunner={isMatchOdds ? handleToggleRunner : undefined}
                              showCheckboxes={isMatchOdds && isHorseRacing}
                            />

                          ) : item?.gtype === "oddeven" ? (
                            <OddEvenBetsTable
                              data={item}
                              onSelect={handleBetSelect}
                              spotsData={bookBet?.spotsData?.find(
                                (data) => String(data?.mid) === String(item?.mid),
                              )}
                              bookBet={bookBet}
                            // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                            />
                          ) : item?.gtype === "cricketcasino" ? (
                            <CricketCasinoTable
                              data={item}
                              onSelect={handleBetSelect}
                              spotsData={bookBet?.spotsData?.find(
                                (data) => String(data?.mid) === String(item?.mid),
                              )}
                              bookBet={bookBet}
                            // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                            />
                          ) : null}
                        </div>
                      </React.Fragment>
                    );
                  })}
            </div>
          ) : (
            <div className="pleased-bet-table-wrapper">
              <CommonTable
                columns={["Matched Bet", "Odds", "Stake", ]}
                rows={bookBetting ?? []}
              />
            </div>
          )}
        </div>
      </div>

      <div className="sidebar right-sidebar casino-right-sidebar">
        {user?.role?.length > 0 &&
          highlightProduct?.length > 0 &&
          highlightProduct?.map((item, index) => (
            <Link
              className="bet-nation-game-name blink-message"
              to={`/casino/${item?.ename}`}
              key={index}
            >
              <i className="fas fa-info-circle me-1"></i>
              <div>{item?.fname}</div>
            </Link>
          ))}

        {/* {gameDetailPrivate?.tv && ( */}

        <div className="sidebar-box">
          {tv === true && (
            <div>
              <Title
                label="Live Match"
                className="mt-0 cursor-pointer"
                onClick={() => {
                  setLiveTvUrl((prev) => !prev);
                }}
              />

              {liveTvUrl && (
                user?.role === "demo" ? (
                  <img
                    src="/demolock1.webp"
                    alt="Live Match"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  liveTvIframe
                )
              )
              }
            </div>
          )}
        </div>
        {!!selectedBet && !hasExposure && (
          <div className="mb-1">
            <Title label="Place Bet" className="mt-0" />
            <PlaceBetBox
              selectedBet={selectedBet}
              stake={stake}
              setStake={setStake}
              onSubmit={handleBetSubmit}
              buttonList={buttonList}
              buttonListType={"game"}
              handleBetReset={handleBetReset}
              fetchButtonList={fetchButtonList}
              setSelectedBet={setSelectedBet}
              bookBet={bookBet?.spotsData}
            />
          </div>
        )}
        {(isMobileView || hasExposure) && (
          <CommonModal
            show={!!selectedBet}
            className="rules-model"
            onHide={handleBetReset}
            title="Place Bet"
            size="lg"
            defaultPadding={`p-2 ${selectedBet?.odds?.otype === "lay" ? "lay" : "back"}`}
          >
            <PlaceBetBox
              selectedBet={selectedBet}
              stake={stake}
              setStake={setStake}
              onSubmit={handleBetSubmit}
              buttonList={buttonList}
              buttonListType={"game"}
              handleBetReset={handleBetReset}
              fetchButtonList={fetchButtonList}
              setSelectedBet={setSelectedBet}
              isMobileView={true}
              bookBet={bookBet?.spotsData}
            />
          </CommonModal>
        )}
        <Title label="My Bet" />
        <div className="pleased-bet-table-wrapper">
          <CommonTable
            columns={["Matched Bet", "Odds", "Stake", "Profit", "Loss"]}
            rows={bookBetting ?? []}
          />
          {/* {bookBet?.bets?.length > 0 && (
            <div style={{ padding: "10px", textAlign: "right", fontWeight: "bold", borderTop: "1px solid #ddd", marginTop: "10px" }}>
              <span>Total Stake: ₹{formatAmount((bookBet?.bets ?? []).reduce((sum, bet) => sum + (bet?.amount ?? 0), 0))}</span>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default GameDetailPage;
