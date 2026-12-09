/**
 * Utility for calculating casino exposure / profit-loss across all casino game types.
 * Computes exposure for mutually exclusive groups as well as independent single markets,
 * and formats spotsData so all casino components automatically display + (green) / - (red).
 */

const KNOWN_GROUPS = [
  // Amar Akbar Anthony
  ["Amar", "Akbar", "Anthony"],
  ["Even", "Odd"],
  ["Red", "Black"],
  ["Under 7", "Over 7"],

  // 2-player / 3-player winner markets
  ["Player A", "Player B"],
  ["Player A", "Player B", "Tie"],
  ["Player", "Banker"],
  ["Player", "Banker", "Tie"],
  ["Player", "Dealer"],
  ["Player", "Dealer", "Tie"],
  ["Dragon", "Tiger"],
  ["Dragon", "Tiger", "Tie"],
  ["Tiger", "Lion", "Dragon"],
  ["Yes", "No"],
  ["Goal", "No Goal"],
  ["High", "Low"],
  ["High", "Low", "Tie"],
  ["Fighter A", "Fighter B"],

  // 7 Up Down
  ["7 Up Player", "7 Down Player"],
  ["7 Up Dealer", "7 Down Dealer"],
  ["7 Up", "7 Down"],

  // Teen 20 / Teen 20C / Teen Muf
  ["Black A", "Red A"],
  ["Black B", "Red B"],
  ["Top 9 A", "Top 9 B"],
  ["M Baccarat A", "M Baccarat B"],
  ["3 Baccarat A", "3 Baccarat B"],
  ["Total A", "Total B"],
  ["Pair Plus A", "Pair Plus B"],

  // Poker 6
  ["Player 1", "Player 2", "Player 3", "Player 4", "Player 5", "Player 6"],

  // Card 32 / Teen 33
  ["Player 8", "Player 9", "Player 10", "Player 11"],

  // Suits & Joker
  ["Spade", "Heart", "Club", "Diamond"],
  ["Joker Spade", "Joker Heart", "Joker Club", "Joker Diamond"],
  ["Joker Odd", "Joker Even"],
  ["SA", "SB"],
  ["1st Bet", "2nd Bet"],
];

const TEEN9_CATEGORIES = [
  "Winner",
  "Pair",
  "Flush",
  "Straight",
  "Trio",
  "Straight Flush",
];

export const isBetOnRunner = (bet, runner) => {
  if (!bet || !runner) return false;

  const betSid = bet.sectionId != null ? String(bet.sectionId) : "";
  const betSubId = bet.subId != null && String(bet.subId) !== "0" ? String(bet.subId) : "";
  const runnerSid = runner.sid != null ? String(runner.sid) : "";
  const runnerSubId = runner.subId != null && String(runner.subId) !== "0" ? String(runner.subId) : "";

  // 1. If runner has both sid and subId (e.g. odd/even or andar/bahar sub-cards)
  if (runnerSubId && betSubId) {
    if (runnerSubId === betSubId) {
      if (!runnerSid || !betSid || runnerSid === betSid) {
        return true;
      }
    }
  }

  // 2. Direct sid match
  if (runnerSid && betSid && runnerSid === betSid) {
    if (runnerSubId && betSubId) {
      return runnerSubId === betSubId;
    }
    return true;
  }

  // 3. SubId on bet matches runner's sid (e.g. Andar Bahar cards where bet.subId has the card sid)
  if (runnerSid && betSubId && runnerSid === betSubId) {
    return true;
  }

  // 4. Name match fallback
  if (runner.nat && bet.sectionName) {
    const rName = String(runner.nat).trim().toLowerCase();
    const bName = String(bet.sectionName).trim().toLowerCase();
    if (rName === bName || bName.startsWith(`${rName}/`) || bName === `${rName}`) {
      return true;
    }
  }

  return false;
};

export const getRunnerGroup = (targetRunner, allRunners = []) => {
  if (!targetRunner || !Array.isArray(allRunners) || allRunners.length === 0) {
    return targetRunner ? [targetRunner] : [];
  }

  const targetNat = String(targetRunner.nat || "").trim();

  // 1. Check known named groups
  for (const group of KNOWN_GROUPS) {
    if (group.some((name) => name.toLowerCase() === targetNat.toLowerCase())) {
      const matched = allRunners.filter((r) => {
        const rNat = String(r.nat || "").trim().toLowerCase();
        const isInGroup = group.some((name) => name.toLowerCase() === rNat);
        if (!isInGroup) return false;
        if (targetRunner.subtype && r.subtype) {
          return targetRunner.subtype === r.subtype;
        }
        return true;
      });
      if (matched.length > 1) {
        return matched;
      }
    }
  }

  // 2. Check Teen9 category suffix (e.g. "Tiger Winner", "Lion Winner", "Dragon Winner")
  for (const cat of TEEN9_CATEGORIES) {
    if (targetNat.toLowerCase().endsWith(cat.toLowerCase())) {
      const matched = allRunners.filter((r) =>
        String(r.nat || "").trim().toLowerCase().endsWith(cat.toLowerCase())
      );
      if (matched.length > 1) {
        return matched;
      }
    }
  }

  // 3. Check by subtype if multiple runners share the exact subtype
  if (targetRunner.subtype && typeof targetRunner.subtype === "string") {
    const matched = allRunners.filter(
      (r) => r.subtype === targetRunner.subtype && r.visible !== 0
    );
    if (matched.length > 1) {
      return matched;
    }
  }

  // 4. Check by etype === "match"
  if (
    targetRunner.etype &&
    String(targetRunner.etype).toLowerCase() === "match"
  ) {
    const matched = allRunners.filter(
      (r) => String(r.etype).toLowerCase() === "match" && r.visible !== 0
    );
    if (matched.length > 1) {
      return matched;
    }
  }

  // 5. Special cases: RunTable / Lucky15 or Queen where all sub items are mutually exclusive
  const allRunsOrCards =
    allRunners.length > 1 &&
    allRunners.every(
      (r) =>
        r.nat &&
        (r.nat.includes("Run") ||
          r.nat.includes("Wicket") ||
          !isNaN(Number(r.nat)))
    );
  if (allRunsOrCards) {
    return allRunners;
  }

  // Fallback: single runner market
  return [targetRunner];
};

export const calculateExposure = (targetRunner, allRunners = [], bets = []) => {
  if (!targetRunner || !Array.isArray(bets) || bets.length === 0) {
    return undefined;
  }

  const group = getRunnerGroup(targetRunner, allRunners);
  const groupBets = bets.filter((bet) =>
    group.some((r) => isBetOnRunner(bet, r))
  );

  if (groupBets.length === 0) return undefined;

  // Mutually exclusive competition (winner markets)
  if (group.length > 1) {
    const exposure = groupBets.reduce((sum, bet) => {
      const amount = Number(bet.amount) || 0;
      const odds = parseFloat(bet.odds || bet.uRate || bet.bhav || 0);
      const isTarget = isBetOnRunner(bet, targetRunner);

      let multiplier;
      const isCard32Bet =
        bet.gType === "card32" ||
        bet.subType === "card32" ||
        bet.subType === "card32eu" ||
        bet.gType === "card32eu";
      if (isCard32Bet) {
        multiplier = odds >= 1 ? odds - 1 : odds;
      } else if (odds > 10) {
        multiplier = odds / 100;
      } else if (odds >= 1) {
        multiplier = odds - 1;
      } else {
        multiplier = odds;
      }

      if (bet.betType === "back") {
        return sum + (isTarget ? amount * multiplier : -amount);
      } else {
        return sum + (isTarget ? -amount * multiplier : amount);
      }
    }, 0);

    return Math.round(exposure);
  }

  // Single runner / independent market
  const runnerBets = bets.filter((bet) => isBetOnRunner(bet, targetRunner));
  if (runnerBets.length === 0) return undefined;

  const exposure = runnerBets.reduce((sum, bet) => {
    const amount = Number(bet.amount) || 0;
    const odds = parseFloat(bet.odds || bet.uRate || bet.bhav || 0);

    let multiplier;
    const isCard32Bet =
      bet.gType === "card32" ||
      bet.subType === "card32" ||
      bet.subType === "card32eu" ||
      bet.gType === "card32eu";
    if (isCard32Bet) {
      multiplier = odds >= 1 ? odds - 1 : odds;
    } else if (odds > 10) {
      multiplier = odds / 100;
    } else if (odds >= 1) {
      multiplier = odds - 1;
    } else {
      multiplier = odds;
    }

    if (bet.betType === "lay") {
      return sum - amount * multiplier;
    } else {
      return sum + amount * multiplier;
    }
  }, 0);

  return Math.round(exposure);
};

export const formatProfitLoss = (value) => {
  if (value === undefined || value === null || isNaN(value)) return "";
  return Number(value)
    .toFixed(3)
    .replace(/\.?0+$/, "");
};

export const buildCasinoSpotsData = (gameData, bets = []) => {
  if (!gameData || !Array.isArray(bets) || bets.length === 0) return [];

  const mids = new Set();
  if (gameData?.mid != null) mids.add(gameData.mid);
  if (gameData?.t1?.mid != null) mids.add(gameData.t1.mid);
  if (gameData?.t1?.oldgmid != null) mids.add(gameData.t1.oldgmid);
  if (gameData?.gmid != null) mids.add(gameData.gmid);
  if (Array.isArray(gameData)) {
    gameData.forEach((m) => {
      if (m?.mid != null) mids.add(m.mid);
      if (m?.gmid != null) mids.add(m.gmid);
    });
  }
  bets.forEach((b) => {
    if (b?.marketId != null) mids.add(b.marketId);
  });

  let allRunners = [];
  if (Array.isArray(gameData)) {
    gameData.forEach((m) => {
      if (Array.isArray(m?.sub)) allRunners.push(...m.sub);
      if (Array.isArray(m?.child)) allRunners.push(...m.child);
      if (Array.isArray(m?.section)) allRunners.push(...m.section);
    });
  } else {
    if (Array.isArray(gameData?.sub)) allRunners.push(...gameData.sub);
    if (Array.isArray(gameData?.child)) allRunners.push(...gameData.child);
    if (Array.isArray(gameData?.section)) allRunners.push(...gameData.section);
  }

  // Also include any runners represented in bets if not in allRunners
  bets.forEach((b) => {
    if (b?.sectionId && !allRunners.some((r) => String(r.sid) === String(b.sectionId))) {
      allRunners.push({
        sid: b.sectionId,
        subId: b.subId ?? 0,
        nat: b.sectionName,
        subtype: b.subType,
      });
    }
  });

  const expandedRunners = [...allRunners];
  allRunners.forEach((r) => {
    if (Array.isArray(r?.odds)) {
      r.odds.forEach((o) => {
        expandedRunners.push({
          ...o,
          sid: r.sid,
          subId: o.sid,
          nat: `${r.nat} - ${o.nat}`,
        });
      });
    }
  });

  const sdata = [];

  expandedRunners.forEach((runner) => {
    const exp = calculateExposure(runner, expandedRunners, bets);
    if (exp !== undefined && !isNaN(exp)) {
      sdata.push({
        sid: runner.sid,
        subId: runner.subId ?? runner.sid,
        amount: exp,
        profit: exp,
      });
      // Also push string / number converted sid to prevent strict equality failures
      if (typeof runner.sid === "number") {
        sdata.push({
          sid: String(runner.sid),
          subId: runner.subId != null ? String(runner.subId) : String(runner.sid),
          amount: exp,
          profit: exp,
        });
      } else if (typeof runner.sid === "string" && !isNaN(Number(runner.sid))) {
        sdata.push({
          sid: Number(runner.sid),
          subId: runner.subId != null ? Number(runner.subId) : Number(runner.sid),
          amount: exp,
          profit: exp,
        });
      }
    }
  });

  const result = Array.from(mids).map((mid) => ({
    mid,
    sdata,
  }));

  // Include null and undefined mid fallback
  result.push({ mid: null, sdata }, { mid: undefined, sdata });

  return result;
};
