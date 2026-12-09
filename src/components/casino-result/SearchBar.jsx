import { getTreeList } from "@/services/layout";
import { Link } from "react-router-dom";
import React, { useCallback, useEffect, useRef, useState } from "react";
import debounce from "lodash.debounce";
import moment from "moment";

const getNodeLabel = (item) => String(item?.name ?? item?.ename ?? "");
const getMatchLabel = (item) => String(item?.ename ?? item?.name ?? "");

const collectMatchingLeaves = (item, query, parentMatches = false) => {
  if (!item || typeof item !== "object") return [];

  const searchableText = `${item.name ?? ""} ${item.ename ?? ""}`.toLowerCase();
  const matches = parentMatches || searchableText.includes(query);
  const children = Array.isArray(item.children)
    ? item.children.filter((child) => child && typeof child === "object")
    : [];

  if (children.length === 0) return matches ? [item] : [];
  return children.flatMap((child) =>
    collectMatchingLeaves(child, query, matches)
  );
};

const getMatchPath = (match) => `/${match?.iscc === 0
  ? "game-details"
  : match?.iscc === 1
    ? "cricketv"
    : "virtual-cricket"
}/${match?.etid}/${match?.gmid}`;

const formatEventTime = (value) => {
  if (value === undefined || value === null || value === "") return "";

  const formats = [
    "M/D/YYYY hh:mm:ss A",
    "M/D/YYYY h:mm:ss A",
    "DD/MM/YYYY HH:mm:ss",
    "DD/MM/YYYY hh:mm:ss A",
    "YYYY-MM-DD HH:mm:ss",
    "YYYY-MM-DDTHH:mm:ss",
    moment.ISO_8601,
  ];
  const numericValue = Number(value);
  let date = typeof value === "number" ||
    (String(value).trim() && Number.isFinite(numericValue))
    ? moment(numericValue > 1e11 ? numericValue : numericValue * 1000)
    : moment(value, formats, true);

  if (!date.isValid()) date = moment(value);
  return date.isValid() ? date.format("DD/MM/YYYY HH:mm:ss") : String(value);
};

const SearchBar = ({ showSearchInput, onSearchClick, className }) => {
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const treeDataPromise = useRef(null);

  const handleSearch = useCallback(
    debounce(async (query) => {
      const normalizedQuery = query.trim().toLowerCase();
      if (!normalizedQuery) {
        setSearchResults([]);
        return;
      }

      try {
        if (!treeDataPromise.current) {
          treeDataPromise.current = getTreeList()
            .then((response) => (
              Array.isArray(response?.t1) ? response.t1 : []
            ))
            .catch((error) => {
              treeDataPromise.current = null;
              throw error;
            });
        }

        const treeList = await treeDataPromise.current;
        const groupedResults = treeList
          .map((sport) => ({
            etype: getNodeLabel(sport),
            matches: collectMatchingLeaves(sport, normalizedQuery),
          }))
          .filter((group) => group.matches.length > 0);

        setSearchResults(groupedResults);
      } catch (err) {
        console.error("Treedata search failed:", err);
        setSearchResults([]);
      }
    }, 500),
    []
  );

  useEffect(() => () => handleSearch.cancel(), [handleSearch]);

  const onInputChange = (e) => {
    const value = e.target.value;
    setSearchText(value);
    setSearchResults([]);
    if (!value.trim()) {
      handleSearch.cancel();
      return;
    }
    handleSearch(value);
  };

  return (
    <div className={`search-box-container ${className}`}>
      <div className="search-box">
        <input
          type="search"
          placeholder="Search here"
          className={`form-control ${
            showSearchInput ? "search-input-show" : ""
          }`}
          value={searchText}
          onChange={onInputChange}
        />
        <a onClick={onSearchClick}>
          {/* <i
            className={`fas fa-search-plus ${
              showSearchInput ? "ps-1" : "ps-0"
            }`}
          /> */}
          <img
            src="/v91/static/front/img/icons/search-plus-solid.svg"
            alt="home"
            className={`searchPluseIcon ${showSearchInput ? "ms-1" : "ms-0"}`}
          />
        </a>

        {showSearchInput && searchResults?.length > 0 && (
          <div className="search-list">
            {searchResults?.map((sport, index) => (
              <React.Fragment key={index}>
                <div className="search-game-name">
                  <b>{sport?.etype}</b>
                </div>

                {sport?.matches?.length > 0 &&
                  sport?.matches?.map((match, i) => (
                    <Link
                      to={getMatchPath(match)}
                      onClick={() => {
                        onSearchClick();
                        setSearchResults([]);
                        setSearchText("");
                      }}
                      key={i}
                    >
                      <div className="search-list-item">
                        <div className="search-tournament-name">
                          <b>{getMatchLabel(match)}</b>
                        </div>
                        <div className="search-game-date">
                          {formatEventTime(match?.stime)}
                        </div>
                      </div>
                    </Link>
                  ))}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
