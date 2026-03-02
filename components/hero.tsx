"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import Image from "next/image";

const ShaderBackground = dynamic(
  () =>
    import("@/components/shader-background").then(
      (mod) => mod.ShaderBackground
    ),
  { ssr: false }
);

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const NAV_ITEMS = ["HOME", "COMPANY", "TEAM", "SHADOW", "CONTACT"];

function GlobeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Shader background */}
      <ShaderBackground
        className="opacity-40 z-0"
        color="#f2f2f2"
        backgroundColor="#161616"
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 pointer-events-none z-[1] bg-gradient-to-tr from-[#161616] from-50% to-transparent" />

      {/* Navigation */}
      <nav className="relative z-20 flex items-center justify-between w-full px-8 lg:px-16 xl:px-24 py-6">
        <Image
          src="/logo_kage.svg"
          alt="KAGE"
          width={232}
          height={51}
          priority
          className="h-10 w-auto"
        />

        <div className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => (
            <a
              key={item}
              href="#"
              className="text-sm font-medium font-josefin tracking-widest text-[#f7f5f2] hover:text-[#bda668] transition-colors"
              style={{ fontSize: "16px", fontWeight: "600" }}
            >
              {item}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-6">
          <a
            href="#"
            className="text-sm font-medium tracking-widest bg-[#161616] text-[#bda668] border border-[#bda668] rounded-full px-6 py-2 hover:bg-[#bda668]/100 hover:text-[#161616] transition-colors"
          >
            TRY SHADOW
          </a>
          <div className="flex items-center gap-1.5 text-[#f7f5f2]/70 text-sm">
            <span>EN</span>
            <GlobeIcon />
          </div>
        </div>
      </nav>

      {/* Hero content */}
      <div className="relative z-10 flex-1 flex items-center w-full px-8 lg:px-16 xl:px-24 pb-24">
        <motion.div
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.12, delayChildren: 0.2 },
            },
          }}
          initial="hidden"
          animate="visible"
          style={{ maxWidth: "800px", marginTop: "150px" }}
          className="flex flex-col items-start text-left"
        >
          <motion.h1
            variants={fadeUp}
            style={{ fontFamily: "var(--font-josefin)", fontSize: "80px" }}
            className="font-bold tracking-tight mb-10 leading-[1.1] text-[#bda668]"
          >
            KAGE BUILDS THE INFRASTRUCTURE FOR HARDWARE SECURITY AT SCALE.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            style={{ fontFamily: "var(--font-lato)", fontSize: "24px", fontWeight: "400", color: "#F7F5F2", opacity: "0.85" }}
            className="text-[#f7f5f2]/60 mb-12 max-w-[620px] leading-relaxed"
          >
            KAGE is revolutionizing offensive security, bug bounty, and
            vulnerability discovery by democratizing access to cyber-physical
            systems and scaling the testing of OT assets.
          </motion.p>

          <motion.a
            variants={fadeUp}
            href="#"
            style={{ fontFamily: "var(--font-josefin)", fontSize: "24px" }}
            className="inline-block font-semibold tracking-[0.2em] uppercase text-[#bda668] border border-[#bda668] rounded-full px-8 py-4 hover:bg-[#bda668]/100 hover:text-[#161616] transition-colors"
          >
            EXPLORE SHADOW
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
