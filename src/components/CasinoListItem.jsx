 
"use client";
 
import React from "react";
import { useNavigate } from "react-router-dom";
import "./CasinoListItem.css";
import { showToast } from "@/libs/toast-utilis";
 
const CasinoListItem = ({
  name,
  image,
  link = "#",
  isLock = false,
  errorMessage,
  onClick,
  gmId,
  gmid,
}) => {
  const navigate = useNavigate();
 
  const handleClick = (e) => {
    if (isLock) {
      e.preventDefault();
      showToast.error(errorMessage);
      return;
    }
 
    if (onClick) {
      e.preventDefault();
      onClick();
      return;
    }
 
    if (link && link !== "#") {
      e.preventDefault();
      navigate(link);
    }
  };
 
  // const bannerStyle = {
  //   backgroundImage: `url("${image || "/casino-icons/default.jpg"}"), url("/casino-icons/default.jpg")`,
  // };

  const id = (
    gmId ||
    gmid ||
    (typeof link === "string" && link.includes("/casino/")
      ? link.split("/casino/")[1]?.split("/")[0]?.split("?")[0]
      : "") ||
    ""
  ).toString().trim().toLowerCase();

  const isGif = ["worli3", "dolidana", "mogambo"].includes(id);
  const ext = isGif ? "gif" : "jpg";
  const gameImage = id
    ? `https://cdn.926assets.com/g1-casino-icons/lc/${id}.${ext}`
    : (image || "/casino-icons/default.jpg");

  const bannerStyle = {
    backgroundImage: `url("${gameImage}"), url("/casino-icons/default.jpg")`,
  };
 
  return (
    <div className="casino-list-item">
      {isLock ? (
        <div
          onClick={() => {
            showToast.error(errorMessage);
          }}
        >
          <div
            className="casino-list-item-banner"
            style={bannerStyle}
          />
 
          {/* ----- static image new code -------------- */}
          {/* <div
            className="casino-list-item-banner"
            style={{
              backgroundImage: `url("${gmid === "worli3"
                  ? "https://nd.sprintstaticdata.com/casino-icons/lc/worli3.gif"
                  : image
                }"), url("/casino-icons/default.jpg")`,
            }}
          /> */}
 
          {name && <div className="casino-list-name">{name}</div>}
        </div>
      ) : (
        <a href={link} onClick={handleClick}>
          <div
            className="casino-list-item-banner"
            style={bannerStyle}
          />
          {name && <div className="casino-list-name">{name}</div>}
        </a>
      )}
    </div>
  );
};
 
export default CasinoListItem;
 
// ------------------------old code till 21stoct-------------------------
// "use client";
// import React from "react";
// import "./CasinoListItem.css";
// import { showToast } from "@/libs/toast-utilis";
 
// const CasinoListItem = ({
//   name,
//   image,
//   link = "#",
//   isLock = false,
//   errorMessage,
//   onClick,
// }) => {
//   const handleClick = (e) => {
//     if (onClick) {
//       e.preventDefault();
//       onClick();
//     }
//   };
//   return (
//     <div className="casino-list-item">
//       {isLock ? (
//         <div
//           onClick={() => {
//             showToast.error(errorMessage);
//           }}
//         >
//           <div
//             className="casino-list-item-banner"
//             style={{
//               backgroundImage: `url("${image}"), url("/casino-icons/default.jpg")`,
//             }}
//           />
 
//           {/* -----static image new code -------------- */}
//           {/* <div
//             className="casino-list-item-banner"
//             style={{
//               backgroundImage: `url("${gmid === "worli3"
//                   ? "https://nd.sprintstaticdata.com/casino-icons/lc/worli3.gif"
//                   : image
//                 }"), url("/casino-icons/default.jpg")`,
//             }}
//           /> */}
//           {name && <div className="casino-list-name">{name}</div>}
//         </div>
//       ) : (
//         <a href={link} onClick={handleClick}>
//           <div
//             className="casino-list-item-banner"
//             style={{
//               backgroundImage: `url("${image}"), url("/casino-icons/default.jpg")`,
//             }}
//           />
//           {name && <div className="casino-list-name">{name}</div>}
//         </a>
//       )}
//     </div>
//   );
// };
 
// export default CasinoListItem;
 
 