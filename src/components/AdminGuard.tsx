"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ChefHat } from "lucide-react";

export default function AdminGuard({ children }: { children: ReactNode }) {
  const { isAuthenticated, isVerifying } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isVerifying && !isAuthenticated) {
      router.replace("/admin/login");
    }
  }, [isAuthenticated, isVerifying, router]);

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Background glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-yellow-600/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-amber-700/10 rounded-full blur-[140px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center mb-2 shadow-[0_0_30px_rgba(234,179,8,0.25)] animate-pulse">
            <ChefHat className="w-8 h-8 text-yellow-400" />
          </div>
          <h2 className="text-lg font-black text-white tracking-wide animate-pulse">Verifying Admin Session</h2>
          <p className="text-gray-500 text-xs">Connecting securely to portal...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return <>{children}</>;
}
