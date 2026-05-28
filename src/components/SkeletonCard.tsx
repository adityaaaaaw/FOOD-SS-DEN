import React from "react";

export default function SkeletonCard() {
  return (
    <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl overflow-hidden p-5 space-y-4 animate-pulse flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white/5" />
          <div className="space-y-2">
            <div className="h-4 w-20 bg-white/5 rounded" />
            <div className="h-3 w-32 bg-white/5 rounded" />
          </div>
        </div>
        <div className="text-right space-y-2">
          <div className="h-5 w-16 bg-white/5 rounded ml-auto" />
          <div className="h-3 w-12 bg-white/5 rounded ml-auto" />
        </div>
      </div>

      <hr className="border-white/5" />

      {/* Customer Info */}
      <div className="space-y-2">
        <div className="h-4 w-40 bg-white/5 rounded" />
        <div className="h-3.5 w-32 bg-white/5 rounded" />
      </div>

      <hr className="border-white/5" />

      {/* Items list */}
      <div className="space-y-3">
        <div className="h-3 w-16 bg-white/5 rounded uppercase" />
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/5" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/2 bg-white/5 rounded" />
            <div className="h-3 w-1/4 bg-white/5 rounded" />
          </div>
        </div>
      </div>

      <hr className="border-white/5" />

      {/* Summary */}
      <div className="flex items-center justify-between">
        <div className="h-3.5 w-24 bg-white/5 rounded" />
        <div className="h-4 w-20 bg-white/5 rounded" />
      </div>

      <hr className="border-white/5" />

      {/* Button */}
      <div className="h-12 w-full bg-white/5 rounded-xl mt-2" />
    </div>
  );
}
