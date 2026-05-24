"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ── All 20 classic answers ── */
const ANSWERS = [
  "It is certain",
  "It is decidedly so",
  "Without a doubt",
  "Yes definitely",
  "You may rely on it",
  "As I see it yes",
  "Most likely",
  "Outlook good",
  "Yes",
  "Signs point to yes",
  "Don't count on it",
  "My reply is no",
  "My sources say no",
  "Outlook not so good",
  "Very doubtful",
  "Reply hazy try again",
  "Ask again later",
  "Better not tell you now",
  "Cannot predict now",
  "Concentrate and ask again",
];

const POSITIVE = new Set(ANSWERS.slice(0, 10));
const NEGATIVE = new Set(ANSWERS.slice(10, 15));

type AnswerType = "positive" | "negative" | "neutral";

/* ── Background orbs – hardcoded positions to avoid hydration mismatch ── */
const ORBS = [
  { w: 420, h: 420, top: "-8%",  left: "-12%", delay: "0s",    dur: "19s", color: "120,0,200" },
  { w: 300, h: 300, top: "58%",  left: "68%",  delay: "3.5s",  dur: "24s", color: "55,0,155"  },
  { w: 360, h: 260, top: "28%",  left: "-18%", delay: "7s",    dur: "21s", color: "90,0,175"  },
  { w: 210, h: 210, top: "8%",   left: "58%",  delay: "1.2s",  dur: "16s", color: "160,0,225" },
  { w: 290, h: 290, top: "72%",  left: "10%",  delay: "5s",    dur: "26s", color: "40,0,120"  },
  { w: 190, h: 190, top: "-5%",  left: "80%",  delay: "9s",    dur: "14s", color: "185,0,210" },
  { w: 340, h: 200, top: "88%",  left: "55%",  delay: "2.5s",  dur: "20s", color: "75,0,145"  },
  { w: 150, h: 150, top: "45%",  left: "85%",  delay: "11s",   dur: "17s", color: "100,0,180" },
];

/* ── Answer-type glow colours ── */
const GLOW: Record<AnswerType, string> = {
  positive: "rgba(56,189,248,0.9)",
  negative: "rgba(167,139,250,0.9)",
  neutral:  "rgba(99,179,237,0.9)",
};

const LABEL: Record<AnswerType, string> = {
  positive: "✦ FAVORABLE ✦",
  negative: "✦ UNFAVORABLE ✦",
  neutral:  "✦ UNCERTAIN ✦",
};

const LABEL_COLOR: Record<AnswerType, string> = {
  positive: "#7dd3fc",
  negative: "#c4b5fd",
  neutral:  "#fde68a",
};

export default function MagicBallPage() {
  const [answer, setAnswer]         = useState("");
  const [isShaking, setIsShaking]   = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [hasAsked, setHasAsked]     = useState(false);
  const [answerType, setAnswerType] = useState<AnswerType>("neutral");

  const isShakingRef     = useRef(false);
  const lastShakeTimeRef = useRef(0);
  const motionAddedRef   = useRef(false);

  /* ── Core "ask" logic ── */
  const askBall = useCallback(() => {
    if (isShakingRef.current) return;
    isShakingRef.current = true;

    const pick = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];
    const type: AnswerType = POSITIVE.has(pick)
      ? "positive"
      : NEGATIVE.has(pick)
      ? "negative"
      : "neutral";

    setIsShaking(true);
    setShowAnswer(false);
    setHasAsked(true);
    setAnswerType(type);

    /* Reveal answer near end of shake animation */
    setTimeout(() => {
      setAnswer(pick);
      setShowAnswer(true);
    }, 820);

    /* Clear shake state */
    setTimeout(() => {
      setIsShaking(false);
      isShakingRef.current = false;
    }, 920);
  }, []);

  /* ── DeviceMotion shake handler ── */
  const handleMotion = useCallback(
    (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.sqrt(
        (acc.x ?? 0) ** 2 + (acc.y ?? 0) ** 2 + (acc.z ?? 0) ** 2
      );
      const now = Date.now();
      if (mag > 20 && now - lastShakeTimeRef.current > 2000) {
        lastShakeTimeRef.current = now;
        askBall();
      }
    },
    [askBall]
  );

  /* ── Auto-attach on non-iOS (no permission needed) ── */
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const DME = DeviceMotionEvent as any;
    if (typeof DME.requestPermission !== "function") {
      window.addEventListener("devicemotion", handleMotion);
      motionAddedRef.current = true;
      return () => {
        window.removeEventListener("devicemotion", handleMotion);
        motionAddedRef.current = false;
      };
    }
  }, [handleMotion]);

  /* ── Button click (+ iOS permission on first tap) ── */
  const handleAskClick = useCallback(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const DME = DeviceMotionEvent as any;
    if (
      typeof DME.requestPermission === "function" &&
      !motionAddedRef.current
    ) {
      try {
        const perm = await DME.requestPermission();
        if (perm === "granted") {
          window.addEventListener("devicemotion", handleMotion);
          motionAddedRef.current = true;
        }
      } catch {
        /* permission denied – button still works */
      }
    }
    askBall();
  }, [askBall, handleMotion]);

  const glow = GLOW[answerType];

  return (
    <main className="no-select relative min-h-screen flex flex-col items-center justify-center overflow-hidden">

      {/* ── Deep-space background ── */}
      <div className="absolute inset-0 bg-[#050010]" />

      {/* Subtle star-field dot grid */}
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.85) 1px, transparent 1px)",
          backgroundSize: "70px 70px",
        }}
      />

      {/* Animated glowing orbs */}
      {ORBS.map((orb, i) => (
        <div
          key={i}
          className="absolute rounded-full blur-3xl animate-orb-float pointer-events-none"
          style={{
            width: orb.w,
            height: orb.h,
            top: orb.top,
            left: orb.left,
            background: `radial-gradient(circle, rgba(${orb.color},0.7) 0%, rgba(${orb.color},0.05) 70%)`,
            animationDelay: orb.delay,
            animationDuration: orb.dur,
          }}
        />
      ))}

      {/* Vignette overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 25%, rgba(0,0,10,0.68) 100%)",
        }}
      />

      {/* ══════════════ TITLE ══════════════ */}
      <div className="relative z-10 text-center mb-8 md:mb-10 px-4">
        <p
          className="text-xs md:text-sm tracking-[0.55em] mb-1 font-cinzel"
          style={{ color: "rgba(192,132,252,0.65)" }}
        >
          ✦&nbsp;&nbsp;THE MYSTICAL&nbsp;&nbsp;✦
        </p>
        <h1
          className="font-cinzel-dec font-bold tracking-[0.12em] leading-none"
          style={{
            fontSize: "clamp(2.2rem, 10vw, 4.5rem)",
            background:
              "linear-gradient(180deg, #f3e8ff 0%, #d946ef 45%, #9333ea 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: "drop-shadow(0 0 28px rgba(217,70,239,0.55))",
          }}
        >
          Magic 8 Ball
        </h1>
      </div>

      {/* ══════════════ THE BALL ══════════════ */}
      <div className="relative z-10">

        {/* Ambient purple glow behind ball */}
        <div
          className="absolute rounded-full pointer-events-none blur-3xl"
          style={{
            inset: "-32%",
            background:
              "radial-gradient(circle, rgba(105,0,215,0.42) 0%, transparent 62%)",
          }}
        />

        <div
          className={`relative cursor-pointer ${isShaking ? "animate-shake" : ""}`}
          style={{
            width: "clamp(255px, 74vw, 325px)",
            height: "clamp(255px, 74vw, 325px)",
          }}
          onClick={handleAskClick}
          role="button"
          aria-label="Ask the Magic 8 Ball"
        >
          {/* ── Ball surface ── */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 33% 27%, #606060 0%, #2b2b2b 28%, #111 58%, #000 100%)",
              boxShadow: [
                "inset 0 -28px 75px rgba(0,0,0,0.97)",
                "inset 0 8px 20px rgba(255,255,255,0.035)",
                "0 30px 100px rgba(0,0,0,0.92)",
                "0 0 90px rgba(85,0,190,0.28)",
                "0 0 160px rgba(85,0,190,0.12)",
              ].join(", "),
            }}
          >
            {/* Rim ring */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                border: "1px solid rgba(120,120,120,0.18)",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07)",
              }}
            />

            {/* Primary shine blob */}
            <div
              className="absolute pointer-events-none"
              style={{
                top: "7%",
                left: "13%",
                width: "40%",
                height: "27%",
                background:
                  "radial-gradient(ellipse, rgba(255,255,255,0.30) 0%, transparent 68%)",
                borderRadius: "50%",
                transform: "rotate(-35deg)",
              }}
            />

            {/* Small bright specular */}
            <div
              className="absolute pointer-events-none"
              style={{
                top: "13%",
                left: "18%",
                width: "17%",
                height: "10%",
                background:
                  "radial-gradient(ellipse, rgba(255,255,255,0.50) 0%, transparent 70%)",
                borderRadius: "50%",
                transform: "rotate(-25deg)",
              }}
            />

            {/* Bottom inner shadow */}
            <div
              className="absolute pointer-events-none"
              style={{
                bottom: "6%",
                left: "12%",
                right: "12%",
                height: "28%",
                background:
                  "radial-gradient(ellipse, rgba(0,0,0,0.55) 0%, transparent 70%)",
                filter: "blur(8px)",
              }}
            />

            {/* ── Centre window ── */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="relative overflow-hidden rounded-full"
                style={{
                  width: "52%",
                  height: "52%",
                  background:
                    "radial-gradient(circle at 42% 38%, #0e1d72 0%, #030c3e 50%, #010720 100%)",
                  boxShadow: [
                    "inset 0 6px 28px rgba(0,0,80,0.95)",
                    "inset 0 0 40px rgba(0,0,0,0.75)",
                    "0 0 18px rgba(20,50,220,0.18)",
                  ].join(", "),
                }}
              >
                {/* Blue equilateral triangle */}
                <div
                  className="absolute pointer-events-none transition-all duration-500"
                  style={{
                    top: "5%",
                    left: "5%",
                    right: "5%",
                    bottom: "5%",
                    clipPath: "polygon(50% 4%, 2% 97%, 98% 97%)",
                    background:
                      "linear-gradient(165deg, #4676f0 0%, #1e41d4 40%, #0d27a6 100%)",
                    filter: showAnswer
                      ? `drop-shadow(0 0 7px ${glow}) drop-shadow(0 0 18px ${glow})`
                      : "none",
                  }}
                />

                {/* Content overlaid on the triangle */}
                <div className="absolute inset-0 flex items-center justify-center">
                  {!hasAsked ? (
                    /* Show "8" before first question */
                    <span
                      className="font-cinzel font-black leading-none"
                      style={{
                        fontSize: "clamp(32px, 9.5vw, 52px)",
                        marginTop: "10%",
                        color: "rgba(130,160,255,0.88)",
                        textShadow:
                          "0 0 22px rgba(90,130,255,0.65), 0 0 50px rgba(90,130,255,0.3)",
                      }}
                    >
                      8
                    </span>
                  ) : showAnswer ? (
                    /* Reveal the answer */
                    <div
                      className="animate-answer-fade text-center"
                      style={{ marginTop: "12%", width: "82%", padding: "0 4%" }}
                    >
                      <p
                        className="font-cinzel font-bold uppercase"
                        style={{
                          fontSize: "clamp(7px, 2.3vw, 10.5px)",
                          lineHeight: 1.55,
                          letterSpacing: "0.04em",
                          color: "rgba(225,235,255,0.97)",
                          textShadow: `0 0 8px ${glow}, 0 0 18px ${glow}`,
                        }}
                      >
                        {answer}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Interaction hint ── */}
      <p
        className="relative z-10 mt-5 font-cinzel tracking-[0.4em] text-xs"
        style={{ color: "rgba(139,92,246,0.5)" }}
      >
        {hasAsked ? "CLICK OR SHAKE FOR ANOTHER" : "CLICK OR SHAKE TO REVEAL"}
      </p>

      {/* ── Answer type badge ── */}
      {showAnswer && (
        <div className="relative z-10 mt-2 animate-answer-fade">
          <span
            className="font-cinzel text-xs tracking-widest animate-glow-pulse"
            style={{ color: LABEL_COLOR[answerType] }}
          >
            {LABEL[answerType]}
          </span>
        </div>
      )}

      {/* ══════════════ ASK BUTTON ══════════════ */}
      <button
        onClick={handleAskClick}
        disabled={isShaking}
        className="relative z-10 mt-8 font-cinzel font-bold text-sm rounded-full transition-transform duration-200 disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:scale-105 enabled:active:scale-95 animate-button-glow"
        style={{
          padding: "14px 44px",
          letterSpacing: "0.35em",
          color: "#e9d5ff",
          background:
            "linear-gradient(135deg, rgba(88,28,135,0.92), rgba(55,7,100,0.92))",
          border: "1px solid rgba(168,85,247,0.55)",
        }}
      >
        Ask the Ball
      </button>

      {/* Footer */}
      <p
        className="absolute bottom-4 font-cinzel text-xs tracking-widest opacity-30"
        style={{ color: "#6b21a8" }}
      >
        ✦&nbsp;REVEAL YOUR DESTINY&nbsp;✦
      </p>
    </main>
  );
}
