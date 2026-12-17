import type { Metadata } from 'next';
import { SiteShell } from '@/components/Site/SiteHeader';
import MintPage from '@/components/Mint/MintPage';

export const metadata: Metadata = {
  title: 'Minting',
  description:
    'Create your own token with your own wallet on EVM networks, TON, or Solana. Standard ERC-20, jetton and SPL templates; the full initial supply goes to your wallet.',
};

export default function MintingRoute() {
  return (
    <SiteShell active="minting">
      <MintPage />
    </SiteShell>
  );
}
