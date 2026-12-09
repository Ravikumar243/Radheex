import React from "react";
import PropTypes from "prop-types";

function getCardPoints(cardStr) {
  if (!cardStr) return { totalCards: 0, totalPoints: 0 };

  const tokens = cardStr
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  let totalCards = 0;
  let totalPoints = 0;

  tokens.forEach((token) => {
    // Extract the rank (remove suit letters if any)
    const rank = token.replace(/[^0-9AJQK]/gi, "").toUpperCase();

    if (rank === "1" || rank === "") return; // ignore invalid placeholders

    totalCards++;

    if (!isNaN(rank)) {
      // Numeric card (2–10)
      totalPoints += parseInt(rank, 10);
    } else {
      // Face cards
      switch (rank) {
        case "A":
          totalPoints += 1;
          break;
        case "J":
          totalPoints += 11;
           break;
        case "Q":
          totalPoints += 12;
           break;
        case "K":
          totalPoints += 13;
          break;
        default:
          break;
      }
    }
  });

  return { totalCards, totalPoints };
}

const FlipCard = ({ cardId, alt }) => {
  const safeId = !cardId || cardId === "" ? "1" : cardId;
  const src = `/v91/static/front/img/cards/${safeId}.jpg`;

  console.log("🃏 CARD ID:", cardId);
  console.log("🖼️ CARD IMAGE:", src);

  return (
    <div className="flip-card" aria-hidden>
      <div className="flip-card-inner">
        <div className="flip-card-front">
          <img src={src} alt={alt} 
           onLoad={() => console.log("✅ BACK IMAGE LOADED:", src)}
            onError={() => console.error("❌ BACK IMAGE FAILED:", src)} />
        </div>
        <div className="flip-card-back">
          <img src={src} alt={alt}
           onLoad={() => console.log("✅ BACK IMAGE LOADED:", src)}
            onError={() => console.error("❌ BACK IMAGE FAILED:", src)} />
        </div>
      </div>
    </div>
  );
};

const MogamboResult = ({ cards }) => {
    console.log("🔥🔥 MOGAMBO RESULT CARDS:", cards);
  const cardsList = Array.isArray(cards)
    ? cards
    : typeof cards === "string" && cards.trim()
    ? cards.split(/[|,]/)
    : [];

  const dagaCard = cardsList[0] || "1";
  const tejaCard = cardsList[1] || "1";
  const mogamboCard = cardsList[2] || "1";

  const total = getCardPoints([dagaCard, tejaCard, mogamboCard].join(",")).totalPoints;

  return (
    <div className="mogambo">
      <h5 className="mogambo-total m-0">Total: {total ?? 0}</h5>

      <div className="mt-1">
        <h5 className="m-0">Daga / Teja</h5>

        <div
          className="flip-card-container"
          role="group"
          aria-label="Daga Teja cards"
        >
          <FlipCard cardId={dagaCard} alt={`card-${dagaCard}`} />
          <span className="card-devider" />
          <FlipCard cardId={tejaCard} alt={`card-${tejaCard}`} />
        </div>
      </div>

      <div className="">
        <h5 className="m-0">Mogambo</h5>

        <div
          className="flip-card-container"
          role="group"
          aria-label="Mogambo card"
        >
          <FlipCard cardId={mogamboCard} alt={`card-${mogamboCard}`} />
        </div>
      </div>
    </div>
  );
};

MogamboResult.propTypes = {
  cards: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  ),
};

export default React.memo(MogamboResult);
