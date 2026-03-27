import { useState, useEffect, useCallback } from 'react';
import { playSuccessNotification } from '@/lib/sounds';
import { Routes, Route } from 'react-router-dom';
import { usePriceGenerator } from '@/hooks/usePriceGenerator';
import { useTradingState } from '@/hooks/useTradingState';
import { useAssetManager } from '@/hooks/useAssetManager';
import { useAuth } from '@/hooks/useAuth';
import { useFinancialState } from '@/hooks/useFinancialState';
import { useLiveActivity } from '@/hooks/useLiveActivity';
import { useAdminSettings } from '@/hooks/useAdminSettings';
import { supabase } from '@/integrations/supabase/client';
import { TradingSidebar } from '@/components/trading/TradingSidebar';
import { TopBar } from '@/components/trading/TopBar';
import { TradingChart } from '@/components/trading/TradingChart';
import { ExecutionPanel } from '@/components/trading/ExecutionPanel';
import { ActiveTrades } from '@/components/trading/ActiveTrades';
import { ResultModal } from '@/components/trading/ResultModal';
import { AdminPanel } from '@/components/trading/AdminPanel';
import { MobileNav } from '@/components/trading/MobileNav';
import { AuthModal } from '@/components/trading/AuthModal';
import { GuestBanner } from '@/components/trading/GuestBanner';
import AdminLayout from '@/components/trading/AdminLayout';
import LeaderboardPage from '@/pages/LeaderboardPage';
import HistoryPage from '@/pages/HistoryPage';
import DepositPage from '@/pages/DepositPage';
import ReferralPage from '@/pages/ReferralPage';
import TransactionHistory from '@/pages/TransactionHistory';
import WithdrawalPage from '@/pages/WithdrawalPage';
import ProfilePage from '@/pages/ProfilePage';
import SupportPage from '@/pages/SupportPage';
import JoinUsPage from '@/pages/JoinUsPage';
import AdminOverviewPage from '@/pages/admin/AdminOverviewPage';
import AdminDepositsPage from '@/pages/admin/AdminDepositsPage';
import AdminWithdrawalsPage from '@/pages/admin/AdminWithdrawalsPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AdminAssetsPage from '@/pages/admin/AdminAssetsPage';
import AdminMarketPage from '@/pages/admin/AdminMarketPage';
import AdminRiskPage from '@/pages/admin/AdminRiskPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';
import TermsPage from '@/pages/TermsPage';
import PrivacyPage from '@/pages/PrivacyPage';
import UserGuidePage from '@/pages/UserGuidePage';
import RefundPage from '@/pages/RefundPage';
import AboutPage from '@/pages/AboutPage';
import { Footer } from '@/components/Footer';

function PageWithFooter({ children, siteName }: { children: React.ReactNode; siteName?: string }) {
  return <div className="flex-1 flex flex-col overflow-y-auto">{children}<Footer siteName={siteName} /></div>;
}

const Index = () => {
  const [adminOpen, setAdminOpen] = useState(false);
  const [realBalance, setRealBalance] = useState(0);
  const auth = useAuth();
  const financial = useFinancialState(auth.user?.id, auth.isAdmin);
  const adminSettings = useAdminSettings();

  // Dynamic branding: update document title and favicon
  useEffect(() => {
    const s = adminSettings.settings;
    if (s.site_name) {
      document.title = `${s.site_name} - Trading Platform`;
    }
    if (s.favicon_url) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
      if (link) {
        link.href = s.favicon_url;
      } else {
        link = document.createElement('link');
        link.rel = 'icon';
        link.href = s.favicon_url;
        document.head.appendChild(link);
      }
    }
  }, [adminSettings.settings.site_name, adminSettings.settings.favicon_url]);

    const fetchBalance = useCallback(async () => {
    const { data } = await supabase
      .from('profiles')
      .select('balance, demo_balance')
      .eq('id', auth.user.id)
      .single();
    if (data) setRealBalance(Number(data.balance) || 0);
  }, [auth.user?.id]);

  useEffect(() => { fetchBalance(); }, [fetchBalance]);
  useEffect(() => { if (auth.user?.id) fetchBalance(); }, [financial.transactions, auth.user?.id, fetchBalance]);

  const { assets: managedAssets, activeAssets, tradingAssets, addAsset, updateAsset, removeAsset, toggleActive } = useAssetManager();
  const { balance, isDemo, setIsDemo, activeTrades, tradeHistory, investmentAmount, setInvestmentAmount, expiryTime, setExpiryTime, selectedAsset, setSelectedAsset, placeTrade, updateCurrentPrice, resultTrade, dismissResult, forceUserResult } = useTradingState(tradingAssets);
  const { currentPrice, priceHistory, direction, forceDirection, forcedDirection, marketMode, setMarketMode, isLive } = usePriceGenerator(selectedAsset.symbol);

  useEffect(() => { updateCurrentPrice(currentPrice); }, [currentPrice, updateCurrentPrice]);

  const { onlineUsers } = useLiveActivity(true);
  const displayBalance = isDemo ? balance : realBalance;

  const handleTrade = (direction: 'higher' | 'lower') => {
    if (!isDemo && !auth.requireAuth()) return;
    placeTrade(direction);
  };

  const handleToggleDemo = () => {
    if (isDemo) {
      if (!auth.requireAuth()) return;
      setIsDemo(false);
    } else {
      setIsDemo(true);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-background overflow-hidden">
      {auth.isGuest && <GuestBanner onLoginClick={() => auth.setShowAuthModal(true)} />}

      <TopBar
        selectedAsset={selectedAsset} assets={tradingAssets} onAssetChange={setSelectedAsset}
        balance={displayBalance} isDemo={isDemo} onToggleDemo={handleToggleDemo}
        isLoggedIn={auth.isLoggedIn} userName={auth.user?.name}
        onLoginClick={() => auth.setShowAuthModal(true)} onLogout={auth.logout}
        liveAssets={activeAssets} onlineUsers={onlineUsers}
      />

      <div className="flex-1 flex overflow-hidden">
        <TradingSidebar onAdminOpen={() => setAdminOpen(true)} isAdmin={auth.isAdmin} logoUrl={adminSettings.settings.logo_url} siteName={adminSettings.settings.site_name} />

        <Routes>
          <Route path="/" element={
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
              <div className="flex-1 flex flex-col overflow-hidden pb-[180px] md:pb-0">
                <TradingChart priceHistory={priceHistory} currentPrice={currentPrice} direction={direction} activeTrades={activeTrades} symbol={selectedAsset.symbol} expiryTime={expiryTime} />
              </div>
              <ActiveTrades trades={activeTrades} currentPrice={currentPrice} />
              <ExecutionPanel investmentAmount={investmentAmount} onAmountChange={setInvestmentAmount} expiryTime={expiryTime} onExpiryChange={setExpiryTime} onTrade={handleTrade} balance={displayBalance} payout={selectedAsset.payout} />
            </div>
          } />
          <Route path="/history" element={<PageWithFooter siteName={adminSettings.settings.site_name}><HistoryPage tradeHistory={tradeHistory} /></PageWithFooter>} />
          <Route path="/transactions" element={<PageWithFooter siteName={adminSettings.settings.site_name}><TransactionHistory transactions={financial.transactions} /></PageWithFooter>} />
          <Route path="/leaderboard" element={<PageWithFooter siteName={adminSettings.settings.site_name}><LeaderboardPage /></PageWithFooter>} />
          <Route path="/deposit" element={
            <PageWithFooter siteName={adminSettings.settings.site_name}><DepositPage requireAuth={auth.requireAuth} onDeposit={financial.addTransaction} userId={auth.user?.id} userName={auth.user?.name} userEmail={auth.user?.email} /></PageWithFooter>
          } />
          <Route path="/withdrawal" element={<PageWithFooter siteName={adminSettings.settings.site_name}><WithdrawalPage balance={displayBalance} isDemo={isDemo} requireAuth={auth.requireAuth} userId={auth.user?.id} userName={auth.user?.name} userEmail={auth.user?.email} /></PageWithFooter>} />
          <Route path="/referral" element={<PageWithFooter siteName={adminSettings.settings.site_name}><ReferralPage /></PageWithFooter>} />
          <Route path="/profile" element={
            <PageWithFooter siteName={adminSettings.settings.site_name}><ProfilePage user={auth.user} isLoggedIn={auth.isLoggedIn} isDemo={isDemo} balance={displayBalance} realBalance={realBalance} demoBalance={balance} tradeHistory={tradeHistory} onLogout={auth.logout} onLoginClick={() => auth.setShowAuthModal(true)} isAdmin={auth.isAdmin} apkUrl={adminSettings.settings.apk_url} onAvatarUpdate={(url) => { if (auth.user) { auth.user.avatar_url = url; } }} /></PageWithFooter>
          } />
          <Route path="/support" element={<PageWithFooter siteName={adminSettings.settings.site_name}><SupportPage telegramSupport={adminSettings.settings.telegram_support} emailSupport={adminSettings.settings.email_support} /></PageWithFooter>} />
          <Route path="/join" element={<PageWithFooter siteName={adminSettings.settings.site_name}><JoinUsPage telegramChannel={adminSettings.settings.telegram_channel} telegramGroup={adminSettings.settings.telegram_group} /></PageWithFooter>} />
          <Route path="/terms" element={<PageWithFooter siteName={adminSettings.settings.site_name}><TermsPage /></PageWithFooter>} />
          <Route path="/privacy" element={<PageWithFooter siteName={adminSettings.settings.site_name}><PrivacyPage /></PageWithFooter>} />
          <Route path="/guide" element={<PageWithFooter siteName={adminSettings.settings.site_name}><UserGuidePage /></PageWithFooter>} />
          <Route path="/refund" element={<PageWithFooter siteName={adminSettings.settings.site_name}><RefundPage /></PageWithFooter>} />
          <Route path="/about" element={<PageWithFooter siteName={adminSettings.settings.site_name}><AboutPage telegramSupport={adminSettings.settings.telegram_support} emailSupport={adminSettings.settings.email_support} /></PageWithFooter>} />
          
          {/* Admin routes */}
          <Route path="/admin" element={<AdminLayout><AdminOverviewPage /></AdminLayout>} />
          <Route path="/admin/deposits" element={
            <AdminLayout>
              <AdminDepositsPage depositRequests={financial.depositRequests} onApprove={(id) => financial.approveDeposit(id, () => playSuccessNotification())} onReject={financial.rejectDeposit} />
            </AdminLayout>
          } />
          <Route path="/admin/withdrawals" element={
            <AdminLayout>
              <AdminWithdrawalsPage withdrawalRequests={financial.withdrawalRequests} onApprove={(id) => financial.approveDeposit(id, () => playSuccessNotification())} onReject={financial.rejectDeposit} />
            </AdminLayout>
          } />
          <Route path="/admin/users" element={<AdminLayout><AdminUsersPage /></AdminLayout>} />
          <Route path="/admin/assets" element={
            <AdminLayout>
              <AdminAssetsPage assets={managedAssets} onAdd={addAsset} onUpdate={updateAsset} onRemove={removeAsset} onToggleActive={toggleActive} />
            </AdminLayout>
          } />
          <Route path="/admin/market" element={
            <AdminLayout>
              <AdminMarketPage forcedDirection={forcedDirection} onForceDirection={forceDirection} marketMode={marketMode} onMarketModeChange={setMarketMode} isLive={isLive} />
            </AdminLayout>
          } />
          <Route path="/admin/risk" element={
            <AdminLayout>
              <AdminRiskPage riskLevel={adminSettings.settings.risk_level as any} onRiskChange={(l) => adminSettings.updateSettings({ risk_level: l })} exchangeRate={adminSettings.settings.exchange_rate} onExchangeRateChange={(r) => adminSettings.updateSettings({ exchange_rate: r })} usdtPrice={adminSettings.settings.usdt_price} onUsdtPriceChange={(p) => adminSettings.updateSettings({ usdt_price: p })} trxPrice={adminSettings.settings.trx_price} onTrxPriceChange={(p) => adminSettings.updateSettings({ trx_price: p })} />
            </AdminLayout>
          } />
          <Route path="/admin/settings" element={
            <AdminLayout>
              <AdminSettingsPage settings={adminSettings.settings} onUpdate={adminSettings.updateSettings} />
            </AdminLayout>
          } />
        </Routes>
      </div>

      <MobileNav />
      {resultTrade && <ResultModal trade={resultTrade} onDismiss={dismissResult} />}
      {auth.isAdmin && <AdminPanel isOpen={adminOpen} onClose={() => setAdminOpen(false)} forcedDirection={forcedDirection} onForceDirection={forceDirection} />}
      <AuthModal isOpen={auth.showAuthModal} onClose={() => auth.setShowAuthModal(false)} onLogin={auth.login} onRegister={auth.register} logoUrl={adminSettings.settings.logo_url} siteName={adminSettings.settings.site_name} googleLoginEnabled={adminSettings.settings.google_login_enabled} appleLoginEnabled={adminSettings.settings.apple_login_enabled} />
    </div>
  );
};

export default Index;
