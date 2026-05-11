import React from "react";
import { Link } from "react-router-dom";
import { SessionManager } from "@/components/tpv/SessionManager";
import TPVSales from "@/components/tpv/sales/TPVSales";

const TPVMain = () => {
  return (
    <SessionManager>
      <TPVSales />
    </SessionManager>
  );
};

export default TPVMain;
