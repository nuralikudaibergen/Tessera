import { Connection, PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY, Keypair, Transaction } from "@solana/web3.js";
import { getAssociatedTokenAddress, createAssociatedTokenAccountInstruction, TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { AnchorProvider, BN, Program, web3 } from "@coral-xyz/anchor";
import { WalletContextState } from "@solana/wallet-adapter-react";
import { IDL } from "./idl";

export const PROGRAM_ID = new PublicKey("A3aqfhoaobGVDf8Cg5t4NsVxRb4Bj4kT1psQJ7SXxBZy");

export interface AssetState {
  authority: PublicKey;
  mint: PublicKey;
  totalFractions: BN;
  remainingSupply: BN;
  pricePerToken: BN;
  valuation: BN;
  bump: number;
  vaultBump: number;
  assetName: string;
  assetUri: string;
}

export function getProgram(wallet: WalletContextState, connection: Connection) {
  const provider = new AnchorProvider(connection, wallet as any, { commitment: "confirmed" });
  return new Program(IDL as any, provider);
}

export function getAssetPDA(mint: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync([Buffer.from("asset"), mint.toBuffer()], PROGRAM_ID);
}

export function getVaultPDA(mint: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync([Buffer.from("vault"), mint.toBuffer()], PROGRAM_ID);
}

export async function fetchAsset(program: any, mint: PublicKey): Promise<AssetState> {
  const [assetPDA] = getAssetPDA(mint);
  return (await program.account.assetState.fetch(assetPDA)) as AssetState;
}

export async function fetchUserTokenBalance(connection: Connection, wallet: PublicKey, mint: PublicKey): Promise<number> {
  try {
    const ata = await getAssociatedTokenAddress(mint, wallet);
    const info = await connection.getTokenAccountBalance(ata);
    return Number(info.value.amount);
  } catch { return 0; }
}

export interface InitializeAssetParams {
  assetName: string;
  assetUri: string;
  totalFractions: number;
  pricePerTokenSol: number;
  valuationUsdCents: number;
}

export async function initializeAsset(program: any, wallet: WalletContextState, params: InitializeAssetParams): Promise<{ txSig: string; mintPubkey: PublicKey }> {
  if (!wallet.publicKey) throw new Error("Wallet not connected");
  const mintKeypair = Keypair.generate();
  const mint = mintKeypair.publicKey;
  const [assetPDA] = getAssetPDA(mint);
  const [vaultPDA] = getVaultPDA(mint);
  const price = Math.floor(params.pricePerTokenSol * web3.LAMPORTS_PER_SOL);
  const txSig = await program.methods
    .initializeAsset(params.assetName, params.assetUri, new BN(params.totalFractions), new BN(price), new BN(params.valuationUsdCents))
    .accounts({ authority: wallet.publicKey, mint, asset: assetPDA, vault: vaultPDA, tokenProgram: TOKEN_PROGRAM_ID, associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID, systemProgram: SystemProgram.programId, rent: SYSVAR_RENT_PUBKEY })
    .signers([mintKeypair]).rpc();
  return { txSig, mintPubkey: mint };
}

export async function buyTokens(program: any, wallet: WalletContextState, connection: Connection, mint: PublicKey, amount: number): Promise<string> {
  if (!wallet.publicKey) throw new Error("Wallet not connected");
  const [assetPDA] = getAssetPDA(mint);
  const [vaultPDA] = getVaultPDA(mint);
  const ata = await getAssociatedTokenAddress(mint, wallet.publicKey);
  const ataInfo = await connection.getAccountInfo(ata);
  const assetData = await program.account.assetState.fetch(assetPDA);
  const tx = new Transaction();
  if (!ataInfo) {
    tx.add(createAssociatedTokenAccountInstruction(wallet.publicKey, ata, wallet.publicKey, mint));
  }
  const buyIx = await program.methods.buyTokens(new BN(amount))
    .accounts({ buyer: wallet.publicKey, authority: assetData.authority, asset: assetPDA, vault: vaultPDA, buyerTokenAccount: ata, tokenProgram: TOKEN_PROGRAM_ID, systemProgram: SystemProgram.programId })
    .instruction();
  tx.add(buyIx);
  const provider = program.provider as AnchorProvider;
  return provider.sendAndConfirm(tx);
}

export async function transferTokens(program: any, wallet: WalletContextState, connection: Connection, mint: PublicKey, recipient: PublicKey, amount: number): Promise<string> {
  if (!wallet.publicKey) throw new Error("Wallet not connected");
  const fromAta = await getAssociatedTokenAddress(mint, wallet.publicKey);
  const toAta = await getAssociatedTokenAddress(mint, recipient);
  return program.methods.transferTokens(new BN(amount))
    .accounts({ owner: wallet.publicKey, fromTokenAccount: fromAta, toTokenAccount: toAta, tokenProgram: TOKEN_PROGRAM_ID })
    .rpc();
}

export async function updateValuation(program: any, wallet: WalletContextState, mint: PublicKey, newValuationUsdCents: number): Promise<string> {
  if (!wallet.publicKey) throw new Error("Wallet not connected");
  const [assetPDA] = getAssetPDA(mint);
  return program.methods.updateValuation(new BN(newValuationUsdCents))
    .accounts({ authority: wallet.publicKey, asset: assetPDA })
    .rpc();
}

export const lamportsToSol = (n: BN | number): number => (typeof n === "number" ? n : n.toNumber()) / web3.LAMPORTS_PER_SOL;
export const centsToUsd = (n: BN | number): string => ((typeof n === "number" ? n : n.toNumber()) / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
export const ownershipPercent = (balance: number, total: BN): string => total.isZero() ? "0.00" : ((balance / total.toNumber()) * 100).toFixed(2);
export const shortenAddress = (addr: string, chars = 4): string => addr.slice(0, chars) + "..." + addr.slice(-chars);
export function parseAnchorError(err: any): string {
  if (err?.error?.errorMessage) return err.error.errorMessage;
  if (err?.message) { const m = err.message.match(/Error Message: (.+?)(?:\.|$)/); if (m) return m[1]; return err.message; }
  return "Transaction failed";
}