import React from "react";
import { Outlet } from "react-router-dom";

export const TPVLayout = ({ children }) => {
  return (
    <div className="min-h-screen w-full bg-[#121212] text-white flex flex-col font-sans">
      <main className="flex-1 w-full h-full">{children || <Outlet />}</main>
    </div>
  );
};
