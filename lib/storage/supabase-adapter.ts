import { StorageAdapter, Trade, Strategy, Account } from './types'
import { createClient } from '../supabase/client'

export class SupabaseStorageAdapter implements StorageAdapter {
  private supabase = createClient()

  private async getUserId(): Promise<string> {
    const { data, error } = await this.supabase.auth.getUser()
    if (error || !data.user) throw new Error('Not authenticated')
    return data.user.id
  }

  // ── Trades ──────────────────────────────────────────────────

  async getTrades(): Promise<Trade[]> {
    const userId = await this.getUserId()
    const { data, error } = await this.supabase
      .from('trades')
      .select('*')
      .eq('user_id', userId)
      .order('entry_time', { ascending: false })

    if (error) throw error
    return (data || []).map(this.mapTradeFromDB)
  }

  async saveTrade(trade: Partial<Trade>): Promise<Trade> {
    const userId = await this.getUserId()
    const payload = { ...this.mapTradeToDB(trade), user_id: userId }

    const { data, error } = await this.supabase
      .from('trades')
      .insert([payload])
      .select()
      .single()

    if (error) throw error
    return this.mapTradeFromDB(data)
  }

  async updateTrade(id: string, updates: Partial<Trade>): Promise<Trade> {
    const userId = await this.getUserId()
    const payload = this.mapTradeToDB(updates)

    const { data, error } = await this.supabase
      .from('trades')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error
    return this.mapTradeFromDB(data)
  }

  async deleteTrade(id: string): Promise<boolean> {
    const userId = await this.getUserId()
    const { error } = await this.supabase
      .from('trades')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) throw error
    return true
  }

  // ── Strategies ──────────────────────────────────────────────

  async getStrategies(): Promise<Strategy[]> {
    const userId = await this.getUserId()
    const { data, error } = await this.supabase
      .from('strategies')
      .select('*')
      .eq('user_id', userId)

    if (error) throw error

    return (data || []).map((s: any) => this.mapStrategyFromDB(s))
  }

  async saveStrategy(strategy: Partial<Strategy>): Promise<Strategy> {
    const userId = await this.getUserId()
    const { data, error } = await this.supabase
      .from('strategies')
      .insert([{
        user_id: userId,
        name: strategy.name,
        description: strategy.description || '',
        rules: strategy.rules || '',
        markets: strategy.markets || [],
        risk_per_trade: strategy.riskPerTrade
      }])
      .select()
      .single()

    if (error) throw error
    return this.mapStrategyFromDB(data)
  }

  async updateStrategy(id: string, updates: Partial<Strategy>): Promise<Strategy> {
    const userId = await this.getUserId()
    const payload: any = { updated_at: new Date().toISOString() }
    if (updates.name !== undefined) payload.name = updates.name
    if (updates.description !== undefined) payload.description = updates.description
    if (updates.rules !== undefined) payload.rules = updates.rules
    if (updates.markets !== undefined) payload.markets = updates.markets
    if (updates.riskPerTrade !== undefined) payload.risk_per_trade = updates.riskPerTrade

    const { data, error } = await this.supabase
      .from('strategies')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error
    return this.mapStrategyFromDB(data)
  }

  async deleteStrategy(id: string): Promise<boolean> {
    const userId = await this.getUserId()
    const { error } = await this.supabase
      .from('strategies')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) throw error
    return true
  }

  // ── Accounts ────────────────────────────────────────────────

  async getAccounts(): Promise<Account[]> {
    const userId = await this.getUserId()
    const { data, error } = await this.supabase
      .from('accounts')
      .select('*')
      .eq('user_id', userId)

    if (error) throw error

    return (data || []).map((a: any) => this.mapAccountFromDB(a))
  }

  async saveAccount(account: Partial<Account>): Promise<Account> {
    const userId = await this.getUserId()
    const { data, error } = await this.supabase
      .from('accounts')
      .insert([{
        user_id: userId,
        name: account.name,
        broker: account.broker || '',
        balance: account.balance || 0,
        currency: account.currency || 'USD',
        is_live: account.isLive ?? false,
        account_type: account.type || 'demo',
        last_updated: new Date().toISOString()
      }])
      .select()
      .single()

    if (error) throw error
    return this.mapAccountFromDB(data)
  }

  async updateAccount(id: string, updates: Partial<Account>): Promise<Account> {
    const userId = await this.getUserId()
    const payload: any = { last_updated: new Date().toISOString() }
    if (updates.name !== undefined) payload.name = updates.name
    if (updates.broker !== undefined) payload.broker = updates.broker
    if (updates.balance !== undefined) payload.balance = updates.balance
    if (updates.currency !== undefined) payload.currency = updates.currency
    if (updates.isLive !== undefined) payload.is_live = updates.isLive
    if (updates.type !== undefined) payload.account_type = updates.type

    const { data, error } = await this.supabase
      .from('accounts')
      .update(payload)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (error) throw error
    return this.mapAccountFromDB(data)
  }

  async deleteAccount(id: string): Promise<boolean> {
    const userId = await this.getUserId()
    const { error } = await this.supabase
      .from('accounts')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) throw error
    return true
  }

  // ── Mapping helpers ─────────────────────────────────────────

  private mapTradeFromDB(t: any): Trade {
    return {
      id: t.id,
      symbol: t.symbol,
      market: t.market,
      direction: t.direction,
      entryPrice: Number(t.entry_price),
      stopLoss: t.stop_loss != null ? Number(t.stop_loss) : undefined,
      takeProfit: t.take_profit != null ? Number(t.take_profit) : undefined,
      exitPrice: t.exit_price != null ? Number(t.exit_price) : undefined,
      lotSize: Number(t.position_size) || 0,
      riskPercent: t.risk_percent != null ? Number(t.risk_percent) : undefined,
      profitLoss: t.profit_loss != null ? Number(t.profit_loss) : undefined,
      result: t.result,
      riskToReward: t.risk_to_reward != null ? Number(t.risk_to_reward) : undefined,
      strategy: t.strategy || '',
      entryTime: t.entry_time,
      exitTime: t.exit_time,
      emotionalState: t.emotional_state,
      notes: t.notes || '',
      tags: t.tags || [],
      screenshots: t.screenshots || [],
      confluences: t.confluences || [],
      mistakes: t.mistakes || [],
      session: t.session,
      killZone: t.kill_zone,
      htfTimeframe: t.htf_timeframe,
      htfBias: t.htf_bias,
      trendAlignment: t.trend_alignment,
      entryModel: t.entry_model,
      htfPoi: t.htf_poi ?? false,
      liquiditySweep: t.liquidity_sweep ?? false,
      mssConfirmed: t.mss_confirmed ?? false,
      fvgPresent: t.fvg_present ?? false,
      ifvgPresent: t.ifvg_present ?? false,
      breakerBlockRetest: t.breaker_block_retest ?? false,
      orderBlockRetest: t.order_block_retest ?? false,
      fibonacciRetracement: t.fibonacci_retracement ?? false,
      emotionBefore: t.emotion_before != null ? Number(t.emotion_before) : undefined,
      emotionAfter: t.emotion_after != null ? Number(t.emotion_after) : undefined,
      emotionTags: t.emotion_tags || [],
      mistakeTags: t.mistake_tags || [],
      entryReason: t.entry_reason,
      exitReason: t.exit_reason,
      lessonLearned: t.lesson_learned,
      tradeCause: t.trade_cause,
      invalidation: t.invalidation,
      retakeTrade: t.retake_trade,
      rrPlanned: t.rr_planned != null ? Number(t.rr_planned) : undefined,
      rrAchieved: t.rr_achieved != null ? Number(t.rr_achieved) : undefined,
      tradeStatus: t.trade_status,
      createdAt: t.created_at
    }
  }

  private mapTradeToDB(t: Partial<Trade>): any {
    const p: any = {}
    if (t.symbol !== undefined) p.symbol = t.symbol
    if (t.market !== undefined) p.market = t.market
    if (t.direction !== undefined) p.direction = t.direction
    if (t.entryPrice !== undefined) p.entry_price = t.entryPrice
    if (t.stopLoss !== undefined) p.stop_loss = t.stopLoss
    if (t.takeProfit !== undefined) p.take_profit = t.takeProfit
    if (t.exitPrice !== undefined) p.exit_price = t.exitPrice
    if (t.lotSize !== undefined) p.position_size = t.lotSize
    if (t.riskPercent !== undefined) p.risk_percent = t.riskPercent
    if (t.profitLoss !== undefined) p.profit_loss = t.profitLoss
    if (t.result !== undefined) p.result = t.result
    if (t.riskToReward !== undefined) p.risk_to_reward = t.riskToReward
    if (t.strategy !== undefined) p.strategy = t.strategy
    if (t.entryTime !== undefined) p.entry_time = t.entryTime
    if (t.exitTime !== undefined) p.exit_time = t.exitTime
    if (t.tradeStatus !== undefined) p.trade_status = t.tradeStatus
    if (t.emotionalState !== undefined) p.emotional_state = t.emotionalState
    if (t.notes !== undefined) p.notes = t.notes
    if (t.tags !== undefined) p.tags = t.tags
    if (t.screenshots !== undefined) p.screenshots = t.screenshots
    if (t.confluences !== undefined) p.confluences = t.confluences
    if (t.mistakes !== undefined) p.mistakes = t.mistakes
    if (t.session !== undefined) p.session = t.session
    if (t.killZone !== undefined) p.kill_zone = t.killZone
    if (t.htfTimeframe !== undefined) p.htf_timeframe = t.htfTimeframe
    if (t.htfBias !== undefined) p.htf_bias = t.htfBias
    if (t.trendAlignment !== undefined) p.trend_alignment = t.trendAlignment
    if (t.entryModel !== undefined) p.entry_model = t.entryModel
    if (t.htfPoi !== undefined) p.htf_poi = t.htfPoi
    if (t.liquiditySweep !== undefined) p.liquidity_sweep = t.liquiditySweep
    if (t.mssConfirmed !== undefined) p.mss_confirmed = t.mssConfirmed
    if (t.fvgPresent !== undefined) p.fvg_present = t.fvgPresent
    if (t.ifvgPresent !== undefined) p.ifvg_present = t.ifvgPresent
    if (t.breakerBlockRetest !== undefined) p.breaker_block_retest = t.breakerBlockRetest
    if (t.orderBlockRetest !== undefined) p.order_block_retest = t.orderBlockRetest
    if (t.fibonacciRetracement !== undefined) p.fibonacci_retracement = t.fibonacciRetracement
    if (t.emotionBefore !== undefined) p.emotion_before = t.emotionBefore
    if (t.emotionAfter !== undefined) p.emotion_after = t.emotionAfter
    if (t.emotionTags !== undefined) p.emotion_tags = t.emotionTags
    if (t.mistakeTags !== undefined) p.mistake_tags = t.mistakeTags
    if (t.entryReason !== undefined) p.entry_reason = t.entryReason
    if (t.exitReason !== undefined) p.exit_reason = t.exitReason
    if (t.lessonLearned !== undefined) p.lesson_learned = t.lessonLearned
    if (t.tradeCause !== undefined) p.trade_cause = t.tradeCause
    if (t.invalidation !== undefined) p.invalidation = t.invalidation
    if (t.retakeTrade !== undefined) p.retake_trade = t.retakeTrade
    if (t.rrPlanned !== undefined) p.rr_planned = t.rrPlanned
    if (t.rrAchieved !== undefined) p.rr_achieved = t.rrAchieved
    return p
  }

  private mapStrategyFromDB(s: any): Strategy {
    return {
      id: s.id,
      name: s.name,
      description: s.description || '',
      rules: s.rules || '',
      markets: s.markets || [],
      riskPerTrade: s.risk_per_trade,
      trades: s.trades || 0,
      winRate: s.win_rate || 0,
      avgWin: s.avg_win || 0,
      avgLoss: s.avg_loss || 0
    }
  }

  private mapAccountFromDB(a: any): Account {
    return {
      id: a.id,
      name: a.name,
      broker: a.broker || '',
      balance: Number(a.balance) || 0,
      currency: a.currency || 'USD',
      isLive: a.is_live ?? false,
      type: a.account_type || 'demo',
      lastUpdated: a.last_updated || a.created_at
    }
  }
}
