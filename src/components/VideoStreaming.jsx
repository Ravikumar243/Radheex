import React, { Suspense, useEffect, useMemo, useState } from "react";
import "./VideoStreaming.css";
import Flip from "./CountdownTimer";
import {
  casinoLeftResultComponentMap,
  casinoResultComponentMap,
} from "@/libs/casinoResultComponentMap";
import { useUser } from "@/Context/UserProvider";
import { useDomainConfig } from "@/Context/DomainProvider";

const VIRTUAL_GAME_CONFIG = {
  vdt6: {
    runners: [
      { name: "DRAGON", color: "#ff2222", count: 1 },
      { name: "TIGER", color: "#ffd700", count: 1 },
    ],
  },
  dt6: {
    runners: [
      { name: "DRAGON", color: "#ff2222", count: 1 },
      { name: "TIGER", color: "#ffd700", count: 1 },
    ],
  },
  vdt20: {
    runners: [
      { name: "DRAGON", color: "#ff2222", count: 1 },
      { name: "TIGER", color: "#ffd700", count: 1 },
    ],
  },
  dt20: {
    runners: [
      { name: "DRAGON", color: "#ff2222", count: 1 },
      { name: "TIGER", color: "#ffd700", count: 1 },
    ],
  },
  vdtl20: {
    runners: [
      { name: "DRAGON", color: "#ff2222", count: 1 },
      { name: "TIGER", color: "#ffd700", count: 1 },
      { name: "LION", color: "#00bfff", count: 1 },
    ],
  },
  dtl20: {
    runners: [
      { name: "DRAGON", color: "#ff2222", count: 1 },
      { name: "TIGER", color: "#ffd700", count: 1 },
      { name: "LION", color: "#00bfff", count: 1 },
    ],
  },
  vteenmuf: {
    dealMode: "alternating",
    runners: [
      { name: "PLAYER A", color: "#ff2222", count: 3 },
      { name: "PLAYER B", color: "#ffd700", count: 3 },
    ],
  },
  teenmuf: {
    dealMode: "alternating",
    runners: [
      { name: "PLAYER A", color: "#ff2222", count: 3 },
      { name: "PLAYER B", color: "#ffd700", count: 3 },
    ],
  },
  vteen: {
    dealMode: "alternating",
    runners: [
      { name: "PLAYER A", color: "#ff2222", count: 3 },
      { name: "PLAYER B", color: "#ffd700", count: 3 },
    ],
  },
  teen: {
    dealMode: "alternating",
    runners: [
      { name: "PLAYER A", color: "#ff2222", count: 3 },
      { name: "PLAYER B", color: "#ffd700", count: 3 },
    ],
  },
  vteen20: {
    dealMode: "alternating",
    runners: [
      { name: "PLAYER A", color: "#ff2222", count: 3 },
      { name: "PLAYER B", color: "#ffd700", count: 3 },
    ],
  },
  teen20: {
    dealMode: "alternating",
    runners: [
      { name: "PLAYER A", color: "#ff2222", count: 3 },
      { name: "PLAYER B", color: "#ffd700", count: 3 },
    ],
  },
  vaaa: {
    runners: [
      { name: "AMAR", color: "#ff2222", count: 1 },
      { name: "AKBAR", color: "#ffd700", count: 1 },
      { name: "ANTHONY", color: "#00bfff", count: 1 },
    ],
  },
  aaa: {
    runners: [
      { name: "AMAR", color: "#ff2222", count: 1 },
      { name: "AKBAR", color: "#ffd700", count: 1 },
      { name: "ANTHONY", color: "#00bfff", count: 1 },
    ],
  },
  vtrio: {
    centerGap: "14px",
    runners: [
      { name: "", count: 1 },
      { name: "", count: 1 },
      { name: "", count: 1 },
    ],
  },
  trio: {
    centerGap: "14px",
    runners: [
      { name: "", count: 1 },
      { name: "", count: 1 },
      { name: "", count: 1 },
    ],
  },
  vlucky7: {
    runners: [{ name: "", color: "#ffd700", count: 1 }],
  },
  vluky7: {
    runners: [{ name: "", color: "#ffd700", count: 1 }],
  },
  lucky7: {
    runners: [{ name: "", color: "#ffd700", count: 1 }],
  },
  vbtable: {
    runners: [{ name: "", color: "#ffd700", count: 1 }],
  },
  btable: {
    runners: [{ name: "", color: "#ffd700", count: 1 }],
  },
};

const getVirtualGameConfig = (gameId) => {
  if (!gameId) return null;
  const lower = String(gameId).toLowerCase().trim();
  const base = lower.startsWith("v") ? lower.slice(1) : lower;
  return VIRTUAL_GAME_CONFIG[lower] || VIRTUAL_GAME_CONFIG[base] || null;
};

const VirtualCardItem = ({ cardCode }) => {
  const code = String(cardCode || "1").trim();
  const isBack = code === "1" || code.toLowerCase() === "back";
  const [imgSrc, setImgSrc] = useState(
    isBack ? "/v91/static/front/img/cards/1.jpg" : `/v91/static/front/img/cards/${code}.jpg`
  );

  useEffect(() => {
    const isB = code === "1" || code.toLowerCase() === "back";
    setImgSrc(
      isB ? "/v91/static/front/img/cards/1.jpg" : `/v91/static/front/img/cards/${code}.jpg`
    );
  }, [code]);

  const handleError = () => {
    if (imgSrc.endsWith(".jpg") && !imgSrc.includes("/single/")) {
      setImgSrc(`/v91/static/front/img/cards/${code}.png`);
    } else if (imgSrc.endsWith(".png")) {
      setImgSrc(`/v91/static/front/img/cards/single/${code}.jpg`);
    } else if (!imgSrc.includes("1.jpg")) {
      setImgSrc("/v91/static/front/img/cards/1.jpg");
    }
  };

  return (
    <div className="virtual-card-item">
      <img src={imgSrc} alt={`card-${code}`} onError={handleError} />
    </div>
  );
};

const VirtualCenterCards = ({ gameId, cards }) => {
  const config = useMemo(() => getVirtualGameConfig(gameId), [gameId]);

  const cardGroups = useMemo(() => {
    const rawCards = Array.isArray(cards)
      ? cards.map((c) => String(c).trim()).filter(Boolean)
      : typeof cards === "string" && cards.trim()
      ? cards.split(/[|,]/).map((c) => c.trim()).filter(Boolean)
      : [];

    if (!config?.runners) {
      if (rawCards.length === 0) {
        return [{ title: "", color: "#ffd700", cards: ["1"] }];
      }
      return [{ title: "", color: "#ffd700", cards: rawCards }];
    }

    if (config.dealMode === "alternating") {
      const runnerCount = config.runners.length;
      return config.runners.map((runner, runnerIdx) => {
        const runnerCards = [];
        for (let i = 0; i < runner.count; i++) {
          const cardIdx = runnerIdx + i * runnerCount;
          runnerCards.push(rawCards[cardIdx] || "1");
        }
        return {
          title: runner.name,
          color: runner.color,
          cards: runnerCards,
        };
      });
    }

    let cursor = 0;
    return config.runners.map((runner) => {
      const runnerCards = [];
      for (let i = 0; i < runner.count; i++) {
        runnerCards.push(rawCards[cursor + i] || "1");
      }
      cursor += runner.count;
      return {
        title: runner.name,
        color: runner.color,
        cards: runnerCards,
      };
    });
  }, [config, cards]);

  return (
    <div
      className="virtual-cards-center"
      style={config?.centerGap ? { gap: config.centerGap } : undefined}
    >
      {cardGroups.map((group, gIdx) => (
        <div className="virtual-card-group" key={gIdx}>
          {group.title ? (
            <div
              className="virtual-card-title"
              style={{ color: group.color }}
            >
              {group.title}
            </div>
          ) : null}
          <div className="virtual-card-items">
            {group.cards.map((c, cIdx) => (
              <VirtualCardItem key={cIdx} cardCode={c} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const VideoStreaming = ({
  url,
  count,
  isTimer,
  resultScore = null,
  cards = [],
  hideLeftSection = false,
  gameEtId,
  rawId,
  virtualImage = null,
  leftCard = [],
  bookBet,
  roundId = false,
  isInactive = false,
  hideVideo = false,
}) => {
  const userCtx = useUser();
  const user = userCtx?.user;
  const isCasinoThirdParty = userCtx?.isCasinoThirdParty;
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

  const shouldHideVideo =
    hideVideo || (isTargetDomain && isThirdPartyUser) || isDemoUser;

  const activeVirtualImage = useMemo(() => {
    if (virtualImage) return virtualImage;
    const checkId = rawId || gameEtId;
    if (!checkId) return null;
    let lower = String(checkId).toLowerCase();
    if (lower === "vluky7") lower = "vlucky7";
    if (lower.startsWith("v")) {
      return `/${lower}.png`;
    }
    return null;
  }, [virtualImage, rawId, gameEtId]);

  const baseId = useMemo(() => {
    if (!gameEtId) return gameEtId;
    const lower = String(gameEtId).toLowerCase();
    return lower.startsWith("v") ? lower.slice(1) : lower;
  }, [gameEtId]);

  const GameResultConfig = casinoResultComponentMap?.[gameEtId] || casinoResultComponentMap?.[baseId];
  const GameLeftResultConfig = casinoLeftResultComponentMap?.[gameEtId] || casinoLeftResultComponentMap?.[baseId];
  const findSportExp = bookBet?.spotsData?.find(
    (item) => item?.mid === roundId,
  );

  return (
    <div
      className={`casino-video ${["roulette12", "roulette13", "roulette11", "ourroullete"].includes(
        gameEtId,
      )
          ? "roulette-responsive-full"
          : ""
        } ${activeVirtualImage ? "is-virtual" : ""}`}
    >
      <div className={hideLeftSection ? "" : "video-box-container"}>
        <div className={`casino-video-box ${activeVirtualImage ? "is-virtual" : ""}`}>
          {activeVirtualImage ? (
            <>
              <img
                src={activeVirtualImage}
                alt="Virtual Casino"
                className="virtual-casino-image"
                onError={(e) => {
                  const checkId = rawId || gameEtId || "";
                  let lower = String(checkId).toLowerCase();
                  if (lower === "vluky7") lower = "vlucky7";
                  const vId = lower.startsWith("v") ? lower : `v${lower}`;
                  const fallbackSrc = `/casino-icons/vc/${vId}.jpg`;
                  if (!e.currentTarget.src.includes(fallbackSrc)) {
                    e.currentTarget.src = fallbackSrc;
                  }
                }}
              />
              <VirtualCenterCards gameId={rawId || gameEtId} cards={cards} />
            </>
          ) : !isInactive && !shouldHideVideo && url ? (
            <iframe
              src={url}
              allowFullScreen
              allow="autoplay; fullscreen"
              style={{ width: "100%", height: "100%", border: 0 }}
            ></iframe>
          ) : null}
        </div>
      </div>

      {resultScore && GameResultConfig ? (
        <Suspense fallback={null}>
          <GameResultConfig.component resultScore={resultScore} />
        </Suspense>
      ) : null}

      {!activeVirtualImage && !hideLeftSection && GameLeftResultConfig && (
        <div className="casino-video-cards">
          <Suspense fallback={null}>
            <GameLeftResultConfig.component
              cards={cards}
              gameType={gameEtId}
              leftCard={leftCard}
              bookBet={bookBet}
              {...GameLeftResultConfig?.extraProps}
            />
          </Suspense>
        </div>
      )}

      {isTimer && (
        <h1 className="timer" style={{ fontWeight: 700 }}>
          <Flip value={count} countdownSeconds={count} />
        </h1>
      )}

      {gameEtId === "cmatch20" &&
        bookBet?.bets?.length > 0 &&
        findSportExp?.sdata?.length > 0 && (
          <div className="cricket20books">
            {findSportExp?.sdata?.map((item, index) => (
              <div key={index}>
                {item?.sid} -&gt;
                <span
                  className={`${item?.amount > 0 ? "text-success" : "text-danger"
                    }`}
                >
                  {item?.amount}
                </span>
              </div>
            ))}
          </div>
        )}
    </div>
  );
};

export default VideoStreaming;
