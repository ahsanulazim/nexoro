"use client";

import { useRef } from "react";
import { LuX } from "react-icons/lu";
import PortfolioCategory from "./PortfolioCategory";

const PortFilter = ({ children, initialCategories }) => {
  const toggleRef = useRef(null);

  const closeDrawer = () => {
    if (toggleRef.current) {
      toggleRef.current.checked = false;
    }
  };

  return (
    <div className="drawer lg:hidden">
      <input
        ref={toggleRef}
        id="filter"
        type="checkbox"
        className="drawer-toggle"
      />
      <div className="drawer-content flex justify-center">{children}</div>
      <div className="drawer-side z-60">
        <label
          htmlFor="filter"
          aria-label="Close category filter"
          className="drawer-overlay"
        ></label>
        <div className="bg-base-200 min-h-full w-80 max-w-[85vw] p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-base-content/10 pb-3">
            <span className="font-semibold text-base">Filter Portfolio</span>
            <button
              type="button"
              onClick={closeDrawer}
              aria-label="Close filter drawer"
              className="btn btn-ghost btn-sm btn-circle"
            >
              <LuX className="size-5" aria-hidden="true" />
            </button>
          </div>
          <PortfolioCategory
            initialCategories={initialCategories}
            onSelect={closeDrawer}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
};

export default PortFilter;
