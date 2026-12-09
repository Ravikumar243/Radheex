"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { debounce } from "lodash";
import "./account-statement.css";
import CasinoHeader from "@/components/CasinoHeader";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import CustomPagination from "@/components/CustomPagination";
import {
  getAccountStatement,
  fetchAccountData,
} from "@/services/accountStatement";
import CasinoBottomResult from "@/components/CasinoBottomResult";
import { lastCasinoResultRequest } from "@/services/layout";
import moment from "moment";
import { useUser } from "@/Context/UserProvider";
import { cleanBookmaker, cleanMarketDisplay, cleanNormal1, formatNumber } from "@/libs/utils";

const AccountStatement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [rawData, setRawData] = useState([]);
  const [accountStatement, setAccountStatement] = useState([]);
  const { user, setIsLoading } = useUser();
  const [selectType, setSelectType] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const [showBottomResult, setShowBottomResult] = useState({
    isShow: false,
    record: null,
  });

  const lastProcessedTerm = useRef("");

  useEffect(() => {
    const today = moment();
    const sevenDaysAgo = moment().subtract(7, "days");
    setStartDate(sevenDaysAgo.toDate());
    setEndDate(today.toDate());
  }, []);

  const minDate = moment().subtract(1, "month").toDate();
  const maxDate = new Date();

  const fetchAccountStatement = async (selectedType) => {
    try {
      if (!startDate || !endDate) {
        return;
      }

      setIsLoading(true);

      const formattedStartDate =
        moment(startDate).format("YYYY-MM-DD");

      const formattedEndDate =
        moment(endDate).format("YYYY-MM-DD");
      let response = [];

      switch (selectedType) {
        case "account":
          response = await fetchAccountData(user?._id, {
            startDate: formattedStartDate,
            endDate: formattedEndDate,
          });
          break;

        case "game":
        case "casino":
        case "crash":
          response = await getAccountStatement(
            selectedType,
            {
              startDate: formattedStartDate,
              endDate: formattedEndDate,
            }
          );
          break;

        default:
          return;
      }

      console.log("API RESPONSE", response);

      const cleanedResponse = cleanMarketDisplay(response || []);
      setRawData(cleanedResponse);
      setAccountStatement(cleanedResponse);
      setSelectType(selectedType);
      setCurrentPage(1);
    } catch (error) {
      console.log("FETCH ERROR", error);

      setRawData([]);
      setAccountStatement([]);
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((term) => {
      if (!term.trim()) {
        setAccountStatement(rawData);
        if (lastProcessedTerm.current !== "") {
          setCurrentPage(1);
          lastProcessedTerm.current = "";
        }
        return;
      }

      const lowerTerm = term.toLowerCase();

      const filtered = rawData.filter((item) => {
        if (selectType === "account") {
          return (
            item?.remarks?.toLowerCase().includes(lowerTerm) ||
            moment(item?.createdAt).format("DD/MM/YYYY").includes(term) ||
            item?.amount?.toString().includes(term)
          );
        }

        if (item?.isSynthetic) {
          return item?.remarks?.toLowerCase().includes(lowerTerm);
        }

        const bet = item?.bets?.[0];
        return (
          bet?.eventName?.toLowerCase().includes(lowerTerm) ||
          item?.marketId?.toString().includes(term) ||
          bet?.sectionName?.toLowerCase().includes(lowerTerm) ||
          moment(bet?.updatedAt).format("DD/MM/YYYY").includes(term)
        );
      });

      setAccountStatement(filtered);
      if (term !== lastProcessedTerm.current) {
        setCurrentPage(1);
        lastProcessedTerm.current = term;
      }
    }, 300),
    [rawData, selectType],
  );

  useEffect(() => {
    debouncedSearch(searchTerm);
  }, [searchTerm, debouncedSearch]);

  const totalPages = Math.ceil(accountStatement.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = accountStatement.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="report-page">
      <div className="center-container">
        <div className="card">
          <CasinoHeader
            title="Account Statement"
            className="card-header report-title-card-header"
          />
          <div className="card-body">
            <CasinoForm
              selectType={selectType}
              fetchAccountStatement={fetchAccountStatement}
              startDate={startDate}
              setStartDate={setStartDate}
              endDate={endDate}
              setEndDate={setEndDate}
              minDate={minDate}
              maxDate={maxDate}
            />
            <CasinoControls
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              totalRecords={rawData.length}
              filteredRecords={accountStatement.length}
              itemsPerPage={itemsPerPage}
              setItemsPerPage={setItemsPerPage}
            />

            <div className="mt-2 table-responsive">
              <table className="table table-bordered table-striped">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th className="text-end">Sr no</th>
                    <th className="text-end">Credit</th>
                    <th className="text-end">Debit</th>
                    <th className="text-end">Pts</th>
                    <th>Remark</th>
                  </tr>
                </thead>

                {selectType === "account" || selectType === "crash" ? (
                  <tbody>
                    {accountStatement.length > 0 ? (
                      currentItems.map((item, index) => {
                        // ACCOUNT + CRASH VIEW
                        if (
                          selectType === "account" ||
                          selectType === "crash"
                        ) {
                          const isCommission =
                            item?.statementType === "commission" ||
                            item?.rowType === "commission" ||
                            item?.remarks?.toLowerCase()?.includes("commission");
                          const isClickable = selectType === "account" && !item?.isSynthetic && !isCommission;
                          return (
                            <tr
                              key={index}
                              className={isClickable ? "cursor-pointer" : ""}
                              onClick={isClickable ? async () => {
                                try {
                                  setIsLoading(true);
                                  if (item?.bets?.[0]?.subType) {
                                    const response =
                                      await lastCasinoResultRequest({
                                        gmid: 0,
                                        mid: item?.marketId,
                                        gtype: item?.bets[0]?.gType,
                                        dtype: "cs",
                                      });
                                    if (response?.t1?.rid) {
                                      setShowBottomResult({
                                        isShow: true,
                                        record: response,
                                        gtype: item?.bets[0]?.gType,
                                        bets: item?.bets,
                                        profit: item?.totalProfit || item?.amount,
                                      });
                                    }
                                  } else {
                                    setShowBottomResult({
                                      isShow: true,
                                      gtype: item?.bets?.[0]?.gType,
                                      bets: item?.bets,
                                      profit: item?.totalProfit || item?.amount,
                                    });
                                  }
                                } catch (error) {
                                  console.log(error);
                                } finally {
                                  setIsLoading(false);
                                }
                              } : undefined}
                            >
                              <td>
                                {moment(item?.createdAt).format(
                                  "DD/MM/YYYY HH:mm:ss"
                                )}
                              </td>

                              <td className="text-end">
                                {indexOfFirstItem + index + 1}
                              </td>

                              <td className="text-success text-end">
                                {selectType === "account"
                                  ? item?.amount > 0
                                    ? formatNumber(item.amount)
                                    : ""
                                  : item?.credit > 0
                                    ? formatNumber(item.credit)
                                    : ""}
                              </td>

                              <td className="text-danger text-end">
                                {selectType === "account"
                                  ? item?.amount < 0
                                    ? formatNumber(Math.abs(item.amount))
                                    : ""
                                  : item?.debit > 0
                                    ? formatNumber(item.debit)
                                    : ""}
                              </td>

                              <td
                                className={`text-end ${item?.pts > 0
                                  ? "text-success"
                                  : "text-danger"
                                  }`}
                              >
                                {formatNumber(item?.pts || 0)}
                              </td>

                              <td>{cleanMarketDisplay(item?.remarks) || "-"}</td>
                            </tr>
                          );
                        }

                        // GAME + CASINO VIEW
                        const isCommission =
                          item?.statementType === "commission" ||
                          item?.rowType === "commission" ||
                          item?.remarks?.toLowerCase()?.includes("commission");
                        const isClickable = !item?.isSynthetic && !isCommission;
                        return (
                          <tr
                            key={index}
                            className={isClickable ? "cursor-pointer" : ""}
                            onClick={async () => {
                              try {
                                if (!isClickable) return;

                                setIsLoading(true);

                                if (item?.bets?.[0]?.subType) {
                                  const response =
                                    await lastCasinoResultRequest({
                                      gmid: 0,
                                      mid: item?.marketId,
                                      gtype: item?.bets[0]?.gType,
                                      dtype: "cs",
                                    });

                                  if (response?.t1?.rid) {
                                    setShowBottomResult({
                                      isShow: true,
                                      record: response,
                                      gtype: item?.bets[0]?.gType,
                                      bets: item?.bets,
                                      profit: item?.totalProfit,
                                    });
                                  }
                                } else {
                                  setShowBottomResult({
                                    isShow: true,
                                    gtype: item?.bets?.[0]?.gType,
                                    bets: item?.bets,
                                    profit: item?.totalProfit,
                                  });
                                }
                              } catch (err) {
                                console.log(err);
                              } finally {
                                setIsLoading(false);
                              }
                            }}
                          >
                            <td>
                              {moment(
                                item?.bets?.[0]?.updatedAt ||
                                item?.lastUpdated
                              ).format("DD/MM/YYYY HH:mm:ss")}
                            </td>

                            <td className="text-end">
                              {indexOfFirstItem + index + 1}
                            </td>

                            <td className="text-success text-end">
                              {item?.totalProfit > 0
                                ? formatNumber(item.totalProfit)
                                : ""}
                            </td>

                            <td className="text-danger text-end">
                              {item?.totalProfit < 0
                                ? formatNumber(
                                  Math.abs(item.totalProfit)
                                )
                                : ""}
                            </td>

                            <td
                              className={`text-end ${item?.pts > 0
                                ? "text-success"
                                : "text-danger"
                                }`}
                            >
                              {formatNumber(item?.pts || 0)}
                            </td>

                            <td>
                              {item?.isSynthetic || item?.statementType === "commission" || item?.rowType === "commission" || item?.remarks?.toLowerCase()?.includes("commission")
                                ? cleanMarketDisplay(item?.remarks)
                                : `${item?.bets?.[0]?.eventName} | R.No: ${item?.bets?.[0]?.marketId}`}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center">
                          No results found
                        </td>
                      </tr>
                    )}
                  </tbody>
                ) : (
                  (selectType === "game" || selectType === "casino") && (
                    <tbody>
                      {accountStatement.length > 0 ? (
                        currentItems.map((item, index) => {
                          const isCommission =
                            item?.statementType === "commission" ||
                            item?.rowType === "commission" ||
                            item?.remarks?.toLowerCase()?.includes("commission");
                          const isClickable = !item?.isSynthetic && !isCommission;
                          return (
                          <tr
                            key={index}
                            className={isClickable ? "cursor-pointer" : ""}
                            onClick={async () => {
                              try {
                                if (!isClickable) return;
                                setIsLoading(true);
                                if (item?.bets?.[0]?.subType) {
                                  const response =
                                    await lastCasinoResultRequest({
                                      gmid: 0,
                                      mid: item?.marketId,
                                      gtype: item?.bets[0]?.gType,
                                      dtype: "cs",
                                    });
                                  if (response?.t1?.rid) {
                                    setShowBottomResult({
                                      isShow: true,
                                      record: response,
                                      gtype: item?.bets[0]?.gType,
                                      bets: item?.bets,
                                      profit: item?.totalProfit,
                                    });
                                  }
                                } else {
                                  setShowBottomResult({
                                    isShow: true,
                                    gtype: item?.bets[0]?.gType,
                                    bets: item?.bets,
                                    profit: item?.totalProfit,
                                  });
                                }
                              } catch (error) {
                                console.log(error);
                              } finally {
                                setIsLoading(false);
                              }
                            }}
                          >
                            <td>
                              {moment(
                                item?.bets?.[0]?.updatedAt || item?.lastUpdated,
                              ).format("DD/MM/YYYY HH:mm:ss")}
                            </td>
                            <td className="text-end">
                              {indexOfFirstItem + index + 1}
                            </td>
                            <td className="text-success text-end">
                              {item?.totalProfit > 0
                                ? formatNumber(item.totalProfit)
                                : ""}
                            </td>
                            <td className="text-danger text-end">
                              {item?.totalProfit < 0
                                ? formatNumber(Math.abs(item.totalProfit))
                                : ""}
                            </td>
                            <td
                              className={`text-end ${item.pts > 0 ? "text-success" : "text-danger"
                                }`}
                            >
                              {formatNumber(item?.pts) || 0}
                            </td>
                            {/* <td>
                              {item?.isSynthetic
                                ? item?.remarks
                                : `${item?.bets?.[0]?.eventName} | R.No: ${item?.bets?.[0]?.marketId}`}
                            </td> */}
                            <td>
                              {(() => {
                                if (item?.isSynthetic || item?.statementType === "commission" || item?.rowType === "commission") {
                                  return cleanMarketDisplay(item?.remarks);
                                }

                                const bet = item?.bets?.[0];

                                // CRASH
                                if (selectType === "crash") {
                                  return cleanMarketDisplay(item?.remarks) || "-";
                                }

                                // CASINO
                                if (selectType === "casino") {
                                  const marketId = bet?.marketId || bet?.mid || item?.marketId || item?.mid;
                                  return [
                                    cleanMarketDisplay(bet?.gType),
                                    marketId ? `R.NO: ${marketId}` : null,
                                    bet?.eventName,
                                    cleanMarketDisplay(bet?.sectionName),
                                    bet?.cresult?.winnat,
                                  ]
                                    .filter(Boolean)
                                    .join(" | ");
                                }

                                // SPORT
                                const sportName =
                                  bet?.etid === "4"
                                    ? "Cricket"
                                    : bet?.etid === "1"
                                      ? "Football"
                                      : bet?.etid === "2"
                                        ? "Tennis"
                                        : bet?.etid === "10"
                                        ? "Horse Racing"
                                        : bet?.etid === "65"
                                        ? "Greyhound Racing"
                                        : "Sports";

                                const runValue =
                                  bet?.gType === "fancy1"
                                    ? bet?.run === 1
                                      ? "Yes"
                                      : bet?.run === 0
                                        ? "No"
                                        : bet?.run
                                    : bet?.gType === "oddeven"
                                      ? bet?.run === 1
                                        ? "Odd"
                                        : bet?.run === 0
                                          ? "Even"
                                          : bet?.run
                                      : bet?.winner ?? bet?.run ?? "-";

                                return [
                                  sportName,
                                  bet?.eventName,
                                  cleanMarketDisplay(bet?.marketName),
                                  ["Normal", "Over By Over", "Ball By Ball"].includes(cleanNormal1(bet?.marketName)) 
                                //   || (
                                //   bet.cType === "superover2" &&
                                //   bet.gType === "fancy"
                                // )
                                    ? `${cleanMarketDisplay(bet?.sectionName)} / ${bet?.size}`
                                    : cleanMarketDisplay(bet?.sectionName),
                                  runValue,
                                ]
                                  .filter(Boolean)
                                  .join(" | ");
                              })()}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                        <tr>
                          <td colSpan="6" className="text-center">
                            No results found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  )
                )}
              </table>
            </div>

            {accountStatement.length > 0 && (
              <CustomPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </div>
        </div>
      </div>

      {showBottomResult?.isShow && (
        <CasinoBottomResult
          show={showBottomResult.isShow}
          record={showBottomResult.record}
          onHide={() => setShowBottomResult({ isShow: false, record: null })}
          gameEtId={showBottomResult.gtype}
          bets={showBottomResult.bets}
          profit={showBottomResult.profit}
        />
      )}
    </div>
  );
};

// Updated CasinoForm with Start & End Date + Constraints
const CasinoForm = ({
  fetchAccountStatement,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  minDate,
  maxDate,
}) => {
  const [selectedReportType, setSelectedReportType] = useState("account");
  const startDateRef = useRef(null);
  const endDateRef = useRef(null);

  return (
    <form className="row row10">
      {/* Start Date */}
      <div className="col-lg-2 col-md-3">
        <div className="date-picker mb-2">
          <DatePicker
            ref={startDateRef}
            selected={startDate}
            onChange={(date) => setStartDate(date)}
            dateFormat="dd/MM/yyyy"
            className="form-control w-100"
            wrapperClassName="custom-datepicker-wrapper"
            placeholderText="Start Date"
            maxDate={maxDate}
            minDate={minDate}
          />
          <i
            className="far fa-calendar"
            onClick={() => startDateRef.current?.setOpen(true)}
          ></i>
        </div>
      </div>

      {/* End Date */}
      <div className="col-lg-2 col-md-3">
        <div className="date-picker mb-2">
          <DatePicker
            ref={endDateRef}
            selected={endDate}
            onChange={(date) => setEndDate(date)}
            dateFormat="dd/MM/yyyy"
            className="form-control w-100"
            wrapperClassName="custom-datepicker-wrapper"
            placeholderText="End Date"
            maxDate={maxDate}
            minDate={minDate}
          />
          <i
            className="far fa-calendar"
            onClick={() => endDateRef.current?.setOpen(true)}
          ></i>
        </div>
      </div>

      {/* Report Type */}
      <div className="col-lg-3 col-md-4">
        <select
          className="form-select mb-2"
          value={selectedReportType}
          onChange={(e) => setSelectedReportType(e.target.value)}
        >
          <option value="" disabled>
            Select Report Type
          </option>
          <option value="account">Deposit/Withdraw Reports</option>
          <option value="game">Sport Report</option>
          <option value="casino">Casino Reports</option>
          <option value="crash">Crash</option>

        </select>
      </div>

      {/* Submit Button */}
      <div className="col-lg-2 col-md-2 d-grid">
        <button
          type="button"
          className="btn btn-primary btn-block h-38"
          onClick={(e) => {
            e.preventDefault();
            fetchAccountStatement(selectedReportType);
          }}
        >
          Submit
        </button>
      </div>
    </form>
  );
};

const CasinoControls = ({
  searchTerm,
  setSearchTerm,
  filteredRecords,
  itemsPerPage,
  setItemsPerPage,
}) => {
  return (
    <div className="row row10 mt-2  justify-content-between">
      {/* Show Entries Dropdown */}
      <div className="col-lg-2 col-6">
        <div className="input-group mb-2">
          <span className="me-2 align-self-center">Show</span>
          <select
            className="form-select"
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
          >
            {[10, 20, 30, 40, 50].map((num) => (
              <option key={num} value={num}>
                {num}
              </option>
            ))}
          </select>
          <span className="ms-2 align-self-center">Entries</span>
        </div>
      </div>

      {/* Search Box */}
      <div className="col-lg-2 col-6">
        <div className="input-group mb-2">
          <span className="me-2 align-self-center">Search:</span>
          <input
            type="search"
            className="form-control"
            placeholder={`${filteredRecords} records...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default AccountStatement;
