// Solana SPL token creation — one transaction that:
//   1. creates the mint account (rent-exempt, owned by the SPL Token program)
//   2. initializes the mint (decimals, mint authority = creator, no freeze authority)
//   3. creates the creator's associated token account
//   4. mints the initial supply into it
//   5. writes Metaplex token metadata (name + symbol on-chain, mutable so
//      the creator can add an image/URI later with the update authority)
//
// The mint authority stays with the creator wallet: more tokens can be
// minted later, or the authority can be revoked by the creator. There is
// no freeze authority, so holders' accounts can never be frozen by this mint.
import {
  Keypair,
  PublicKey,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
  Transaction,
  TransactionInstruction,
  type Connection,
} from '@solana/web3.js';
import {
  createAssociatedTokenAccountInstruction,
  createInitializeMintInstruction,
  createMintToInstruction,
  getAssociatedTokenAddress,
  MINT_SIZE,
  TOKEN_PROGRAM_ID,
} from '@solana/spl-token';

export const METAPLEX_METADATA_PROGRAM_ID = new PublicKey(
  'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s',
);

export interface SolanaMintParams {
  name: string;
  symbol: string;
  decimals: number;
  /** Initial supply in base units. */
  initialSupply: bigint;
  /** Creator / payer / mint authority. */
  payer: PublicKey;
}

export interface SolanaMintBuild {
  transaction: Transaction;
  mintKeypair: Keypair;
  mintAddress: string;
  associatedTokenAddress: string;
  metadataAddress: string;
}

function borshString(s: string): Buffer {
  const bytes = Buffer.from(s, 'utf8');
  const len = Buffer.alloc(4);
  len.writeUInt32LE(bytes.length, 0);
  return Buffer.concat([len, bytes]);
}

/**
 * Metaplex CreateMetadataAccountV3 instruction (discriminator 33),
 * encoded manually: DataV2 { name, symbol, uri: "", sellerFeeBasisPoints: 0,
 * creators: None, collection: None, uses: None }, isMutable: true,
 * collectionDetails: None. The empty URI is intentional — name and symbol
 * live on-chain; an image/URI can be set later by the update authority.
 */
export function createMetadataV3Instruction(args: {
  metadata: PublicKey;
  mint: PublicKey;
  mintAuthority: PublicKey;
  payer: PublicKey;
  updateAuthority: PublicKey;
  name: string;
  symbol: string;
}): TransactionInstruction {
  const data = Buffer.concat([
    Buffer.from([33]),
    borshString(args.name),
    borshString(args.symbol),
    borshString(''),
    Buffer.from([0, 0]), // sellerFeeBasisPoints u16 = 0
    Buffer.from([0]), // creators: None
    Buffer.from([0]), // collection: None
    Buffer.from([0]), // uses: None
    Buffer.from([1]), // isMutable: true
    Buffer.from([0]), // collectionDetails: None
  ]);
  return new TransactionInstruction({
    programId: METAPLEX_METADATA_PROGRAM_ID,
    keys: [
      { pubkey: args.metadata, isSigner: false, isWritable: true },
      { pubkey: args.mint, isSigner: false, isWritable: false },
      { pubkey: args.mintAuthority, isSigner: true, isWritable: false },
      { pubkey: args.payer, isSigner: true, isWritable: true },
      { pubkey: args.updateAuthority, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
    ],
    data,
  });
}

export function metadataPda(mint: PublicKey): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [Buffer.from('metadata'), METAPLEX_METADATA_PROGRAM_ID.toBuffer(), mint.toBuffer()],
    METAPLEX_METADATA_PROGRAM_ID,
  );
  return pda;
}

export async function buildSolanaMint(
  connection: Connection,
  params: SolanaMintParams,
  mintKeypair: Keypair = Keypair.generate(),
): Promise<SolanaMintBuild> {
  const { payer, decimals, initialSupply, name, symbol } = params;
  const mint = mintKeypair.publicKey;
  const lamports = await connection.getMinimumBalanceForRentExemption(MINT_SIZE);
  const ata = await getAssociatedTokenAddress(mint, payer);
  const metadata = metadataPda(mint);

  const transaction = new Transaction().add(
    SystemProgram.createAccount({
      fromPubkey: payer,
      newAccountPubkey: mint,
      space: MINT_SIZE,
      lamports,
      programId: TOKEN_PROGRAM_ID,
    }),
    createInitializeMintInstruction(mint, decimals, payer, null),
    createAssociatedTokenAccountInstruction(payer, ata, payer, mint),
    createMintToInstruction(mint, ata, payer, initialSupply),
    createMetadataV3Instruction({
      metadata,
      mint,
      mintAuthority: payer,
      payer,
      updateAuthority: payer,
      name,
      symbol,
    }),
  );
  transaction.feePayer = payer;
  const { blockhash } = await connection.getLatestBlockhash('confirmed');
  transaction.recentBlockhash = blockhash;

  return {
    transaction,
    mintKeypair,
    mintAddress: mint.toBase58(),
    associatedTokenAddress: ata.toBase58(),
    metadataAddress: metadata.toBase58(),
  };
}
