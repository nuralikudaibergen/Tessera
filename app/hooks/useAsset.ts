"use client";
import { useCallback, useEffect, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { AssetState, fetchAsset, fetchUserTokenBalance, getProgram } from "../lib/rwa";

export function useAsset(mintAddress: string | null) {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [asset, setAsset] = useState<AssetState | null>(null);
  const [userBalance, setUserBalance] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!mintAddress) return;
    let mint: PublicKey;
    try { mint = new PublicKey(mintAddress); }
    catch { setError("Invalid mint address"); return; }
    setLoading(true);
    setError(null);
    try {
      const program = getProgram(wallet, connection);
      const data = await fetchAsset(program, mint);
      setAsset(data);
      if (wallet.publicKey) {
        setUserBalance(await fetchUserTokenBalance(connection, wallet.publicKey, mint));
      }
    } catch (e: any) {
      setError(e?.message ?? "Failed to fetch asset");
    } finally {
      setLoading(false);
    }
  }, [mintAddress, connection, wallet]);

  useEffect(() => { refetch(); }, [refetch]);
  useEffect(() => {
    if (!mintAddress) return;
    const id = setInterval(refetch, 10000);
    return () => clearInterval(id);
  }, [mintAddress, refetch]);

  return { asset, userBalance, loading, error, refetch };
}