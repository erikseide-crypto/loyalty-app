"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

// ── Types ────────────────────────────────────────────────────────────────────

type TierKey = "bronze" | "silver" | "gold";
type Tab = "home" | "rewards" | "history" | "qr";

interface Tier {
  name: string;
  emoji: string;
  color: string;
  glow: string;
  minLifetime: number;
  dollarsPerPoint: number; // dollars needed to earn 1 point
}

interface Reward {
  id: string;
  name: string;
  description: string;
  points: number;
  emoji: string;
  category: "drink" | "discount" | "merch";
}

interface Purchase {
  id: string;
  date: string;
  item: string;
  amount: number;
  pointsEarned: number;
}

// ── Data ─────────────────────────────────────────────────────────────────────

const tiers: Record<TierKey, Tier> = {
  bronze: {
    name: "Bronze",
    emoji: "🥉",
    color: "#cd7f32",
    glow: "rgba(205,127,50,0.35)",
    minLifetime: 0,
    dollarsPerPoint: 1.25,
  },
  silver: {
    name: "Silver",
    emoji: "🥈",
    color: "#a8a9ad",
    glow: "rgba(168,169,173,0.35)",
    minLifetime: 500,
    dollarsPerPoint: 1.0,
  },
  gold: {
    name: "Gold",
    emoji: "🥇",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.35)",
    minLifetime: 1000,
    dollarsPerPoint: 0.75,
  },
};

const rewards: Reward[] = [
  { id: "r1", name: "Free Drip Coffee", description: "Any size, any roast", points: 30, emoji: "☕", category: "drink" },
  { id: "r2", name: "Free Espresso Drink", description: "Latte, cappuccino, or macchiato", points: 50, emoji: "☕", category: "drink" },
  { id: "r3", name: "Free Pour-Over", description: "Single origin, perfectly brewed", points: 60, emoji: "🫖", category: "drink" },
  { id: "r4", name: "Free Pastry", description: "Any bakery item", points: 40, emoji: "🥐", category: "drink" },
  { id: "r5", name: "$2 Off Any Order", description: "Applied at checkout", points: 20, emoji: "💸", category: "discount" },
  { id: "r6", name: "$5 Off Any Order", description: "Applied at checkout", points: 45, emoji: "💸", category: "discount" },
  { id: "r7", name: "Free Bag of Beans", description: "12oz house blend or single origin", points: 150, emoji: "🫘", category: "merch" },
  { id: "r8", name: "Basecamp Tumbler", description: "16oz insulated stainless steel", points: 200, emoji: "🧋", category: "merch" },
  { id: "r9", name: "Basecamp Tote Bag", description: "Canvas tote with logo", points: 120, emoji: "👜", category: "merch" },
];

const purchaseHistory: Purchase[] = [
  { id: "p1", date: "Mar 11, 2026", item: "Double Espresso", amount: 4.5, pointsEarned: 4 },
  { id: "p2", date: "Mar 10, 2026", item: "Oat Milk Latte + Croissant", amount: 11.25, pointsEarned: 9 },
  { id: "p3", date: "Mar 8, 2026", item: "Pour-Over (Ethiopia)", amount: 6.0, pointsEarned: 5 },
  { id: "p4", date: "Mar 5, 2026", item: "Cappuccino", amount: 5.5, pointsEarned: 4 },
  { id: "p5", date: "Mar 3, 2026", item: "Mocha + Blueberry Muffin", amount: 12.0, pointsEarned: 10 },
  { id: "p6", date: "Feb 28, 2026", item: "Drip Coffee", amount: 3.75, pointsEarned: 3 },
  { id: "p7", date: "Feb 25, 2026", item: "Iced Latte", amount: 6.25, pointsEarned: 5 },
  { id: "p8", date: "Feb 22, 2026", item: "Americano + Scone", amount: 9.5, pointsEarned: 8 },
];

// Demo account
const ACCOUNT = {
  name: "Alex Johnson",
  memberId: "BCR-2847-XQ",
  currentPoints: 340,
  lifetimePoints: 640,
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function getTier(lifetimePoints: number): TierKey {
  if (lifetimePoints >= tiers.gold.minLifetime) return "gold";
  if (lifetimePoints >= tiers.silver.minLifetime) return "silver";
  return "bronze";
}

function getNextTier(tierKey: TierKey): { tier: Tier; pointsNeeded: number } | null {
  if (tierKey === "bronze") return { tier: tiers.silver, pointsNeeded: tiers.silver.minLifetime };
  if (tierKey === "silver") return { tier: tiers.gold, pointsNeeded: tiers.gold.minLifetime };
  return null;
}

// ── Styles ───────────────────────────────────────────────────────────────────

const s = {
  page: {
    minHeight: "100vh",
    background: "#0a0a0a",
    color: "#ededed",
    fontFamily: "var(--font-geist-sans), sans-serif",
    maxWidth: "480px",
    margin: "0 auto",
    paddingBottom: "80px",
  } as React.CSSProperties,
  section: {
    padding: "1.25rem",
  } as React.CSSProperties,
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function Home() {
  const [tab, setTab] = useState<Tab>("home");
  const [points, setPoints] = useState(ACCOUNT.currentPoints);
  const [lifetimePoints] = useState(ACCOUNT.lifetimePoints);
  const [redeemedId, setRedeemedId] = useState<string | null>(null);
  const [showQRFor, setShowQRFor] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<"all" | "drink" | "discount" | "merch">("all");

  const tierKey = getTier(lifetimePoints);
  const tier = tiers[tierKey];
  const nextTierInfo = getNextTier(tierKey);

  const progressToNext = nextTierInfo
    ? Math.min((lifetimePoints / nextTierInfo.pointsNeeded) * 100, 100)
    : 100;

  function handleRedeem(reward: Reward) {
    if (points < reward.points) return;
    setPoints((p) => p - reward.points);
    setRedeemedId(reward.id);
    setShowQRFor(reward.id);
    setTab("qr");
  }

  const filteredRewards =
    filterCategory === "all" ? rewards : rewards.filter((r) => r.category === filterCategory);

  // ── Home Tab ────────────────────────────────────────────────────────────────
  const HomeTab = (
    <div style={s.section}>
      {/* Header */}
      <div style={{ marginBottom: "1.5rem" }}>
        <p style={{ color: "#555", fontSize: "0.75rem", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "0.25rem" }}>
          ☕ Basecamp Coffee
        </p>
        <h1 style={{ color: "#fff", fontSize: "1.35rem", fontWeight: 700 }}>
          Hey, {ACCOUNT.name.split(" ")[0]}! 👋
        </h1>
      </div>

      {/* Points card */}
      <div style={{
        background: `linear-gradient(135deg, ${tier.color}22, ${tier.color}08)`,
        border: `1px solid ${tier.color}55`,
        borderRadius: "20px",
        padding: "1.5rem",
        marginBottom: "1rem",
        boxShadow: `0 0 40px ${tier.glow}`,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
          <div>
            <p style={{ color: "#777", fontSize: "0.75rem", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.25rem" }}>
              Available Points
            </p>
            <p style={{ color: "#fff", fontSize: "3rem", fontWeight: 800, lineHeight: 1 }}>
              {points.toLocaleString()}
            </p>
          </div>
          <div style={{
            background: `${tier.color}22`,
            border: `1px solid ${tier.color}`,
            borderRadius: "12px",
            padding: "0.5rem 0.75rem",
            textAlign: "center",
          }}>
            <p style={{ fontSize: "1.25rem" }}>{tier.emoji}</p>
            <p style={{ color: tier.color, fontSize: "0.7rem", fontWeight: 700 }}>{tier.name}</p>
          </div>
        </div>

        {/* Progress to next tier */}
        {nextTierInfo ? (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
              <span style={{ color: "#666", fontSize: "0.75rem" }}>
                {lifetimePoints.toLocaleString()} / {nextTierInfo.pointsNeeded.toLocaleString()} lifetime pts to {nextTierInfo.tier.name}
              </span>
              <span style={{ color: tier.color, fontSize: "0.75rem", fontWeight: 600 }}>
                {nextTierInfo.pointsNeeded - lifetimePoints} to go
              </span>
            </div>
            <div style={{ background: "#1a1a1a", borderRadius: "9999px", height: "6px", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${progressToNext}%`,
                background: `linear-gradient(90deg, ${tier.color}, ${nextTierInfo.tier.color})`,
                borderRadius: "9999px",
                transition: "width 0.5s ease",
              }} />
            </div>
          </div>
        ) : (
          <p style={{ color: tier.color, fontSize: "0.8rem", fontWeight: 600 }}>
            🎉 You&apos;re at the highest tier!
          </p>
        )}
      </div>

      {/* Earning rate */}
      <div style={{
        background: "#111",
        border: "1px solid #1e1e1e",
        borderRadius: "14px",
        padding: "1rem",
        marginBottom: "1rem",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
      }}>
        <span style={{ fontSize: "1.5rem" }}>{tier.emoji}</span>
        <div>
          <p style={{ color: "#fff", fontSize: "0.875rem", fontWeight: 600 }}>
            {tier.name} Rate: 1 point per ${tier.dollarsPerPoint.toFixed(2)} spent
          </p>
          <p style={{ color: "#555", fontSize: "0.75rem" }}>
            Lifetime points: {lifetimePoints.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
        <button
          onClick={() => setTab("rewards")}
          style={{
            background: "#111",
            border: "1px solid #1e1e1e",
            borderRadius: "14px",
            padding: "1rem",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <p style={{ fontSize: "1.5rem", marginBottom: "0.25rem" }}>🎁</p>
          <p style={{ color: "#fff", fontSize: "0.875rem", fontWeight: 600 }}>Redeem</p>
          <p style={{ color: "#555", fontSize: "0.75rem" }}>Browse rewards</p>
        </button>
        <button
          onClick={() => { setShowQRFor(null); setTab("qr"); }}
          style={{
            background: "#111",
            border: "1px solid #1e1e1e",
            borderRadius: "14px",
            padding: "1rem",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <p style={{ fontSize: "1.5rem", marginBottom: "0.25rem" }}>📱</p>
          <p style={{ color: "#fff", fontSize: "0.875rem", fontWeight: 600 }}>My QR Code</p>
          <p style={{ color: "#555", fontSize: "0.75rem" }}>Scan to earn</p>
        </button>
      </div>

      {/* Recent activity */}
      <div style={{ marginTop: "1.5rem" }}>
        <p style={{ color: "#555", fontSize: "0.75rem", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
          Recent Activity
        </p>
        {purchaseHistory.slice(0, 3).map((p) => (
          <div key={p.id} style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0.75rem 0",
            borderBottom: "1px solid #151515",
          }}>
            <div>
              <p style={{ color: "#ddd", fontSize: "0.875rem" }}>{p.item}</p>
              <p style={{ color: "#555", fontSize: "0.75rem" }}>{p.date} · ${p.amount.toFixed(2)}</p>
            </div>
            <span style={{ color: "#22c55e", fontSize: "0.875rem", fontWeight: 600 }}>
              +{p.pointsEarned} pts
            </span>
          </div>
        ))}
        <button
          onClick={() => setTab("history")}
          style={{ background: "none", border: "none", color: "#555", fontSize: "0.8rem", cursor: "pointer", marginTop: "0.5rem", padding: 0 }}
        >
          View all history →
        </button>
      </div>
    </div>
  );

  // ── Rewards Tab ─────────────────────────────────────────────────────────────
  const RewardsTab = (
    <div style={s.section}>
      <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.25rem" }}>Rewards</h2>
      <p style={{ color: "#555", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
        You have <span style={{ color: "#fff", fontWeight: 700 }}>{points} points</span> to spend
      </p>

      {/* Category filter */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem", overflowX: "auto", paddingBottom: "0.25rem" }}>
        {(["all", "drink", "discount", "merch"] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            style={{
              background: filterCategory === cat ? "#fff" : "#111",
              color: filterCategory === cat ? "#000" : "#666",
              border: `1px solid ${filterCategory === cat ? "#fff" : "#222"}`,
              borderRadius: "9999px",
              padding: "0.35rem 0.85rem",
              fontSize: "0.8rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
              flexShrink: 0,
              textTransform: "capitalize",
            }}
          >
            {cat === "all" ? "All" : cat === "drink" ? "Drinks" : cat === "discount" ? "Discounts" : "Merch"}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {filteredRewards.map((reward) => {
          const canAfford = points >= reward.points;
          return (
            <div
              key={reward.id}
              style={{
                background: "#111",
                border: `1px solid ${canAfford ? "#1e1e1e" : "#111"}`,
                borderRadius: "16px",
                padding: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.875rem",
                opacity: canAfford ? 1 : 0.5,
              }}
            >
              <span style={{ fontSize: "2rem", flexShrink: 0 }}>{reward.emoji}</span>
              <div style={{ flex: 1 }}>
                <p style={{ color: "#fff", fontSize: "0.9rem", fontWeight: 600 }}>{reward.name}</p>
                <p style={{ color: "#555", fontSize: "0.75rem" }}>{reward.description}</p>
                <p style={{ color: "#f59e0b", fontSize: "0.8rem", fontWeight: 700, marginTop: "0.2rem" }}>
                  {reward.points} points
                </p>
              </div>
              <button
                onClick={() => handleRedeem(reward)}
                disabled={!canAfford}
                style={{
                  background: canAfford ? "#f59e0b" : "#1a1a1a",
                  color: canAfford ? "#000" : "#444",
                  border: "none",
                  borderRadius: "10px",
                  padding: "0.5rem 0.875rem",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: canAfford ? "pointer" : "not-allowed",
                  flexShrink: 0,
                }}
              >
                Redeem
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  // ── History Tab ─────────────────────────────────────────────────────────────
  const HistoryTab = (
    <div style={s.section}>
      <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.25rem" }}>Purchase History</h2>
      <p style={{ color: "#555", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
        Lifetime points earned: <span style={{ color: "#22c55e", fontWeight: 700 }}>{lifetimePoints.toLocaleString()}</span>
      </p>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {purchaseHistory.map((p, i) => (
          <div key={p.id} style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "1rem 0",
            borderBottom: i < purchaseHistory.length - 1 ? "1px solid #151515" : "none",
          }}>
            <div>
              <p style={{ color: "#ddd", fontSize: "0.9rem", fontWeight: 500 }}>{p.item}</p>
              <p style={{ color: "#555", fontSize: "0.75rem" }}>{p.date}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ color: "#22c55e", fontSize: "0.875rem", fontWeight: 700 }}>+{p.pointsEarned} pts</p>
              <p style={{ color: "#555", fontSize: "0.75rem" }}>${p.amount.toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ── QR Tab ──────────────────────────────────────────────────────────────────
  const redeemedReward = rewards.find((r) => r.id === redeemedId);
  const qrValue = showQRFor && redeemedReward
    ? `BCREWARD:${ACCOUNT.memberId}:${redeemedReward.id}:${redeemedReward.points}pts`
    : `BCMEMBER:${ACCOUNT.memberId}:${points}pts:${tier.name}`;

  const QRTab = (
    <div style={{ ...s.section, textAlign: "center" }}>
      {showQRFor && redeemedReward ? (
        <>
          <p style={{ color: "#22c55e", fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
            ✓ Redemption Ready
          </p>
          <h2 style={{ color: "#fff", fontSize: "1.35rem", fontWeight: 700, marginBottom: "0.25rem" }}>
            {redeemedReward.emoji} {redeemedReward.name}
          </h2>
          <p style={{ color: "#555", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            Show this QR code to the barista
          </p>
        </>
      ) : (
        <>
          <p style={{ color: "#555", fontSize: "0.75rem", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
            ☕ Basecamp Coffee
          </p>
          <h2 style={{ color: "#fff", fontSize: "1.35rem", fontWeight: 700, marginBottom: "0.25rem" }}>
            My Loyalty Card
          </h2>
          <p style={{ color: "#555", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
            Scan to earn points on your purchase
          </p>
        </>
      )}

      {/* QR Code */}
      <div style={{
        background: "#fff",
        borderRadius: "20px",
        padding: "1.5rem",
        display: "inline-block",
        marginBottom: "1.5rem",
        boxShadow: showQRFor ? "0 0 40px rgba(34,197,94,0.3)" : `0 0 40px ${tier.glow}`,
      }}>
        <QRCodeSVG
          value={qrValue}
          size={200}
          bgColor="#ffffff"
          fgColor="#0a0a0a"
          level="M"
        />
      </div>

      {/* Member info */}
      <div style={{
        background: "#111",
        border: `1px solid ${tier.color}44`,
        borderRadius: "14px",
        padding: "1rem",
        marginBottom: "1rem",
      }}>
        <p style={{ color: "#555", fontSize: "0.75rem", marginBottom: "0.25rem" }}>Member ID</p>
        <p style={{ color: "#fff", fontSize: "1rem", fontWeight: 700, fontFamily: "monospace", letterSpacing: "0.1em" }}>
          {ACCOUNT.memberId}
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: "1.5rem", marginTop: "0.75rem" }}>
          <div>
            <p style={{ color: "#555", fontSize: "0.7rem" }}>Points</p>
            <p style={{ color: "#fff", fontWeight: 700 }}>{points}</p>
          </div>
          <div>
            <p style={{ color: "#555", fontSize: "0.7rem" }}>Tier</p>
            <p style={{ color: tier.color, fontWeight: 700 }}>{tier.emoji} {tier.name}</p>
          </div>
        </div>
      </div>

      {showQRFor && (
        <button
          onClick={() => { setShowQRFor(null); setRedeemedId(null); }}
          style={{
            background: "transparent",
            border: "1px solid #333",
            borderRadius: "9999px",
            padding: "0.65rem 1.5rem",
            color: "#888",
            fontSize: "0.875rem",
            cursor: "pointer",
          }}
        >
          Back to Earn QR Code
        </button>
      )}
    </div>
  );

  // ── Nav ──────────────────────────────────────────────────────────────────────
  const navItems: { id: Tab; label: string; emoji: string }[] = [
    { id: "home", label: "Home", emoji: "🏠" },
    { id: "rewards", label: "Rewards", emoji: "🎁" },
    { id: "history", label: "History", emoji: "📋" },
    { id: "qr", label: "QR Code", emoji: "📱" },
  ];

  return (
    <div style={s.page}>
      {tab === "home" && HomeTab}
      {tab === "rewards" && RewardsTab}
      {tab === "history" && HistoryTab}
      {tab === "qr" && QRTab}

      {/* Bottom nav */}
      <nav style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        maxWidth: "480px",
        background: "#0d0d0d",
        borderTop: "1px solid #1a1a1a",
        display: "flex",
        justifyContent: "space-around",
        padding: "0.5rem 0 calc(0.5rem + env(safe-area-inset-bottom))",
      }}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            style={{
              background: "none",
              border: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.2rem",
              cursor: "pointer",
              padding: "0.25rem 1rem",
            }}
          >
            <span style={{ fontSize: "1.25rem" }}>{item.emoji}</span>
            <span style={{
              fontSize: "0.65rem",
              fontWeight: 600,
              color: tab === item.id ? "#f59e0b" : "#444",
              letterSpacing: "0.05em",
            }}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}
