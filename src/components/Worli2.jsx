import React, { useState, useEffect } from "react";
import "./Worli.css";
import { getWorliMatkaData } from "@/services/dashboard";
import BetLock from "./BetLock";

const Worli2 = ({ data, gameEtId, onSelect }) => {
  const [selected, setSelected] = useState(null);
  const [gameData, setGameData] = useState(null);

  const fetchApi = async () => {
    try {
      const res = await getWorliMatkaData({ sid: 1, gType: "worli2" });
      setGameData(res?.Table?.[0]);
      setSelected(null);
    } catch (error) {}
  };

  useEffect(() => {
    fetchApi();
  }, []);

  const item = data?.sub?.find((t) => String(t.sid) === "1") || data?.sub?.[0];

  return (
    <div className="worli-table position-relative">
      {item?.gstatus === "SUSPENDED" && (
        <BetLock content={<div className="lock-img" />} />
      )}
      <div className="worlibox ">
        <div className="worli-left">
          <div className="worli-box-title">
            <b>{gameData?.single}</b>
          </div>
          <div className="worli-box-row">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                className={`${
                  selected?.value?.includes(n) ? "selected" : ""
                } worli-odd-box back`}
                key={n}
                onClick={() => {
                  if (item?.gstatus === "SUSPENDED") return;
                  const selectedData = {
                    value: [n],
                    clear: () => setSelected(null),
                  };
                  setSelected(selectedData);
                  onSelect(
                    {
                      ...item,
                      otype: "back",
                      nat: `${n} Single `,
                      b: gameData?.single,
                    },
                    data,
                    null,
                    selectedData
                  );
                }}
              >
                <span className="worli-odd">{n}</span>
              </div>
            ))}
          </div>
          <div className="worli-box-row">
            {[6, 7, 8, 9, 0].map((n) => (
              <div
                className={`${
                  selected?.value?.includes(n) ? "selected" : ""
                } worli-odd-box back`}
                key={n}
                onClick={() => {
                  if (item?.gstatus === "SUSPENDED") return;
                  const selectedData = {
                    value: [n],
                    clear: () => setSelected(null),
                  };
                  setSelected(selectedData);
                  onSelect(
                    {
                      ...item,
                      otype: "back",
                      nat: `${n} Single `,
                      b: gameData?.single,
                    },
                    data,
                    null,
                    selectedData
                  );
                }}
              >
                <span className="worli-odd">{n}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="worli-right">
          <div className="worli-box-title">
            <b>{gameData?.multi}</b>
          </div>
          <div className="worli-box-row">
            <div
              className={`${
                selected?.value?.includes("Line 1") ? "selected" : ""
              } worli-odd-box back`}
              onClick={() => {
                if (item?.gstatus === "SUSPENDED") return;
                const selectedData = {
                  value: ["Line 1"],
                  clear: () => setSelected(null),
                };
                setSelected(selectedData);
                onSelect(
                  {
                    ...item,
                    otype: "back",
                    nat: `Line 1 Single `,
                    b: gameData?.multi,
                    stakeMultiple: 5,
                  },
                  data,
                  null,
                  selectedData
                );
              }}
            >
              <span className="worli-odd">Line 1</span>
              <span className="d-block">1|2|3|4|5</span>
            </div>
            <div
              className={`${
                selected?.value?.includes("ODD") ? "selected" : ""
              } worli-odd-box back`}
              onClick={() => {
                if (item?.gstatus === "SUSPENDED") return;
                const selectedData = {
                  value: ["ODD"],
                  clear: () => setSelected(null),
                };
                setSelected(selectedData);
                onSelect(
                  {
                    ...item,
                    otype: "back",
                    nat: `ODD Single `,
                    b: gameData?.multi,
                    stakeMultiple: 5,
                  },
                  data,
                  null,
                  selectedData
                );
              }}
            >
              <span className="worli-odd">ODD</span>
              <span className="d-block">1|3|5|7|9</span>
            </div>
          </div>
          <div className="worli-box-row">
            <div
              className={`${
                selected?.value?.includes("Line 2") ? "selected" : ""
              } worli-odd-box back`}
              onClick={() => {
                if (item?.gstatus === "SUSPENDED") return;
                const selectedData = {
                  value: ["Line 2"],
                  clear: () => setSelected(null),
                };
                setSelected(selectedData);
                onSelect(
                  {
                    ...item,
                    otype: "back",
                    nat: `Line 2 Single `,
                    b: gameData?.multi,
                    stakeMultiple: 5,
                  },
                  data,
                  null,
                  selectedData
                );
              }}
            >
              <span className="worli-odd">Line 2</span>
              <span className="d-block">6|7|8|9|0</span>
            </div>
            <div
              className={`${
                selected?.value?.includes("EVEN") ? "selected" : ""
              } worli-odd-box back`}
              onClick={() => {
                if (item?.gstatus === "SUSPENDED") return;
                const selectedData = {
                  value: ["EVEN"],
                  clear: () => setSelected(null),
                };
                setSelected(selectedData);
                onSelect(
                  {
                    ...item,
                    otype: "back",
                    nat: `EVEN Single `,
                    // b: gameData?.multi || 9.5,
                    b: gameData?.multi,

                    stakeMultiple: 5,
                  },
                  data,
                  null,
                  selectedData
                );
              }}
            >
              <span className="worli-odd">EVEN</span>
              <span className="d-block">2|4|6|8|0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Worli2;
