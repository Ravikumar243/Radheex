"use client";
import React, { useRef, useEffect } from "react";
import "./Tabs.css";

const Tabs = ({ tabs = [], activeTab, onTabClick, className }) => {
  const tabsList = Array.isArray(tabs) ? tabs : [];
  const tabRefs = useRef([]);
  const listRef = useRef(null);

  const handleTabClick = (label, index, etid) => {
    if (onTabClick) {
      onTabClick(label, index, etid);
    }

    // Scroll the clicked tab into center
    const tabEl = tabRefs.current[index];
    const container = listRef.current;

    if (tabEl && container) {
      const tabRect = tabEl.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      const offset =
        tabEl.offsetLeft -
        container.offsetLeft -
        container.clientWidth / 2 +
        tabEl.clientWidth / 2;

      container.scrollTo({
        left: offset,
        behavior: "smooth",
      });
    }
  };

  // useEffect(() => {
  //   // Automatically scroll to the active tab on mount/update
  //   const index = tabs?.findIndex((tab) => tab.ename === activeTab);
  //   if (index !== -1) {
  //     handleTabClick(activeTab, index, tabs?.[index]?.etid);
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [activeTab]);

  return (
    <ul
      ref={listRef}
      className={`nav nav-pills com-tab overflow-auto flex-nowrap ${className}`}
      style={{ scrollBehavior: "smooth" }}
    >
      {tabsList
        .filter((item) => item?.tab !== false && !item?.isDisabled)
        .map((tab, index) => (
          <li
            className="nav-item"
            key={index}
            ref={(el) => (tabRefs.current[index] = el)}
          >
            <a
              className={`nav-link ${activeTab === tab?.ename ? "active" : ""}`}
              onClick={() => {
                if (tab?.isDisabled) return;
                handleTabClick(tab?.ename, index, tab?.eid);
              }}
              role="button"
            >
              <div className="d-xl-none">
                <i className={`icon icon-${tab?.eid}`}></i>
              </div>
              <span>{tab?.ename}</span>
            </a>
          </li>
        ))}
    </ul>
  );
};

export default Tabs;
