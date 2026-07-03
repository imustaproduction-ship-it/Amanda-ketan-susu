import { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { motion } from "framer-motion";

interface LayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export function Layout({ children, showNav = true }: LayoutProps) {
  return (
    <div className="min-h-[100dvh] w-full bg-background relative flex flex-col mx-auto max-w-md shadow-2xl overflow-x-hidden">
      <motion.main 
        className={showNav ? "pb-16 flex-1 flex flex-col" : "flex-1 flex flex-col"}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.main>
      {showNav && <BottomNav />}
    </div>
  );
}
