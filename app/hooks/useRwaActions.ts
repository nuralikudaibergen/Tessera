"use client";
import { useCallback, useState } from "react";
import { PublicKey } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { buyTokens, getProgram, initializeAsset, InitializeAssetParams, transferTokens, updateValuation, parseAnchorError } from "../lib/rwa";

interface State { loading: boolean; error: string | null; txSig: string | null; }
const idle: State = { loading: false, error: null, txSig: null };

export function useRwaActions() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [buyState, setBuyState] = useState<State>(idle);
  const [transferState, setTransferState] = useState<State>(idle);
  const [createState, setCreateState] = useState<State>(idle);
  const [valuationState, setValuationState] = useState<State>(idle);

  const handleBuy = useCallback(async (mintAddress: string, amount: number, onSuccess?: () => void) => {
    if (!wallet.publicKey) { setBuyState({ ...idle, error: "Wallet not connected" }); return; }
    setBuyState({ loading: true, error: null, txSig: null });
    try {
      const sig = await buyTokens(getProgram(wallet, connection), wallet, connection, new PublicKey(mintAddress), amount);
      setBuyState({ loading: false, error: null, txSig: sig });
      onSuccess?.();
    } catch (e: any) { setBuyState({ loading: false, error: parseAnchorError(e), txSig: null }); }
  }, [wallet, connection]);

  const handleTransfer = useCallback(async (mintAddress: string, recipientAddress: string, amount: number, onSuccess?: () => void) => {
    if (!wallet.publicKey) { setTransferState({ ...idle, error: "Wallet not connected" }); return; }
    setTransferState({ loading: true, error: null, txSig: null });
    try {
      const sig = await transferTokens(getProgram(wallet, connection), wallet, connection, new PublicKey(mintAddress), new PublicKey(recipientAddress), amount);
      setTransferState({ loading: false, error: null, txSig: sig });
      onSuccess?.();
    } catch (e: any) { setTransferState({ loading: false, error: parseAnchorError(e), txSig: null }); }
  }, [wallet, connection]);

  const handleCreate = useCallback(async (params: InitializeAssetParams, onSuccess?: (mint: string) => void) => {
    if (!wallet.publicKey) { setCreateState({ ...idle, error: "Wallet not connected" }); return; }
    setCreateState({ loading: true, error: null, txSig: null });
    try {
      const { txSig, mintPubkey } = await initializeAsset(getProgram(wallet, connection), wallet, params);
      setCreateState({ loading: false, error: null, txSig });
      onSuccess?.(mintPubkey.toBase58());
    } catch (e: any) { setCreateState({ loading: false, error: parseAnchorError(e), txSig: null }); }
  }, [wallet, connection]);

  const handleUpdateValuation = useCallback(async (mintAddress: string, cents: number, onSuccess?: () => void) => {
    if (!wallet.publicKey) { setValuationState({ ...idle, error: "Wallet not connected" }); return; }
    setValuationState({ loading: true, error: null, txSig: null });
    try {
      const sig = await updateValuation(getProgram(wallet, connection), wallet, new PublicKey(mintAddress), cents);
      setValuationState({ loading: false, error: null, txSig: sig });
      onSuccess?.();
    } catch (e: any) { setValuationState({ loading: false, error: parseAnchorError(e), txSig: null }); }
  }, [wallet, connection]);

  return { buyState, handleBuy, transferState, handleTransfer, createState, handleCreate, valuationState, handleUpdateValuation };
}