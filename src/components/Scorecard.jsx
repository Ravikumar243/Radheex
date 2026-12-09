import React from "react";
import "./Scorecard.css";

const Scorecard = ({ scoreboard }) => {
  const {
    message = "Score not available",
    balls = [],
    teams = [],
  } = scoreboard || {};

  return (
    <div className="scorecard mb-1">
      <div className="row">

        <div className="col-12 col-md-6">
          {teams?.length > 0 ? (
            teams.map((item, index) => (
              <p className="team-1 row" key={index}>
                <span className="team-name col-3">
                  {item?.name || "-"}
                </span>

                <span className="score col-4 text-end">
                  {item?.score || "0"}
                </span>

                <span className="team-name col-5">
                  {item?.crr ? `CRR ${item.crr}` : ""}
                  {item?.rr ? ` RR ${item.rr}` : ""}
                </span>
              </p>
            ))
          ) : (
            <p className="text-center">
              No team score available
            </p>
          )}
        </div>


        <div className="col-12 col-md-6">
          <div className="row">
            <div className="col-12">

              {message && (
                <div className="text-xl-end">
                  <span>{message}</span>
                </div>
              )}


              <p className="text-xl-end ball-by-ball mt-2 p-0 mb-0">

                {balls?.length > 0 ? (
                  balls
                    .filter((item) => item?.length > 0)
                    .map((item, index) => (
                      <span
                        key={index}
                        className={`ball-runs ${item === "4"
                          ? "four"
                          : item === "ww"
                            ? "wicket"
                            : item === "6"
                              ? "six"
                              : ""
                          }`}
                      >
                        {item}
                      </span>
                    ))
                ) : (
                  <span>No live ball updates</span>
                )}

              </p>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Scorecard;