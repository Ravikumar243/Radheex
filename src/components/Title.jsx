import React from "react";
import "./Title.css";

const Title = ({
  label = "Title",
  isSuspended = false,
  linkText = "",
  linkHref = "",
  className,
  cashout = false,
  cashoutDisabled = false,
  onClick = null,
  leftText = false,
  onCashOut,
}) => {
  return (
    <div className={`market-title  ${className}`} onClick={onClick}>
      <span>{label}</span>
      <span>
        {linkHref ? (
          <a href={linkHref}>{linkText}</a>
        ) : (
          linkText && <span>{linkText}</span>
        )}
        {cashout && (
          <div
            className={`btn btn-sm border-0 ${cashoutDisabled ? "bg-secondary text-light disabled" : "bg-success text-white"}`}
            style={cashoutDisabled ? { pointerEvents: "none", opacity: 0.5, cursor: "not-allowed" } : { cursor: "pointer" }}
            onClick={(e) => {
              e.stopPropagation();
              if (!cashoutDisabled && onCashOut) {
                onCashOut();
              }
            }}
          >
            Cashout
          </div>
        )}
        {leftText && <span>{leftText}</span>}
      </span>
    </div>
  );
};

export default Title;
