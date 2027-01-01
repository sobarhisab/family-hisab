"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Metrics = {
  total_users: number;
  total_accounts: number;
  total_transactions: number;
  total_reminders: number;
};

export default function AdminPage() {
  const [status, setStatus] = useState<"loading" | "forbidden" | "ready" | "error">("loading");
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) {
        if (active) setStatus("forbidden");
        return;
      }

      const res = await fetch("/api/admin/overview", {
        headers: {
          "x-user-token": token,
        },
      });

      if (!active) return;
      if (res.status === 401 || res.status === 403) {
        setStatus("forbidden");
        return;
      }
      if (!res.ok) {
        setStatus("error");
        return;
      }

      const data = await res.json();
      setMetrics(data.metrics);
      setStatus("ready");
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return <div className="p-6 text-sm">Loading admin overview...</div>;
  }

  if (status === "forbidden") {
    return (
      <div className="p-6 max-w-md mx-auto text-center space-y-2">
        <h1 className="text-lg font-semibold">Access Denied</h1>
        <p className="text-sm opacity-75">এই পেজটি শুধু অ্যাডমিনের জন্য সংরক্ষিত।</p>
      </div>
    );
  }

  if (status === "error" || !metrics) {
    return <div className="p-6 text-sm text-red-500">Admin overview লোড করা যায়নি।</div>;
  }

  const cards = [
    { label: "Total Users", value: metrics.total_users },
    { label: "Total Accounts", value: metrics.total_accounts },
    { label: "Total Transactions", value: metrics.total_transactions },
    { label: "Total Reminders", value: metrics.total_reminders },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Admin Overview</h1>
          <p className="text-sm opacity-75">সিস্টেম-লেভেল মেট্রিক্স (ব্যক্তিগত ডেটা গোপন)</p>
        </div>
        <a href="/" className="text-sm underline">
          User App-এ ফিরুন
        </a>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border p-4">
            <div className="text-xs opacity-70">{c.label}</div>
            <div className="text-2xl font-bold mt-1">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
