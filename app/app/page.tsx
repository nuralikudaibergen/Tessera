"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useAsset } from "../hooks/useAsset";
import { useRwaActions } from "../hooks/useRwaActions";
import { centsToUsd, lamportsToSol, ownershipPercent, shortenAddress, InitializeAssetParams } from "../lib/rwa";
import { getCurrentUser, logout } from "../lib/auth";

interface User {
  username: string;
  password: string;
  email: string;
  walletAddress?: string;
}

export default function App() {
  const router = useRouter();
  const { publicKey, signMessage, wallet } = useWallet();
  const [user, setUser] = useState<User | null>(null);
  const [linkingWallet, setLinkingWallet] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [linkSuccess, setLinkSuccess] = useState(false);

  const [mintAddress, setMintAddress] = useState("");
  const [inputMint, setInputMint] = useState("");
  const [buyAmount, setBuyAmount] = useState(1);
  const [recipient, setRecipient] = useState("");
  const [transferAmount, setTransferAmount] = useState(1);
  const [valuationCents, setValuationCents] = useState(100000);
  const [form, setForm] = useState<InitializeAssetParams>({
    assetName: "", assetUri: "", totalFractions: 1000, pricePerTokenSol: 0.01, valuationUsdCents: 100000,
  });

  const { asset, userBalance, loading, error, refetch } = useAsset(mintAddress);
  const { buyState, handleBuy, transferState, handleTransfer, createState, handleCreate, valuationState, handleUpdateValuation } = useRwaActions();

  // Check auth on mount
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push("/login");
    } else {
      setUser({
        username: currentUser.username,
        email: currentUser.email,
        walletAddress: currentUser.walletAddress,
        password: ""
      });
    }
  }, [router]);

  const setField = (k: keyof InitializeAssetParams, v: string) =>
    setForm(f => ({ ...f, [k]: typeof f[k] === "number" ? Number(v) : v }));

  // Link wallet to account
  const handleLinkWallet = async () => {
    // If wallet not connected, trigger connection
    if (!publicKey) {
      // WalletMultiButton handles connection automatically
      // User should click the button in header
      setLinkError("Please click 'Select Wallet' button above to connect");
      return;
    }

    setLinkingWallet(true);
    setLinkError("");
    setLinkSuccess(false);

    try {
      // Optional: Sign message to verify ownership
      if (signMessage) {
        const message = `Link wallet to Tessera account\nNonce: ${Date.now()}`;
        await signMessage(new TextEncoder().encode(message));
      }

      // Update user in localStorage
      const users: User[] = JSON.parse(localStorage.getItem("users") || "[]");
      const userIndex = users.findIndex(u => u.username === user?.username);

      if (userIndex >= 0) {
        users[userIndex].walletAddress = publicKey.toBase58();
        localStorage.setItem("users", JSON.stringify(users));
        setUser({ ...users[userIndex] });
        localStorage.setItem("currentUser", JSON.stringify(users[userIndex]));
        setLinkSuccess(true);
      }
    } catch (err) {
      setLinkError("Failed to link wallet");
    } finally {
      setLinkingWallet(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const card = { background: "rgba(255,255,255,0.04)", borderRadius: 20, padding: 28, border: "1px solid rgba(255,255,255,0.08)", marginBottom: 24 };
  const input = { width: "100%", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "12px 16px", color: "#fff", fontSize: 14, outline: "none", boxSizing: "border-box" as const, marginBottom: 14 };
  const label = { fontSize: 12, color: "#a78bfa", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase" as const, display: "block", marginBottom: 6 };
  const btn = (color: string) => ({ width: "100%", background: color, border: "none", borderRadius: 14, padding: 14, color: "#fff", fontWeight: 800, fontSize: 15, cursor: "pointer" });

  if (!user) {
    return (
      <main style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#a78bfa" }}>Loading...</p>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)", fontFamily: "'Segoe UI', sans-serif", color: "#fff" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 40px", borderBottom: "1px solid rgba(255,255,255,0.08)", background: "rgba(15,12,41,0.8)", backdropFilter: "blur(20px)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #667eea, #764ba2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>◈</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20 }}>Tessera</div>
            <div style={{ fontSize: 11, color: "#a78bfa", letterSpacing: 2 }}>SOLANA DEVNET</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>{user.username}</div>
            <div style={{ fontSize: 11, color: "#9ca3af" }}>{user.email}</div>
          </div>
          <button onClick={handleLogout} style={{ background: "rgba(248,113,113,0.2)", border: "1px solid rgba(248,113,113,0.4)", borderRadius: 8, padding: "8px 16px", color: "#f87171", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Logout</button>
          <WalletMultiButton />
        </div>
      </header>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 20px" }}>
        {/* Wallet Linking Card */}
        <div style={card}>
          <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 14 }}>🔗 Link Wallet</h3>
          <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 16 }}>
            {user.walletAddress
              ? `Connected: ${shortenAddress(user.walletAddress)}`
              : "Link your Phantom wallet to enable transactions"}
          </p>
          {!publicKey && (
            <p style={{ fontSize: 12, color: "#f59e0b", marginBottom: 12 }}>
              💡 Click "Select Wallet" in the top right to connect your Phantom wallet
            </p>
          )}

          {user.walletAddress ? (
            <div style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: 12, padding: "12px 16px", marginBottom: 14 }}>
              <p style={{ color: "#34d399", fontWeight: 700, margin: 0 }}>✓ Wallet linked</p>
            </div>
          ) : (
            <>
              {linkError && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>{linkError}</p>}
              {linkSuccess && <p style={{ color: "#34d399", fontSize: 13, marginBottom: 12 }}>✓ Wallet linked successfully!</p>}
              <button
                style={btn("linear-gradient(135deg, #667eea, #764ba2)")}
                onClick={handleLinkWallet}
                disabled={linkingWallet || !publicKey}
              >
                {linkingWallet ? "Linking..." : publicKey ? "Link This Wallet" : "Select Wallet"}
              </button>
            </>
          )}
        </div>

        {!publicKey ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔌</div>
            <p style={{ color: "#a78bfa", fontSize: 16, marginBottom: 24 }}>Connect your wallet to continue</p>
            <WalletMultiButton />
          </div>
        ) : (
          <>
            {/* Create Asset */}
            <div style={card}>
              <h2 style={{ fontWeight: 800, fontSize: 20, marginBottom: 20 }}>✦ Tokenize New Asset</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div>
                  <span style={label}>Asset Name</span>
                  <input style={input} placeholder="e.g. Downtown Apartment" value={form.assetName} onChange={e => setField("assetName", e.target.value)} />
                </div>
                <div>
                  <span style={label}>Total Tokens</span>
                  <input style={input} type="number" value={form.totalFractions} onChange={e => setField("totalFractions", e.target.value)} />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <span style={label}>Asset URI</span>
                  <input style={input} placeholder="https://..." value={form.assetUri} onChange={e => setField("assetUri", e.target.value)} />
                </div>
                <div>
                  <span style={label}>Price per Token (SOL)</span>
                  <input style={input} type="number" value={form.pricePerTokenSol} onChange={e => setField("pricePerTokenSol", e.target.value)} />
                </div>
                <div>
                  <span style={label}>Valuation (USD cents)</span>
                  <input style={input} type="number" value={form.valuationUsdCents} onChange={e => setField("valuationUsdCents", e.target.value)} />
                </div>
              </div>
              {createState.error && <p style={{ color: "#f87171", marginBottom: 12 }}>{createState.error}</p>}
              {createState.txSig && <div style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: 12, padding: "12px 16px", marginBottom: 14 }}><p style={{ color: "#34d399", fontWeight: 700, margin: 0 }}>✓ Asset created!</p></div>}
              <button style={btn("linear-gradient(135deg, #667eea, #764ba2)")} onClick={() => handleCreate(form, (mint) => setMintAddress(mint))} disabled={createState.loading || !form.assetName}>
                {createState.loading ? "Creating..." : "✦ Tokenize Asset"}
              </button>
            </div>

            {/* Load Asset */}
            <div style={card}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 14, color: "#c4b5fd" }}>↗ Load Existing Asset</h3>
              <div style={{ display: "flex", gap: 10 }}>
                <input style={{ ...input, marginBottom: 0, flex: 1 }} placeholder="Paste mint address..." value={inputMint} onChange={e => setInputMint(e.target.value)} />
                <button style={{ ...btn("rgba(102,126,234,0.3)"), width: "auto", padding: "12px 20px", border: "1px solid rgba(102,126,234,0.5)", color: "#a78bfa" }} onClick={() => setMintAddress(inputMint)}>Load</button>
              </div>
            </div>

            {loading && <p style={{ textAlign: "center", color: "#a78bfa", padding: 20 }}>Loading asset...</p>}
            {error && <div style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: 16, padding: 16, color: "#f87171", marginBottom: 24 }}>{error}</div>}

            {asset && mintAddress && (
              <>
                {/* Asset Card */}
                <div style={{ ...card, background: "linear-gradient(135deg, rgba(102,126,234,0.15), rgba(118,75,162,0.15))", border: "1px solid rgba(102,126,234,0.3)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
                    <div>
                      <h2 style={{ fontWeight: 900, fontSize: 28, margin: "0 0 4px" }}>{asset.assetName}</h2>
                      <p style={{ color: "#a78bfa", fontSize: 13, fontFamily: "monospace", margin: 0 }}>{shortenAddress(mintAddress)}</p>
                    </div>
                    <span style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", fontSize: 12, fontWeight: 700, padding: "6px 14px", borderRadius: 20, border: "1px solid rgba(52,211,153,0.3)" }}>● LIVE</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
                    {[
                      { label: "Valuation", value: centsToUsd(asset.valuation), color: "#667eea" },
                      { label: "Price / Token", value: lamportsToSol(asset.pricePerToken) + " SOL", color: "#a78bfa" },
                      { label: "Your Balance", value: userBalance + " tokens", sub: ownershipPercent(userBalance, asset.totalFractions) + "% ownership", color: "#34d399" },
                      { label: "Remaining", value: asset.remainingSupply.toNumber() + " tokens", sub: "of " + asset.totalFractions.toNumber() + " total", color: "#f59e0b" },
                    ].map(item => (
                      <div key={item.label} style={{ background: "rgba(255,255,255,0.05)", borderRadius: 14, padding: "16px 20px" }}>
                        <p style={{ fontSize: 11, color: "#9ca3af", textTransform: "uppercase", letterSpacing: 1, margin: "0 0 6px" }}>{item.label}</p>
                        <p style={{ fontSize: 22, fontWeight: 800, margin: "0 0 2px", color: item.color }}>{item.value}</p>
                        {item.sub && <p style={{ fontSize: 12, color: "#6b7280", margin: 0 }}>{item.sub}</p>}
                      </div>
                    ))}
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9ca3af", marginBottom: 8 }}>
                      <span>Sold {(((asset.totalFractions.toNumber() - asset.remainingSupply.toNumber()) / asset.totalFractions.toNumber()) * 100).toFixed(1)}%</span>
                      <span>{asset.totalFractions.toNumber() - asset.remainingSupply.toNumber()} / {asset.totalFractions.toNumber()}</span>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 99, height: 6 }}>
                      <div style={{ background: "linear-gradient(90deg, #667eea, #a78bfa)", borderRadius: 99, height: 6, width: (((asset.totalFractions.toNumber() - asset.remainingSupply.toNumber()) / asset.totalFractions.toNumber()) * 100) + "%" }} />
                    </div>
                  </div>
                </div>

                {/* Buy */}
                <div style={card}>
                  <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 18 }}>↓ Buy Tokens</h3>
                  <span style={label}>Amount</span>
                  <input style={input} type="number" min={1} value={buyAmount} onChange={e => setBuyAmount(Number(e.target.value))} />
                  <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 14, marginTop: -8 }}>Total: {(buyAmount * lamportsToSol(asset.pricePerToken)).toFixed(4)} SOL</p>
                  {buyState.error && <p style={{ color: "#f87171", marginBottom: 12 }}>{buyState.error}</p>}
                  {buyState.txSig && <div style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: 12, padding: "12px 16px", marginBottom: 14 }}><p style={{ color: "#34d399", fontWeight: 700, margin: 0 }}>✓ Purchase confirmed!</p></div>}
                  <button style={btn("linear-gradient(135deg, #059669, #34d399)")} onClick={() => handleBuy(mintAddress, buyAmount, refetch)} disabled={buyState.loading}>
                    {buyState.loading ? "Processing..." : "Buy Tokens"}
                  </button>
                </div>

                {/* Transfer */}
                <div style={card}>
                  <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 18 }}>→ Transfer Tokens</h3>
                  <span style={label}>Recipient Address</span>
                  <input style={input} placeholder="Solana wallet address" value={recipient} onChange={e => setRecipient(e.target.value)} />
                  <span style={label}>Amount</span>
                  <input style={input} type="number" min={1} value={transferAmount} onChange={e => setTransferAmount(Number(e.target.value))} />
                  {transferState.txSig && <div style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: 12, padding: "12px 16px", marginBottom: 14 }}><p style={{ color: "#34d399", fontWeight: 700, margin: 0 }}>✓ Transfer confirmed!</p></div>}
                  <button style={{ ...btn("linear-gradient(135deg, #7c3aed, #a78bfa)"), opacity: !recipient ? 0.6 : 1 }} onClick={() => handleTransfer(mintAddress, recipient, transferAmount, refetch)} disabled={transferState.loading || !recipient}>
                    {transferState.loading ? "Processing..." : "Transfer Tokens"}
                  </button>
                </div>

                {/* Update Valuation */}
                <div style={card}>
                  <h3 style={{ fontWeight: 800, fontSize: 18, marginBottom: 18 }}>◎ Update Valuation <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 400 }}>(Oracle)</span></h3>
                  <span style={label}>New Valuation (USD cents)</span>
                  <input style={input} type="number" min={1} value={valuationCents} onChange={e => setValuationCents(Number(e.target.value))} />
                  <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 14, marginTop: -8 }}>= {(valuationCents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" })}</p>
                  {valuationState.txSig && <div style={{ background: "rgba(52,211,153,0.1)", border: "1px solid rgba(52,211,153,0.3)", borderRadius: 12, padding: "12px 16px", marginBottom: 14 }}><p style={{ color: "#34d399", fontWeight: 700, margin: 0 }}>✓ Valuation updated!</p></div>}
                  <button style={btn("linear-gradient(135deg, #d97706, #f59e0b)")} onClick={() => handleUpdateValuation(mintAddress, valuationCents, refetch)} disabled={valuationState.loading}>
                    {valuationState.loading ? "Updating..." : "Update Valuation"}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}