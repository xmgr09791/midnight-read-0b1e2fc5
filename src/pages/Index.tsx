import { useState, useEffect, useCallback } from 'react';
import { playSuccessNotification } from '@/lib/sounds';
import { Routes, Route } from 'react-router-dom';
import { usePriceGenerator } from '@/hooks/usePriceGenerator';
import { useTradingState } from '@/hooks/useTradingState';
import { useAssetManager } from '@/hooks/useAssetManager';
import { useAuth } from '@/hooks/useAuth';
import { useFinancialState } from '@/hooks/useFinancialState';
import { useLiveActivity } from '@/hooks/useLiveActivity';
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
import LeaderboardPage from '@/pages/LeaderboardPage';
import HistoryPage from '@/pages/HistoryPage';
import DepositPage from '@/pages/DepositPage';
import ReferralPage from '@/pages/ReferralPage';
import AdminDashboard from '@/pages/AdminDashboard';
import TransactionHistory from '@/pages/TransactionHistory';
import WithdrawalPage from '@/pages/WithdrawalPage';
import ProfilePage from '@/pages/ProfilePage';
import SupportPage from '@/pages/SupportPage';
import JoinUsPage from '@/pages/JoinUsPage';

const Index = () => {
  const [adminOpen, setAdminOpen] = useState(false);
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [exchangeRate, setExchangeRate] = useState(92);
  const [realBalance, setRealBalance] = useState(0);
  const [platformLinks, setPlatformLinks] = useState({
    telegramChannel: 'https://t.me/glowtrade',
    telegramGroup: 'https://t.me/glowtradechat',
    telegramSupport: 'https://t.me/glowtradesupport',
    emailSupport: 'support@glowtrade.com',
    apkUrl: '',
  });
  const auth = useAuth();
  const financial = useFinancialState(auth.user?.id, auth.isAdmin);

  // Fetch real balance from profiles
  const fetchBalance = useCallback(async () => {
    if (!auth.user?.id) return;
    const { data } = await supabase
      .from('profiles')
      .select('balance, demo_balance')
      .eq('id', auth.user.id)
      .single();
    if (data) {
      setRealBalance(Number(data.balance) || 0);
    }
  }, [auth.user?.id]);

  useEffect(() => {
    fetchBalance();
  }, [fetchBalance]);

  // Re-fetch balance when transactions change
  useEffect(() => {
    if (auth.user?.id) fetchBalance();
  }, [financial.transactions, auth.user?.id, fetchBalance]);

  const {
    assets: managedAssets,
    activeAssets,
    tradingAssets,
    addAsset,
    updateAsset,
    removeAsset,
    toggleActive,
  } = useAssetManager();

  const {
    balance, isDemo, setIsDemo,
    activeTrades, tradeHistory, investmentAmount, setInvestmentAmount,
    expiryTime, setExpiryTime, selectedAsset, setSelectedAsset,
    placeTrade, updateCurrentPrice,
    resultTrade, dismissResult, forceUserResult,
  } = useTradingState(tradingAssets);

  const { currentPrice, priceHistory, direction, forceDirection, forcedDirection, marketMode, setMarketMode, isLive } = usePriceGenerator(selectedAsset.symbol);

  useEffect(() => {
    updateCurrentPrice(currentPrice);
  }, [currentPrice, updateCurrentPrice]);

  const { onlineUsers } = useLiveActivity(true);
  const displayBalance = isDemo ? balance : realBalance;

  const handleSelectAssetFromWatchlist = (symbol: string) => {
    const asset = tradingAssets.find(a => a.symbol === symbol);
    if (asset) setSelectedAsset(asset);
  };

  const handleTrade = (direction: 'higher' | 'lower') => {
    if (!isDemo && !auth.requireAuth()) return;
    placeTrade(direction);
  };

  const handleSwitchToReal = () => {
    if (!auth.requireAuth()) return;
    setIsDemo(false);
  };

  const handleToggleDemo = () => {
    if (isDemo) {
      handleSwitchToReal();
    } else {
      setIsDemo(true);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-background overflow-hidden">
      {auth.isGuest && (
        <GuestBanner onLoginClick={() => auth.setShowAuthModal(true)} />
      )}

      <TopBar
        selectedAsset={selectedAsset}
        assets={tradingAssets}
        onAssetChange={setSelectedAsset}
        balance={displayBalance}
        isDemo={isDemo}
        onToggleDemo={handleToggleDemo}
        isLoggedIn={auth.isLoggedIn}
        userName={auth.user?.name}
        onLoginClick={() => auth.setShowAuthModal(true)}
        onLogout={auth.logout}
        liveAssets={activeAssets}
        onlineUsers={onlineUsers}
      />

      <div className="flex-1 flex overflow-hidden">
        <TradingSidebar onAdminOpen={() => setAdminOpen(true)} />

        <Routes>
          <Route path="/" element={
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
              <div className="flex-1 flex flex-col overflow-hidden pb-[180px] md:pb-0">
                <TradingChart
                  priceHistory={priceHistory}
                  currentPrice={currentPrice}
                  direction={direction}
                  activeTrades={activeTrades}
                  symbol={selectedAsset.symbol}
                  expiryTime={expiryTime}
                />
              </div>
              <ActiveTrades trades={activeTrades} currentPrice={currentPrice} />
              <ExecutionPanel
                investmentAmount={investmentAmount}
                onAmountChange={setInvestmentAmount}
                expiryTime={expiryTime}
                onExpiryChange={setExpiryTime}
                onTrade={handleTrade}
                balance={displayBalance}
                payout={selectedAsset.payout}
              />
            </div>
          } />
          <Route path="/history" element={<HistoryPage tradeHistory={tradeHistory} />} />
          <Route path="/transactions" element={<TransactionHistory transactions={financial.transactions} />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/deposit" element={
            <DepositPage
              requireAuth={auth.requireAuth}
              onDeposit={financial.addTransaction}
              userId={auth.user?.id}
            />
          } />
          <Route path="/withdrawal" element={
            <WithdrawalPage
              balance={displayBalance}
              isDemo={isDemo}
              requireAuth={auth.requireAuth}
              userId={auth.user?.id}
            />
          } />
          <Route path="/referral" element={<ReferralPage />} />
          <Route path="/profile" element={
            <ProfilePage
              user={auth.user}
              isLoggedIn={auth.isLoggedIn}
              isDemo={isDemo}
              balance={displayBalance}
              realBalance={realBalance}
              demoBalance={balance}
              tradeHistory={tradeHistory}
              onLogout={auth.logout}
              onLoginClick={() => auth.setShowAuthModal(true)}
              isAdmin={auth.isAdmin}
              apkUrl={platformLinks.apkUrl}
            />
          } />
          <Route path="/support" element={
            <SupportPage
              telegramSupport={platformLinks.telegramSupport}
              emailSupport={platformLinks.emailSupport}
            />
          } />
          <Route path="/join" element={
            <JoinUsPage
              telegramChannel={platformLinks.telegramChannel}
              telegramGroup={platformLinks.telegramGroup}
            />
          } />
          <Route path="/admin" element={
            <AdminDashboard
              forcedDirection={forcedDirection}
              onForceDirection={forceDirection}
              marketMode={marketMode}
              onMarketModeChange={setMarketMode}
              isLive={isLive}
              tradeHistory={tradeHistory}
              onForceUserResult={forceUserResult}
              managedAssets={managedAssets}
              onAddAsset={addAsset}
              onUpdateAsset={updateAsset}
              onRemoveAsset={removeAsset}
              onToggleAssetActive={toggleActive}
              depositRequests={financial.depositRequests}
              onApproveDeposit={(id) => financial.approveDeposit(id, () => { playSuccessNotification(); })}
              onRejectDeposit={financial.rejectDeposit}
              riskLevel={riskLevel}
              onRiskChange={setRiskLevel}
              exchangeRate={exchangeRate}
              onExchangeRateChange={setExchangeRate}
              platformLinks={platformLinks}
              onPlatformLinksChange={setPlatformLinks}
            />
          } />
        </Routes>
      </div>

      <MobileNav />

      {resultTrade && <ResultModal trade={resultTrade} onDismiss={dismissResult} />}

      <AdminPanel
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        forcedDirection={forcedDirection}
        onForceDirection={forceDirection}
      />

      <AuthModal
        isOpen={auth.showAuthModal}
        onClose={() => auth.setShowAuthModal(false)}
        onLogin={auth.login}
        onRegister={auth.register}
      />
    </div>
  );
};

export default Index;
