import React, { useEffect, useState, useMemo } from "react";
import moment from "moment";
import "./HorseRacingBanner.css";

const parseEventTime = (stime) => {
  if (!stime) return null;
  if (typeof stime === "number" || (!isNaN(stime) && !isNaN(parseFloat(stime)))) {
    const num = Number(stime);
    return moment(num > 1e11 ? num : num * 1000);
  }
  const formats = [
    "M/D/YYYY hh:mm:ss A",
    "M/D/YYYY h:mm:ss A",
    "DD/MM/YYYY HH:mm:ss",
    "DD/MM/YYYY hh:mm:ss A",
    "YYYY-MM-DD HH:mm:ss",
    "YYYY-MM-DDTHH:mm:ss",
    moment.ISO_8601,
  ];
  const m = moment(stime, formats, true);
  if (m.isValid()) return m;
  const loose = moment(stime);
  return loose.isValid() ? loose : null;
};

const HorseRacingBanner = ({ gameDetailPrivate, gameData }) => {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const isIPlay = useMemo(() => {
    return Boolean(
      gameDetailPrivate?.iplay === true ||
      gameDetailPrivate?.iplay === "true" ||
      gameDetailPrivate?.iplay === 1 ||
      gameDetailPrivate?.iplay === "1" ||
      gameDetailPrivate?.inplay === true ||
      gameDetailPrivate?.inplay === "true"
    );
  }, [gameDetailPrivate]);

  const isSuspended = useMemo(() => {
    if (!Array.isArray(gameData) || gameData.length === 0) return false;
    return gameData.every(
      (item) => String(item?.status || "").toUpperCase() === "SUSPENDED"
    );
  }, [gameData]);

  const targetMoment = useMemo(() => {
    return parseEventTime(gameDetailPrivate?.stime);
  }, [gameDetailPrivate?.stime]);

  // Heading: cname > ename
  const heading = useMemo(() => {
    const cname = (gameDetailPrivate?.cname || "").trim();
    const ename = (gameDetailPrivate?.ename || "").trim();
    if (cname && ename) {
      if (ename.toLowerCase().includes(cname.toLowerCase())) {
        return ename;
      }
      return `${cname} > ${ename}`;
    }
    return ename || cname || "";
  }, [gameDetailPrivate]);

  // Sub-info: stime + race info
  const subInfo = useMemo(() => {
    const rawStime = gameDetailPrivate?.stime || "";
    // If rawStime already contains pipe '|', use it directly
    if (typeof rawStime === "string" && rawStime.includes("|")) {
      return rawStime;
    }

    const formattedTime = targetMoment?.isValid()
      ? targetMoment.format("DD/MM/YYYY HH:mm:ss")
      : rawStime;

    // Check if additional race info exists in gameDetailPrivate or gameData
    const extraRaceInfo =
      gameDetailPrivate?.mname ||
      gameDetailPrivate?.raceName ||
      (gameData?.[0]?.mname &&
        !["match_odds", "match odds", "match"].includes(gameData[0].mname.toLowerCase())
        ? gameData[0].mname
        : "");

    if (extraRaceInfo && !heading.includes(extraRaceInfo)) {
      return `${formattedTime} | ${extraRaceInfo}`;
    }
    return formattedTime;
  }, [gameDetailPrivate, targetMoment, gameData, heading]);

  // Timer countdown between stime and current time
  const timerData = useMemo(() => {
    if (!targetMoment) return null;
    const diffMs = targetMoment.diff(moment(now));
    if (diffMs <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
    }
    const dur = moment.duration(diffMs);
    return {
      days: Math.floor(dur.asDays()),
      hours: dur.hours(),
      minutes: dur.minutes(),
      seconds: dur.seconds(),
      isPast: false,
    };
  }, [targetMoment, now]);

  return (
    <div
      className="horse-racing-banner"
      style={{ backgroundImage: "url('/staticHRbanner.png')" }}
    >
      {/* 2. Left side: SUSPENDED if all markets suspended, inPlay if iplay is true, otherwise Open */}
      <div className="hr-banner-left">
        {isSuspended ? (
          <span className="hr-status-badge suspended">SUSPENDED</span>
        ) : isIPlay ? (
          <span className="hr-status-badge inplay">inPlay</span>
        ) : (
          <span className="hr-status-badge open">OPEN</span>
        )}
      </div>

      {/* 3. Center: Timer for Open */}
      <div className="hr-banner-center">
        {!isIPlay && timerData && (
          <>
            <div className="hr-timer-numbers">
              {timerData.days > 0 ? (
                <>
                  <span className="hr-timer-num-1">{timerData.days}</span> Days{" "}
                  <span className="hr-timer-num-2">{timerData.hours}</span> Hours
                </>
              ) : timerData.hours > 0 ? (
                <>
                  <span className="hr-timer-num-1">{timerData.hours}</span> Hours{" "}
                  <span className="hr-timer-num-2">{timerData.minutes}</span> Minutes
                </>
              ) : (
                <>
                  <span className="hr-timer-num-1">{timerData.minutes}</span> Minutes{" "}
                  <span className="hr-timer-num-2">{timerData.seconds}</span> Seconds
                </>
              )}
            </div>
            <div className="hr-timer-label">Remaining</div>
          </>
        )}
      </div>

      {/* 1. Right side: cname > ename then stime */}
      <div className="hr-banner-right">
        {heading && <div className="hr-event-heading">{heading}</div>}
        {subInfo && <div className="hr-event-subinfo">{subInfo}</div>}
      </div>
    </div>
  );
};

export default HorseRacingBanner;
