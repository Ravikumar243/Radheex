"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import moment from "moment";
import "./cricketv.css";
import VideoStreaming from "@/components/VideoStreaming";
import CasinoHeader from "@/components/CasinoHeader";
import Title from "@/components/Title";
import CommonTable from "@/components/CommonTable";
import PlaceBetBox from "@/components/PlaceBetBox";
import CommonModal from "@/components/CommonModal";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  checkGameRequest,
  getButtonList,
  getCasinoRules,
  getCricketTvData,
  getGamePrivateData,
  getGamePrivateRecords,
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
import Scorecard from "@/components/Scorecard";
import {
  cleanMarketDisplay,
  cleanNormal1,
  computeCashoutTwoRunnerBest,
  getLocalStorage,
  processGameMarkets,
  sortGameMarkets,
  sport,
} from "@/libs/utils";
import { showToast } from "@/libs/toast-utilis";
import CasinoTitleHeaderMobile from "@/components/CasinoTitleHeaderMobile";
import { useUser } from "@/Context/UserProvider";
import axios from "axios";

const CricketTVPage = () => {
  const { gameEtId, gameId } = useParams();
  const { user } = useUser();
  const location = useLocation();
  const navigation = useNavigate();
  const tv = location?.state?.tv;
  const [gameRecord, setGameRecord] = useState(null);
  const [selectedBet, setSelectedBet] = useState(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const [activeTab, setActiveTab] = useState("ODDS");
  const [stake, setStake] = useState(0);
  const [myBets, setMyBets] = useState([]);
  const [rulesModalShow, setRulesModalShow] = useState({
    isShow: false,
    record: null,
  });

  const [bookBet, setBookBet] = useState(null);
  const [gameSportScoreDeltas, setGameSportScoreDeltas] = useState(null);
  const [gameDetailPrivate, setGameDetailPrivate] = useState(null);
  const [gameData, setGameData] = useState(null);
  const sortedGameData = useMemo(() => {
    return processGameMarkets(gameData, bookBet);
  }, [gameData, bookBet]);
  const [buttonList, setButtonList] = useState(null);
  const [cricketTvData, setCricketTvData] = useState(null);
  const cricketTvDetailsRef = useRef(null);
  const [scorecardUrl, setScorecardUrl] = useState("");
  const [streamUrl, setStreamUrl] = useState("");
  const [streamLoading, setStreamLoading] = useState(false);

  const fetchBookBet = async () => {
    try {
      const bookBet = await getPlaceBet(gameId, "pending");
      setBookBet(bookBet);
    } catch (error) { }
  };


  const fetchGameDeltas = async () => {
    try {
      const payload = {
        etid: gameEtId,
        gmid: gameId,
      };
      const data = await getGamePrivateData(payload);
      cricketTvDetailsRef.current = data;
      setGameDetailPrivate(data);
      // fetchSportScoreDeltas();
    } catch (error) {
      console.error("Error fetching game deltas:", error);
    }
  };
  const fetchButtonList = async (type = "game") => {
    try {
      const res = await getButtonList(type);
      setButtonList((pre) => ({ ...pre, [type]: res?.data }));
    } catch (error) { }
  };
  const fetchCricketTvData = async () => {
    try {
      setStreamLoading(true);

      const res = await getCricketTvData({
        gmid: gameId,
      });
      console.log("Cricket TV Data:", res);
      setStreamUrl(res?.stream_url || "");
    } catch (error) {
      console.error("Error fetching cricket TV data:", error);
      setStreamUrl("");
    } finally {
      setStreamLoading(false);
    }
  };

  const fetchEventData = async () => {
    if (!gameId) return;
    try {
      setStreamLoading(true);
      const res = await axios.get(`https://e-event-data.uhdmovies.online/?data=${gameId}`);
      if (res?.data?.stream) {
        setStreamUrl(res.data.stream);
      }
      if (res?.data?.score) {
        setScorecardUrl(res.data.score);
      }
    } catch (error) {
      console.error("Error fetching event stream and score data:", error);
    } finally {
      setStreamLoading(false);
    }
  };

  useEffect(() => {
    fetchCricketTvData();
    fetchEventData();
  }, [gameId]);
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
    } catch (error) {
      console.error("Error fetching game deltas:", error);
    }
  };

  // useEffect(() => {
  //   connectSocket();
  //   return () => {
  //     disconnectSocket();
  //   };
  // }, []);

  const checkGame = async () => {
    try {
      const res = await checkGameRequest({ gmid: gameId, etid: gameEtId });
      setGameRecord(res);
    } catch (error) {
      if (!error?.data?.isActive) {
        navigation("/");
      }
    }
  };
  useEffect(() => {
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
    fetchGameDeltas();
    fetchGameData();
    if (user?.role?.length > 0) {
      fetchBookBet();
      fetchButtonList();
    }
    const intervalGameData = setInterval(() => {
      fetchGameData();
    }, 450);
    return () => {
      clearInterval(intervalGameData);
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
  const handleBetReset = () => {
    setSelectedBet(null);
    setStake(0);
  };
  const handleBetSelect = (bet, o, data, extraProps) => {
    if (!user?.role?.length > 0) {
      showToast.error("Please login to access!");
      return;
    }
    if (user?.betLock) {
      showToast.error("Your betting access is locked. Please contact support.");
      return;
    }
    const isSuspended =
      bet?.gstatus?.length > 0
        ? !["ACTIVE", "OPEN"].includes(bet?.gstatus)
        : data?.status === "SUSPENDED";
    if (isSuspended) {
      showToast.error("Market is suspended.");
      return;
    }
    if (extraProps?.customBetType !== "cashoutBet" && ((data?.gtype === "match" && parseFloat(o?.odds) > 4) || (data?.gtype === "match1" && parseFloat(o?.odds) > 400))) { showToast.error(data?.gtype === "match" ? "Odds more than 4 are not allowed." : "Bookmaker odds more than 400 are not allowed."); return; } // 2026-08-26 Added bet restriction logic for match odds and bookmaker stake.
    setStake(0);
    setSelectedBet({ bet, odds: o, data, ...extraProps });
  };

  const handleBetSubmit = async (profit = 0, odds) => {
    const currentMarket = gameData?.find((m) => String(m?.mid) === String(selectedBet?.data?.mid));
    const currentRunner = currentMarket?.section?.find((s) => String(s?.sid) === String(selectedBet?.bet?.sid));
    const isRunnerSuspended =
      currentRunner?.gstatus?.length > 0
        ? !["ACTIVE", "OPEN"].includes(currentRunner?.gstatus)
        : currentMarket?.status === "SUSPENDED";
    if (isRunnerSuspended) {
      showToast.error("Market is suspended.");
      return;
    }
    if (selectedBet?.customBetType !== "cashoutBet" && ((selectedBet?.data?.gtype === "match" && parseFloat(odds ?? selectedBet?.odds?.odds) > 4) || (selectedBet?.data?.gtype === "match1" && parseFloat(odds ?? selectedBet?.odds?.odds) > 400))) { showToast.error(selectedBet?.data?.gtype === "match" ? "Odds more than 4 are not allowed." : "Bookmaker odds more than 400 are not allowed."); return; } // 2026-08-26 Added bet restriction logic for match odds and bookmaker stake.
    /*
    const totalExistingBets = (bookBet?.bets ?? []).reduce(
          (sum, bet) => sum + Number(bet?.amount || 0),
          0
        );
    
        const currentStake = Number(stake || 0);
    
        const availableBalance = Number(user?.balance || user?.availableBalance || 0);
    
        const totalBetAmount = totalExistingBets + currentStake;
    
        if (totalBetAmount > availableBalance) {
          showToast.error(
            `Insufficient balance. Available: ₹${formatAmount(
              availableBalance
            )}, Total Bet: ₹${formatAmount(totalBetAmount)}`
          );
          return;
        }
    */
    let expBal = 0;
    if (["match", "match1"].includes(selectedBet?.data?.gtype)) {
      const spotsData = bookBet?.spotsData?.find(
        (s) => String(s?.mid) === String(selectedBet?.data?.mid)
      );
      
      const sections = selectedBet?.data?.section || [];
      const currentWorstCase = sections.reduce((worst, item) => {
        const matched = spotsData?.sdata?.find((d) => String(d?.sid) === String(item?.sid));
        const amount = Number(matched?.amount || 0);
        return amount < worst ? amount : worst;
      }, 0);

      const projectedWorstCase = sections.reduce((worst, item) => {
        const matched = spotsData?.sdata?.find((d) => String(d?.sid) === String(item?.sid));
        const currentAmount = Number(matched?.amount || 0);

        const isLay = selectedBet?.odds?.otype === "lay";
        const isMatchedSid = selectedBet?.bet?.sid === item?.sid;
        const oddsVal = Number(selectedBet?.odds?.odds || 0);
        const stakeVal = Number(stake || 0);

        let delta = 0;
        if (selectedBet?.data?.gtype === "match1") {
          if (isMatchedSid) {
            delta = isLay ? -((stakeVal * oddsVal) / 100) : (stakeVal * oddsVal) / 100;
          } else {
            delta = isLay ? stakeVal : -stakeVal;
          }
        } else {
          if (isMatchedSid) {
            delta = isLay ? -(stakeVal * (oddsVal - 1)) : stakeVal * (oddsVal - 1);
          } else {
            delta = isLay ? stakeVal : -stakeVal;
          }
        }
        
        const projectedAmount = currentAmount + delta;
        return projectedAmount < worst ? projectedAmount : worst;
      }, 0);

      expBal = projectedWorstCase - currentWorstCase;
    } else {
      expBal = -Number(stake || 0);
    }

    const userBalance = Number(user?.balance || user?.availableBalance || 0);
    const currentExpVal = Number(user?.exp || 0);
    const expLimit = Number(user?.exp_limit || 0);

    const newExposure = Math.abs(currentExpVal + expBal);

    if (expLimit > 0 && newExposure > expLimit) {
      showToast.error(`Exposure limit is low. Your limit is ${expLimit}, current exposure is ${Math.abs(currentExpVal)}.`);
      return;
    }

    const currentBuffer = Number((userBalance + currentExpVal).toFixed(2));
    const projectedBuffer = Number((currentBuffer + expBal).toFixed(2));

    if (projectedBuffer < -0.01) {
      showToast.error("Insufficient balance.");
      return;
    }

    const currentSection = selectedBet?.data?.section?.find(
      (section) => section.sid === selectedBet?.bet?.sid
    );

    const min = ["match", "match1", "cricketcasino"].includes(selectedBet?.data?.gtype)
      ? selectedBet?.data?.min
      : (currentSection?.min > 0 ? currentSection.min : selectedBet?.bet?.min);

    const max =
      selectedBet?.data?.gtype === "match"
        ? (selectedBet?.data?.maxb > 0 ? selectedBet?.data?.maxb : selectedBet?.data?.max)
        : ["match1", "cricketcasino"].includes(selectedBet?.data?.gtype)
        ? selectedBet?.data?.max
        : (currentSection?.max > 0 ? currentSection.max : selectedBet?.bet?.max);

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

    const formatAmount = (num) => {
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
      return num?.toFixed(2);
    };

    const stakeVal = cleanNumber(stake);
    const minVal = parseFormattedAmount(formatAmount(cleanNumber(min)));
    const maxVal = parseFormattedAmount(formatAmount(cleanNumber(max)));

    if (minVal > 0 && stakeVal < minVal) {
      showToast.error(`Minimum bet amount is ${formatAmount(min)}.`);
      return;
    }
    if (maxVal > 0 && stakeVal > maxVal) {
      showToast.error(`Maximum bet amount is ${formatAmount(max)}.`);
      return;
    }
    try {
      const payload = {
        etid: gameEtId,
        cid: gameDetailPrivate?.cid,
        cType: gameDetailPrivate?.gtype,
        gameId: gameId,
        marketId: selectedBet?.data?.mid,
        sectionId: selectedBet?.bet?.sid,
        uRate: odds ?? selectedBet?.odds?.odds,
        oRate: odds ?? selectedBet?.odds?.odds,
        amount: stake,
        betType: selectedBet?.odds?.otype,
        eventName: gameDetailPrivate?.ename,
        marketName: selectedBet?.data?.mname,
        sectionName: selectedBet?.bet?.nat,
        gType: selectedBet?.data?.gtype,
          // profit: profit,
        profit: profit === "-" ? 0 : profit,
        size: selectedBet?.odds?.size,
        min: min,
        max: max,
        iscc:
          (Array.isArray(gameDetailPrivate)
            ? gameDetailPrivate[0]?.iscc
            : gameDetailPrivate?.iscc) ??
          cricketTvDetailsRef.current?.iscc ??
          0,
        liveBook: {
          [selectedBet?.data?.mid]: ["match", "match1"].includes(
            selectedBet?.data?.gtype
          )
            ? selectedBet?.data?.section?.map(({ sid }) => {
              const liveBook = Number(
                (selectedBet?.data?.gtype === "match1"
                  ? selectedBet?.bet?.sid === sid
                    ? (selectedBet?.odds?.otype === "lay" ? -1 : 1) *
                    ((stake * parseFloat(odds ?? selectedBet?.odds?.odds)) / 100)
                    : (selectedBet?.odds?.otype === "lay" ? 1 : -1) * stake
                  : selectedBet?.bet?.sid === sid
                    ? (selectedBet?.odds?.otype === "lay" ? -1 : 1) *
                    ((parseFloat(odds ?? selectedBet?.odds?.odds) - 1) * stake)
                    : (selectedBet?.odds?.otype === "lay" ? 1 : -1) * stake
                ).toFixed(2)
              );
              return {
                sid,
                liveBook,
              };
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
      fetchBookBet();
    } catch (error) {
      showToast.error(error?.message);
    }
    setSelectedBet(null);
    setStake(0);
  };
  const handleRulesClick = async () => {
    try {
      const type = gameDetailPrivate?.gtype;

      const rulesRes = await getCasinoRules({ type });

      setRulesModalShow({
        isShow: true,
        record: rulesRes,
      });
    } catch (error) {
      console.error("Failed to fetch rules:", error);
    }
  };

  const calculateProfit = (row) => {
    //   const rate = Number(row?.uRate || 0);
    // const amount = Number(row?.amount || 0);
    const gType = String(row?.gType || row?.gtype || "").toLowerCase();
    const marketName = String(row?.marketName || "").toLowerCase();

    if (gType === "fancy1" || gType === "fancy1_m" || marketName === "fancy1" || marketName === "fancy1_m") {
      return "-";
    }

    const rate = Number(row?.uRate || 0);
    const amount = Number(row?.amount || 0);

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

        return {
          "Matched Bet": (
            <div className={bettingClass}>{`${item?.sectionName} ${item?.gType === "fancy"
              ? `/ ${item?.size}`
              : item?.gType === "oddeven"
                ? item?.betType === "lay"
                  ? "ODD"
                  : "EVEN"
                : ""
              }`}</div>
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
  console.log(cricketTvData, "cricketTvData");
  const iframeUrl = `${import.meta.env.VITE_API_SPORTS_VIDEO_STREAMING_URL}?gmid=${gameId}`;


  // const loadSportsStream = async () => {
  //   try {
  //     setStreamLoading(true);

  //     const gmid = gameDetailPrivate?.gmid ?? gameId;
  //     if (!gmid) return;

  //     const res = await getSportsStream(gmid);
  //     if (res?.stream_url) {
  //       setStreamUrl(res.stream_url);
  //     } else {
  //       setStreamUrl("");
  //     }
  //   } catch (err) {
  //     console.error("Stream API Error:", err);
  //     setStreamUrl("");
  //   } finally {
  //     setStreamLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   loadSportsStream();
  // }, [gameDetailPrivate?.gmid, gameId]);

  const fetchSportScoreDeltas = async () => {
    try {
      const res = await getSportDetails({
        etid: gameEtId,
        gmid: gameId,
      });
      if (res?.scorecard_url) {
        setScorecardUrl(res.scorecard_url);
      } else {
        setScorecardUrl("");
      }
    } catch (err) {
      console.error("Stream API Error:", err);
      setScorecardUrl("");
    } finally {
      setStreamLoading(false);
    }
  };

  useEffect (() => {
    fetchSportScoreDeltas()
  }, [])
  const isSportExchange = typeof window !== "undefined" && !window.location.hostname.includes("allpanelex.site");
  const hasExposure = !!selectedBet && isSportExchange && selectedBet?.data?.gtype === "match1" && !!bookBet?.spotsData?.some((s) => String(s.mid) === String(selectedBet?.data?.mid));

  return (
    <div className="casino-page w-100">
      <div className="center-container">
        <div className="casino-page-container ball-by-ball">
          <CasinoHeader
            title={gameDetailPrivate?.ename ?? ""}
            onClick={handleRulesClick}
            showRoundId={false}
            roundId={gameDetailPrivate?.stime ?? ""}
          />
          <CasinoTitleHeaderMobile
            activeTab={activeTab}
            placedBetCount={bookBet?.bets?.length ?? 0}
            gameTabLabel={"ODDS"}
            roundId={gameDetailPrivate?.stime ?? ""}
            onTabChange={setActiveTab}
          />
          {/* {gameSportScoreDeltas && (
            <Scorecard scoreboard={gameSportScoreDeltas} />
          )} */}
          {scorecardUrl && activeTab === "ODDS" && (
            <div className="scorestatsvirtual">
              <iframe
                // src={`https://scorecard.daimond-api.site/?etid=${gameEtId}&gmid=${gameId}&v=5`}
                src={scorecardUrl}
                frameBorder="0"
                style={{ width: "100%", height: "100%" }}
              ></iframe>
            </div>
          )}
          {useMemo(() => {
            return (
              gameDetailPrivate?.gtype && (
                <div className="my-1">
                  <iframe
                    // src={`${import.meta.env.VITE_API_API_URL_ENDPOINT}/video/${gameDetailPrivate?.gtype}`}
                    src={streamUrl}
                    allow="autoplay"
                    style={{
                      width: "100%",
                      height: "356px",
                      border: "0",
                    }}
                  />
                </div>
              )
            );
          }, [gameDetailPrivate, cricketTvData, streamUrl])}
          {activeTab === "ODDS" ? (
            <div
              className={`casino-detail game-details-page-container position-relative ${sport?.[gameEtId]}`}
            >
              {sortedGameData?.length > 0 &&
                // gameData ?.filter((item) => gameRecord?.bet_config?.[item?.gtype])
                sortedGameData
                  ?.filter(
                    (item) =>
                      gameRecord?.bet_config?.[item?.gtype] !== false
                  )
                  ?.map((item, index) => (
                    <div
                      key={index}
                      className={`market-${item?.dtype} ${item?.gtype === "oddeven" || item?.gtype === "fancy1"
                        ? "full-w-tbl"
                        : ""
                        }`}
                    >
                      <Title
                        label={cleanMarketDisplay(item?.mname)}
                        className="mt-1"
                        // cashout={
                        //   gameDetailPrivate?.cname !== "Test Matches" &&
                        //   ["match1", "match"].includes(item?.gtype) &&
                        //   item?.rc === 2
                        // }
                        cashout={
                          gameDetailPrivate &&
                          gameDetailPrivate?.cname !== "Test Matches" &&
                          ["match1", "match"].includes(item?.gtype) &&
                          item?.rc === 2
                        }
                        cashoutDisabled={
                          !(bookBet?.bets?.some((bet) => String(bet?.marketId) === String(item?.mid)) || 
                            bookBet?.spotsData?.some((spot) => String(spot?.mid) === String(item?.mid)))
                        }
                        onCashOut={() => {
                          if (item?.status === "SUSPENDED") {
                            return;
                          }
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

                          const targetTeam = sections.find(
                            (s) => String(s.sid) === String(chosen.targetSid)
                          );

                          if (!targetTeam) {
                            showToast.error("Target team not found.");
                            return;
                          }

                          const betType = chosen.strategy.startsWith("back")
                            ? "back"
                            : "lay";

                          const marketOddsObj = targetTeam?.odds?.find(
                            (o) => o.otype === betType && o.odds > 0,
                          );

                          const safeOdds = Number(chosen.odds);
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

                          handleBetSelect(targetTeam, finalOddsObj, item, {
                            ...safeChosen,
                            customBetType: "cashoutBet",
                          });

                          setStake(chosen.stake);
                        }}
                      />
                      {item?.gtype === "match1" ? (
                        <BookmakerTable
                          data={item}
                          onSelect={handleBetSelect}
                          selectedBet={selectedBet}
                          stake={stake}
                          spotsData={bookBet?.spotsData?.find(
                            (data) => data?.mid === item?.mid
                          )}
                        // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                        />
                      ) : ["fancy", "meter", "khado"].includes(item?.gtype) ? (
                        <FancyBetsTable
                          data={item}
                          onSelect={handleBetSelect}
                          spotsData={bookBet?.spotsData?.find(
                            (data) => data?.mid === item?.mid
                          )}
                        // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                        />
                      ) : (item?.gtype === "fancy1" || item?.gtype === "fancy1_m") ? (
                        <FancyBetsOneTable
                          data={item}
                          onSelect={handleBetSelect}
                          spotsData={bookBet?.spotsData?.find(
                            (data) => data?.mid === item?.mid
                          )}
                        // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                        />
                      ) : item?.gtype === "match" ? (
                        <MatchTable
                          data={item}
                          onSelect={handleBetSelect}
                          selectedBet={selectedBet}
                          stake={stake}
                          spotsData={bookBet?.spotsData?.find(
                            (data) => data?.mid === item?.mid
                          )}
                        // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                        />
                      ) : item?.gtype === "oddeven" ? (
                        <OddEvenBetsTable
                          data={item}
                          onSelect={handleBetSelect}
                          spotsData={bookBet?.spotsData?.find(
                            (data) => data?.mid === item?.mid
                          )}
                        // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                        />
                      ) : item?.gtype === "cricketcasino" ? (
                        <CricketCasinoTable
                          data={item}
                          onSelect={handleBetSelect}
                          spotsData={bookBet?.spotsData?.find(
                            (data) => data?.mid === item?.mid
                          )}
                          bookBet={bookBet}
                        // bet_limit={gameRecord?.bet_limit?.[item?.gtype]}
                        />
                      ) : (
                        ""
                      )}
                    </div>
                  ))}
            </div>
          ) : (
            <div className="pleased-bet-table-wrapper">
              <CommonTable
                columns={["Matched Bet", "Odds", "Stake"]}
                rows={myBets}
              />
            </div>
          )}
        </div>
      </div>

      <div className="sidebar right-sidebar casino-right-sidebar">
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
            defaultPadding="p-0"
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
        </div>
      </div>
      <CommonModal
        show={rulesModalShow?.isShow}
        className="rules-model"
        record={rulesModalShow?.record}
        onHide={() => setRulesModalShow({ isShow: false, record: null })}
        title={`${gameDetailPrivate?.ename} Rules`}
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
            dangerouslySetInnerHTML={{ __html: rulesModalShow.record.data }}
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
            dangerouslySetInnerHTML={{ __html: rulesModalShow.record.rules }}
          />
        ) : null}
      </CommonModal>
    </div>
  );
};

export default CricketTVPage;

