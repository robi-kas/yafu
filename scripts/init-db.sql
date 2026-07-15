-- YAFI Trading Journal — Full database schema
-- Run this entire script in Supabase SQL Editor

-- ============================================================
-- 1. ACCOUNTS
-- ============================================================
CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  broker TEXT,
  balance DECIMAL(15, 2) DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  is_live BOOLEAN DEFAULT false,
  account_type TEXT CHECK (account_type IN ('personal', 'prop_firm', 'demo')),
  last_updated TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- ============================================================
-- 2. STRATEGIES
-- ============================================================
CREATE TABLE IF NOT EXISTS strategies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  rules TEXT DEFAULT '',
  markets TEXT[] DEFAULT '{}',
  risk_per_trade DECIMAL(5, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- ============================================================
-- 3. TRADES — full ICT Trading Journal fields
-- ============================================================
CREATE TABLE IF NOT EXISTS trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Basic trade info
  symbol TEXT NOT NULL,
  market TEXT NOT NULL CHECK (market IN ('forex', 'crypto', 'stocks', 'indices', 'metal')),
  direction TEXT NOT NULL CHECK (direction IN ('buy', 'sell')),

  -- Prices
  entry_price DECIMAL(15, 8) NOT NULL,
  stop_loss DECIMAL(15, 8),
  take_profit DECIMAL(15, 8),
  exit_price DECIMAL(15, 8),

  -- Sizing
  lot_size DECIMAL(15, 8),
  risk_percent DECIMAL(5, 2),

  -- P&L
  profit_loss DECIMAL(15, 2),
  result TEXT CHECK (result IN ('win', 'loss', 'breakeven')),
  risk_to_reward DECIMAL(10, 2),

  -- Strategy & timing
  strategy TEXT DEFAULT '',
  entry_time TIMESTAMPTZ NOT NULL,
  exit_time TIMESTAMPTZ,
  trade_status TEXT CHECK (trade_status IN ('open', 'closed')),

  -- ICT Session fields
  session TEXT,
  kill_zone TEXT,
  htf_timeframe TEXT,
  htf_bias TEXT,
  trend_alignment TEXT,
  entry_model TEXT,

  -- ICT entry requirement checkboxes
  htf_poi BOOLEAN DEFAULT false,
  liquidity_sweep BOOLEAN DEFAULT false,
  mss_confirmed BOOLEAN DEFAULT false,
  fvg_present BOOLEAN DEFAULT false,
  ifvg_present BOOLEAN DEFAULT false,
  breaker_block_retest BOOLEAN DEFAULT false,
  order_block_retest BOOLEAN DEFAULT false,
  fibonacci_retracement BOOLEAN DEFAULT false,

  -- Confluences & mistakes (from old JSON model)
  confluences TEXT[] DEFAULT '{}',
  mistakes TEXT[] DEFAULT '{}',

  -- Psychology
  emotional_state TEXT,
  emotion_before TEXT,
  emotion_after TEXT,
  emotion_tags TEXT[] DEFAULT '{}',

  -- Mistake tagging
  mistake_tags TEXT[] DEFAULT '{}',

  -- Journal quality fields
  entry_reason TEXT,
  exit_reason TEXT,
  lesson_learned TEXT,
  trade_cause TEXT,
  invalidation TEXT,
  retake_trade TEXT,

  -- Planned vs achieved
  rr_planned DECIMAL(10, 2),
  rr_achieved DECIMAL(10, 2),

  -- Misc
  notes TEXT DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  screenshots TEXT[] DEFAULT '{}',
  quality_score INT DEFAULT 0,
  performance_tags TEXT[] DEFAULT '{}',
  setup_notes TEXT DEFAULT '',

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. DAILY PERFORMANCE
-- ============================================================
CREATE TABLE IF NOT EXISTS daily_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  trade_date DATE NOT NULL,
  total_trades INT DEFAULT 0,
  winning_trades INT DEFAULT 0,
  losing_trades INT DEFAULT 0,
  breakeven_trades INT DEFAULT 0,
  daily_profit_loss DECIMAL(15, 2) DEFAULT 0,
  win_rate DECIMAL(5, 2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, account_id, trade_date)
);

-- ============================================================
-- 5. DISCIPLINE ENTRIES
-- ============================================================
CREATE TABLE IF NOT EXISTS discipline_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trade_id UUID REFERENCES trades(id) ON DELETE SET NULL,
  pre_trade_checklist JSONB,
  followed_rules BOOLEAN,
  mistakes_made TEXT[] DEFAULT '{}',
  reflection_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_trades_user_id ON trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_entry_time ON trades(entry_time);
CREATE INDEX IF NOT EXISTS idx_trades_market ON trades(market);
CREATE INDEX IF NOT EXISTS idx_trades_symbol ON trades(symbol);
CREATE INDEX IF NOT EXISTS idx_trades_result ON trades(result);
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_strategies_user_id ON strategies(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_performance_user_id ON daily_performance(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_performance_date ON daily_performance(trade_date);
CREATE INDEX IF NOT EXISTS idx_discipline_entries_user_id ON discipline_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_discipline_entries_trade_id ON discipline_entries(trade_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategies ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE discipline_entries ENABLE ROW LEVEL SECURITY;

-- Accounts
DROP POLICY IF EXISTS "Users can view their own accounts" ON accounts;
CREATE POLICY "Users can view their own accounts" ON accounts
  FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own accounts" ON accounts;
CREATE POLICY "Users can insert their own accounts" ON accounts
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own accounts" ON accounts;
CREATE POLICY "Users can update their own accounts" ON accounts
  FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own accounts" ON accounts;
CREATE POLICY "Users can delete their own accounts" ON accounts
  FOR DELETE USING (auth.uid() = user_id);

-- Strategies
DROP POLICY IF EXISTS "Users can view their own strategies" ON strategies;
CREATE POLICY "Users can view their own strategies" ON strategies
  FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own strategies" ON strategies;
CREATE POLICY "Users can insert their own strategies" ON strategies
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own strategies" ON strategies;
CREATE POLICY "Users can update their own strategies" ON strategies
  FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own strategies" ON strategies;
CREATE POLICY "Users can delete their own strategies" ON strategies
  FOR DELETE USING (auth.uid() = user_id);

-- Trades
DROP POLICY IF EXISTS "Users can view their own trades" ON trades;
CREATE POLICY "Users can view their own trades" ON trades
  FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own trades" ON trades;
CREATE POLICY "Users can insert their own trades" ON trades
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own trades" ON trades;
CREATE POLICY "Users can update their own trades" ON trades
  FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete their own trades" ON trades;
CREATE POLICY "Users can delete their own trades" ON trades
  FOR DELETE USING (auth.uid() = user_id);

-- Daily performance
DROP POLICY IF EXISTS "Users can view their own daily performance" ON daily_performance;
CREATE POLICY "Users can view their own daily performance" ON daily_performance
  FOR SELECT USING (auth.uid() = user_id);

-- Discipline entries
DROP POLICY IF EXISTS "Users can view their own discipline entries" ON discipline_entries;
CREATE POLICY "Users can view their own discipline entries" ON discipline_entries
  FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can insert their own discipline entries" ON discipline_entries;
CREATE POLICY "Users can insert their own discipline entries" ON discipline_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update their own discipline entries" ON discipline_entries;
CREATE POLICY "Users can update their own discipline entries" ON discipline_entries
  FOR UPDATE USING (auth.uid() = user_id);
