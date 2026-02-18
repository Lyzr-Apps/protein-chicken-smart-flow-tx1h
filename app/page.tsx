'use client'

import { useState, useRef, useEffect } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { useLyzrAgentEvents } from '@/lib/lyzrAgentEvents'
import type { LyzrAgentEvent } from '@/lib/lyzrAgentEvents'
import { FiSearch, FiFilter, FiExternalLink, FiMapPin, FiChevronDown, FiChevronUp, FiRefreshCw, FiAlertCircle, FiCheck, FiX, FiActivity, FiCpu, FiZap, FiMessageSquare } from 'react-icons/fi'
import { GiChickenLeg } from 'react-icons/gi'
import { IoFlameOutline } from 'react-icons/io5'
import { MdHealthAndSafety, MdOutlineSort } from 'react-icons/md'
import { BiDish } from 'react-icons/bi'
import { VscDebugConsole } from 'react-icons/vsc'
import { HiOutlineLightBulb } from 'react-icons/hi'
import { AiOutlineRobot } from 'react-icons/ai'

// ─── Types ───────────────────────────────────────────────────────────────────

interface Dish {
  rank: number
  dish_name: string
  restaurant_name: string
  platform: string
  protein_grams: number
  calories: number
  price_inr: number
  cuisine_type: string
  health_score: number
  health_assessment: string
  restaurant_rating: string
  order_link: string
}

interface CuisineBreakdown {
  cuisine: string
  count: number
}

interface PlatformBreakdown {
  platform: string
  count: number
}

interface ChickenFitResponse {
  summary: string
  total_dishes_found: number
  dishes_passing_filter: number
  top_recommendations: Dish[]
  by_cuisine: CuisineBreakdown[]
  by_platform: PlatformBreakdown[]
  health_filter_criteria: string
}

// ─── Constants ───────────────────────────────────────────────────────────────

const AGENT_ID = '6995928702bd75109d36fa20'

const CUISINE_OPTIONS = [
  'All',
  'Indian',
  'Continental',
  'Middle Eastern',
  'Chinese',
  'Thai',
  'Mediterranean',
  'South Indian',
]

const SORT_OPTIONS = [
  { value: 'rank', label: 'Rank' },
  { value: 'price_asc', label: 'Price (Low-High)' },
  { value: 'price_desc', label: 'Price (High-Low)' },
  { value: 'protein_desc', label: 'Protein (High-Low)' },
  { value: 'health_desc', label: 'Health Score (High-Low)' },
]

const SAMPLE_RESPONSE: ChickenFitResponse = {
  summary: 'Found 45 chicken dishes across 3 platforms. 32 dishes passed the health filter (30g+ protein, under 500 calories). Top options offer excellent protein-to-calorie ratios from trusted restaurants near Silk Board.',
  total_dishes_found: 45,
  dishes_passing_filter: 32,
  top_recommendations: [
    { rank: 1, dish_name: 'Grilled Chicken Breast Bowl', restaurant_name: 'FitBowl Kitchen', platform: 'Swiggy', protein_grams: 42, calories: 320, price_inr: 299, cuisine_type: 'Continental', health_score: 9.2, health_assessment: 'Excellent high-protein, low-calorie option with lean grilled preparation', restaurant_rating: '4.3', order_link: 'https://www.swiggy.com/restaurants/fitbowl-kitchen' },
    { rank: 2, dish_name: 'Tandoori Chicken Salad', restaurant_name: 'Healthy Bytes', platform: 'Zomato', protein_grams: 38, calories: 280, price_inr: 349, cuisine_type: 'Indian', health_score: 8.9, health_assessment: 'Great lean protein with fresh vegetables and yogurt-based marinade', restaurant_rating: '4.5', order_link: 'https://www.zomato.com/bangalore/healthy-bytes' },
    { rank: 3, dish_name: 'Chicken Shawarma Plate', restaurant_name: 'Al Bait', platform: 'Swiggy', protein_grams: 35, calories: 410, price_inr: 259, cuisine_type: 'Middle Eastern', health_score: 7.8, health_assessment: 'Good protein content with moderate calories from hummus and pita', restaurant_rating: '4.1', order_link: 'https://www.swiggy.com/restaurants/al-bait' },
    { rank: 4, dish_name: 'Pepper Chicken Stir-Fry', restaurant_name: 'WokFit', platform: 'Zomato', protein_grams: 36, calories: 350, price_inr: 279, cuisine_type: 'Chinese', health_score: 7.5, health_assessment: 'Stir-fried with minimal oil, good protein with moderate veggies', restaurant_rating: '4.2', order_link: 'https://www.zomato.com/bangalore/wokfit' },
    { rank: 5, dish_name: 'Chicken Tikka Meal', restaurant_name: 'Spice Route', platform: 'Other', protein_grams: 40, calories: 450, price_inr: 199, cuisine_type: 'Indian', health_score: 7.2, health_assessment: 'Classic high-protein option, slightly higher calories from accompaniments', restaurant_rating: '4.0', order_link: 'https://www.eatfit.in/chicken-tikka' },
    { rank: 6, dish_name: 'Herb Roasted Chicken', restaurant_name: 'Green Kitchen', platform: 'Swiggy', protein_grams: 44, calories: 380, price_inr: 329, cuisine_type: 'Continental', health_score: 8.5, health_assessment: 'Herb-roasted with minimal fat, excellent protein density', restaurant_rating: '4.4', order_link: 'https://www.swiggy.com/restaurants/green-kitchen' },
    { rank: 7, dish_name: 'Chicken Kebab Platter', restaurant_name: 'Kebab Corner', platform: 'Zomato', protein_grams: 37, calories: 360, price_inr: 249, cuisine_type: 'Middle Eastern', health_score: 7.6, health_assessment: 'Lean kebabs with fresh accompaniments', restaurant_rating: '4.0', order_link: 'https://www.zomato.com/bangalore/kebab-corner' },
    { rank: 8, dish_name: 'Thai Basil Chicken Bowl', restaurant_name: 'BowlFit', platform: 'Other', protein_grams: 33, calories: 340, price_inr: 309, cuisine_type: 'Thai', health_score: 7.1, health_assessment: 'Light Thai preparation with basil and minimal oil', restaurant_rating: '4.1', order_link: 'https://www.eatfit.in/thai-basil-chicken' },
  ],
  by_cuisine: [
    { cuisine: 'Indian', count: 12 },
    { cuisine: 'Continental', count: 8 },
    { cuisine: 'Middle Eastern', count: 6 },
    { cuisine: 'Chinese', count: 5 },
    { cuisine: 'Thai', count: 4 },
    { cuisine: 'Mediterranean', count: 3 },
    { cuisine: 'South Indian', count: 2 },
  ],
  by_platform: [
    { platform: 'Swiggy', count: 14 },
    { platform: 'Zomato', count: 11 },
    { platform: 'Other', count: 7 },
  ],
  health_filter_criteria: 'Minimum 30g protein, under 500 calories per serving',
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getPlatformColor(platform: string): string {
  const p = (platform ?? '').toLowerCase()
  if (p.includes('swiggy')) return 'bg-orange-100 text-orange-700 border-orange-200'
  if (p.includes('zomato')) return 'bg-red-100 text-red-700 border-red-200'
  return 'bg-blue-100 text-blue-700 border-blue-200'
}

function getHealthScoreColor(score: number): string {
  if (score >= 8) return 'text-green-600'
  if (score >= 6) return 'text-amber-600'
  return 'text-red-600'
}

function getHealthScoreBg(score: number): string {
  if (score >= 8) return 'bg-green-50 border-green-200'
  if (score >= 6) return 'bg-amber-50 border-amber-200'
  return 'bg-red-50 border-red-200'
}

function getBarColor(index: number): string {
  const colors = ['bg-orange-500', 'bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500', 'bg-pink-500', 'bg-teal-500', 'bg-indigo-500']
  return colors[index % colors.length] ?? 'bg-gray-500'
}

function getEventIcon(event: LyzrAgentEvent) {
  if (event.thinking || event.event_type === 'thinking_log' || event.event_type === 'thinking' || event.feature?.includes('thinking')) {
    return HiOutlineLightBulb
  }
  if (event.event_type === 'llm_generation') return FiMessageSquare
  if (event.event_type === 'tool_calling' || event.event_type === 'tool_calling_iteration' || event.feature === 'tool_calling') return FiCpu
  return FiZap
}

function getEventBorderColor(event: LyzrAgentEvent): string {
  if (event.status === 'completed' || event.status === 'success') return 'border-l-green-500'
  if (event.status === 'failed') return 'border-l-red-500'
  if (event.thinking || event.event_type === 'thinking_log') return 'border-l-purple-500'
  if (event.event_type === 'tool_calling') return 'border-l-blue-500'
  return 'border-l-gray-300'
}

function getEventStatusBadge(status: string): string {
  if (status === 'completed' || status === 'success') return 'bg-green-100 text-green-700'
  if (status === 'failed') return 'bg-red-100 text-red-700'
  if (status === 'in_progress') return 'bg-blue-100 text-blue-700'
  return 'bg-gray-100 text-gray-600'
}

function formatEventTime(timestamp: string): string {
  try {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  } catch {
    return ''
  }
}

// ─── Agent Thinking & Logs Panel ─────────────────────────────────────────────

function AgentThinkingPanel({
  events,
  thinkingEvents,
  lastThinkingMessage,
  activeAgentName,
  isConnected,
  isProcessing,
  isSearchComplete,
}: {
  events: LyzrAgentEvent[]
  thinkingEvents: LyzrAgentEvent[]
  lastThinkingMessage: string | null
  activeAgentName: string | null
  isConnected: boolean
  isProcessing: boolean
  isSearchComplete: boolean
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeTab, setActiveTab] = useState<'thinking' | 'logs'>('thinking')
  const safeEvents = Array.isArray(events) ? events : []
  const safeThinking = Array.isArray(thinkingEvents) ? thinkingEvents : []

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [safeEvents, safeThinking, activeTab])

  const agentStages = [
    { name: 'Manager Agent', key: 'manager', desc: 'Coordinating sub-agents' },
    { name: 'Swiggy Crawler', key: 'swiggy', desc: 'Searching Swiggy' },
    { name: 'Zomato Crawler', key: 'zomato', desc: 'Searching Zomato' },
    { name: 'Other Platforms', key: 'other', desc: 'Searching other platforms' },
  ]

  const currentAgentLower = (activeAgentName ?? '').toLowerCase()

  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden shadow-xl">
      {/* Panel Header */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 px-5 py-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center">
              <AiOutlineRobot className="h-4 w-4 text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Agent Activity Monitor</h3>
              <p className="text-[10px] text-gray-400 mt-0.5">
                {isProcessing ? 'Live - watching agent execution' : isSearchComplete ? 'Search complete' : 'Waiting for search to begin'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isConnected && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-green-900/40 border border-green-700/50 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                <span className="text-[10px] text-green-400 font-medium">LIVE</span>
              </span>
            )}
            <span className="text-[10px] text-gray-500 bg-gray-800 px-2 py-1 rounded-full">
              {safeEvents.length} events
            </span>
          </div>
        </div>

        {/* Agent Pipeline Status */}
        {isProcessing && (
          <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1">
            {agentStages.map((stage, i) => {
              const isActive = currentAgentLower.includes(stage.key)
              return (
                <div key={stage.key} className="flex items-center gap-2 flex-shrink-0">
                  <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-medium transition-all duration-300
                    ${isActive
                      ? 'bg-purple-900/50 border-purple-500/50 text-purple-300 shadow-lg shadow-purple-500/10'
                      : 'bg-gray-800/50 border-gray-700/50 text-gray-500'
                    }`}>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />}
                    {stage.name}
                  </div>
                  {i < agentStages.length - 1 && (
                    <span className="text-gray-600 text-[10px]">--</span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Current Thinking Spotlight */}
      {isProcessing && lastThinkingMessage && (
        <div className="px-5 py-4 bg-gradient-to-r from-purple-900/30 to-indigo-900/20 border-b border-gray-700">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 h-6 w-6 rounded-md bg-purple-500/20 border border-purple-500/30 flex items-center justify-center flex-shrink-0">
              <HiOutlineLightBulb className="h-3.5 w-3.5 text-purple-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">Agent Thinking</span>
                {activeAgentName && (
                  <span className="text-[10px] text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{activeAgentName}</span>
                )}
              </div>
              <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap">{lastThinkingMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab('thinking')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors
            ${activeTab === 'thinking'
              ? 'text-purple-400 border-b-2 border-purple-400 bg-purple-900/10'
              : 'text-gray-500 hover:text-gray-300'
            }`}
        >
          <HiOutlineLightBulb className="h-3.5 w-3.5" />
          Thinking ({safeThinking.length})
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-medium transition-colors
            ${activeTab === 'logs'
              ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-900/10'
              : 'text-gray-500 hover:text-gray-300'
            }`}
        >
          <VscDebugConsole className="h-3.5 w-3.5" />
          All Logs ({safeEvents.length})
        </button>
      </div>

      {/* Content */}
      <div ref={scrollRef} className="max-h-80 overflow-y-auto p-4 space-y-2 custom-scrollbar">
        {activeTab === 'thinking' ? (
          safeThinking.length === 0 ? (
            <div className="text-center py-10">
              <HiOutlineLightBulb className="h-8 w-8 text-gray-600 mx-auto mb-2" />
              <p className="text-xs text-gray-500">
                {isProcessing ? 'Waiting for agent reasoning...' : 'Agent thinking will appear here during search'}
              </p>
            </div>
          ) : (
            safeThinking.map((event, i) => {
              const content = event.thinking || event.message
              return (
                <div key={`t-${event.log_id}-${i}`} className="flex items-start gap-3 p-3 rounded-lg bg-gray-800/50 border border-gray-700/50 hover:border-purple-700/30 transition-colors">
                  <div className="mt-0.5 h-6 w-6 rounded-md bg-purple-500/15 flex items-center justify-center flex-shrink-0">
                    <HiOutlineLightBulb className="h-3.5 w-3.5 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {event.agent_name && (
                        <span className="text-[10px] text-purple-400 font-semibold">{event.agent_name}</span>
                      )}
                      <span className="text-[10px] text-gray-600">{formatEventTime(event.timestamp)}</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-wrap">{content}</p>
                  </div>
                </div>
              )
            })
          )
        ) : (
          safeEvents.length === 0 ? (
            <div className="text-center py-10">
              <VscDebugConsole className="h-8 w-8 text-gray-600 mx-auto mb-2" />
              <p className="text-xs text-gray-500">
                {isProcessing ? 'Waiting for events...' : 'Event logs will appear here during search'}
              </p>
            </div>
          ) : (
            safeEvents.slice(-50).map((event, i) => {
              const Icon = getEventIcon(event)
              return (
                <div
                  key={`e-${event.log_id}-${i}`}
                  className={`flex items-start gap-3 p-3 rounded-lg bg-gray-800/40 border-l-2 border border-gray-700/30 hover:bg-gray-800/60 transition-colors ${getEventBorderColor(event)}`}
                >
                  <div className="mt-0.5 h-6 w-6 rounded-md bg-gray-700/50 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-3.5 w-3.5 text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[10px] font-semibold text-gray-300">{event.feature || event.event_type}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${getEventStatusBadge(event.status)}`}>
                        {event.status}
                      </span>
                      {event.agent_name && (
                        <span className="text-[9px] text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded-full">{event.agent_name}</span>
                      )}
                    </div>
                    {event.message && (
                      <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-3">{event.message}</p>
                    )}
                    {event.tool_name && (
                      <p className="text-[10px] text-blue-400 mt-1 font-medium">Tool: {event.tool_name}</p>
                    )}
                    <span className="text-[9px] text-gray-600 mt-1 block">{formatEventTime(event.timestamp)}</span>
                  </div>
                </div>
              )
            })
          )
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-gray-700 bg-gray-800/50 flex items-center justify-between">
        <span className="text-[10px] text-gray-500">
          {isProcessing ? (
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400 animate-pulse" />
              Processing...
            </span>
          ) : 'Ready'}
        </span>
        <span className="text-[10px] text-gray-600">
          {safeThinking.length} thinking / {safeEvents.length} total events
        </span>
      </div>
    </div>
  )
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function LoadingState() {
  const platforms = [
    { name: 'Swiggy', color: 'from-orange-400 to-orange-600', dotColor: 'bg-orange-400' },
    { name: 'Zomato', color: 'from-red-400 to-red-600', dotColor: 'bg-red-400' },
    { name: 'Other Platforms', color: 'from-blue-400 to-blue-600', dotColor: 'bg-blue-400' },
  ]
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-3 px-6 py-3 bg-white rounded-full shadow-md border border-gray-100">
          <div className="h-5 w-5 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-gray-700">Searching across Swiggy, Zomato & more for maximum options...</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
        {platforms.map((p) => (
          <div key={p.name} className="relative overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            <div className={`h-1.5 bg-gradient-to-r ${p.color} animate-pulse`} />
            <div className="p-5 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <div className={`h-2.5 w-2.5 rounded-full ${p.dotColor} animate-pulse`} />
                <span className="font-semibold text-gray-800 text-sm">{p.name}</span>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-100 rounded-full animate-pulse mx-auto w-3/4" />
                <div className="h-3 bg-gray-100 rounded-full animate-pulse mx-auto w-1/2" />
                <div className="h-3 bg-gray-100 rounded-full animate-pulse mx-auto w-2/3" />
              </div>
              <p className="text-xs text-gray-400 mt-3">Crawling 15-25 dishes...</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
      <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-100 flex items-center justify-center text-orange-600">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xl font-bold text-gray-900 truncate">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  )
}

function DishCard({ dish }: { dish: Dish }) {
  const healthScore = typeof dish?.health_score === 'number' ? dish.health_score : 0
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden flex flex-col">
      <div className="p-5 flex-1 flex flex-col">
        {/* Top: Rank + Platform */}
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center justify-center h-7 w-7 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white text-xs font-bold shadow-sm">
            {dish?.rank ?? '-'}
          </span>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${getPlatformColor(dish?.platform ?? '')}`}>
            {dish?.platform ?? 'Unknown'}
          </span>
        </div>

        {/* Dish Name + Restaurant */}
        <h3 className="font-bold text-gray-900 text-base leading-tight mb-1">{dish?.dish_name ?? 'Unknown Dish'}</h3>
        <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
          <span>{dish?.restaurant_name ?? 'Unknown Restaurant'}</span>
          {dish?.restaurant_rating && (
            <>
              <span className="text-gray-300">|</span>
              <span className="flex items-center gap-0.5 text-amber-600 font-medium">
                <svg className="h-3 w-3 fill-amber-500" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                {dish.restaurant_rating}
              </span>
            </>
          )}
        </div>

        {/* Cuisine badge */}
        <div className="mb-3">
          <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full">{dish?.cuisine_type ?? 'Various'}</span>
        </div>

        {/* Nutrition Row */}
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-green-50 rounded-lg p-2 text-center border border-green-100">
            <p className="text-lg font-bold text-green-700">{dish?.protein_grams ?? 0}g</p>
            <p className="text-[10px] text-green-600 font-medium">Protein</p>
          </div>
          <div className="bg-amber-50 rounded-lg p-2 text-center border border-amber-100">
            <p className="text-lg font-bold text-amber-700">{dish?.calories ?? 0}</p>
            <p className="text-[10px] text-amber-600 font-medium">Calories</p>
          </div>
          <div className={`rounded-lg p-2 text-center border ${getHealthScoreBg(healthScore)}`}>
            <p className={`text-lg font-bold ${getHealthScoreColor(healthScore)}`}>{healthScore.toFixed(1)}</p>
            <p className="text-[10px] text-gray-600 font-medium">Health</p>
          </div>
        </div>

        {/* Health Assessment */}
        {dish?.health_assessment && (
          <p className="text-xs text-gray-500 leading-relaxed mb-4 flex-1">{dish.health_assessment}</p>
        )}

        {/* Price + Order */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          <span className="text-xl font-bold text-gray-900">
            <span className="text-sm font-normal text-gray-400 mr-0.5">&#8377;</span>
            {dish?.price_inr ?? 0}
          </span>
          {dish?.order_link && (
            <a
              href={dish.order_link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-semibold rounded-lg hover:from-orange-600 hover:to-amber-600 transition-all duration-200 shadow-sm hover:shadow"
            >
              Order Now
              <FiExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function BreakdownBar({ items, title, icon }: { items: { label: string; count: number }[]; title: string; icon: React.ReactNode }) {
  const safeItems = Array.isArray(items) ? items : []
  const maxCount = safeItems.length > 0 ? Math.max(...safeItems.map((it) => it.count), 1) : 1
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="text-orange-600">{icon}</div>
        <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
      </div>
      <div className="space-y-3">
        {safeItems.map((item, i) => (
          <div key={item.label}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium text-gray-700">{item.label}</span>
              <span className="text-gray-500">{item.count} dishes</span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${getBarColor(i)} transition-all duration-500`}
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
        {safeItems.length === 0 && <p className="text-xs text-gray-400 text-center py-2">No data</p>}
      </div>
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function Page() {
  // Form state
  const [cuisineType, setCuisineType] = useState('All')
  const [budget, setBudget] = useState(500)
  const [proteinMin, setProteinMin] = useState(30)
  const [maxCalories, setMaxCalories] = useState(500)

  // App state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<ChickenFitResponse | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [isSearchComplete, setIsSearchComplete] = useState(false)

  // Client-side filters on results
  const [sortBy, setSortBy] = useState('rank')
  const [filterPlatform, setFilterPlatform] = useState('All')
  const [filterCuisine, setFilterCuisine] = useState('All')

  // Pagination
  const [visibleCount, setVisibleCount] = useState(12)

  // Agent activity monitoring
  const agentActivity = useLyzrAgentEvents(sessionId)

  // Determine display data
  const displayData = showSampleData && !response ? SAMPLE_RESPONSE : response

  // Track whether the panel should show
  const showAgentPanel = loading || isSearchComplete || agentActivity.events.length > 0

  // Handle search
  const handleSearch = async () => {
    setLoading(true)
    setError(null)
    setResponse(null)
    setFilterPlatform('All')
    setFilterCuisine('All')
    setSortBy('rank')
    setVisibleCount(12)
    setIsSearchComplete(false)

    agentActivity.reset()
    agentActivity.setProcessing(true)

    const message = `Find healthy chicken dishes near Silk Board, Bangalore with the following preferences:
- Cuisine type: ${cuisineType}
- Maximum budget: ${budget} INR
- Minimum protein: ${proteinMin}g
- Maximum calories: ${maxCalories}
Return the MAXIMUM number of options possible. I want to see ALL qualifying dishes ranked by health score and price. Aim for 30-50+ recommendations from all platforms combined.`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      if (result?.session_id) {
        setSessionId(result.session_id)
      }

      if (result?.success) {
        const data = result?.response?.result as ChickenFitResponse | undefined
        if (data) {
          setResponse(data)
          setShowSampleData(false)
        } else {
          setError('Received an empty response from the agent. Please try again.')
        }
      } else {
        setError(result?.error ?? result?.response?.message ?? 'Failed to get results. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setIsSearchComplete(true)
      agentActivity.setProcessing(false)
    }
  }

  // Client-side sorting/filtering
  const getFilteredDishes = (): Dish[] => {
    if (!displayData) return []
    const dishes = Array.isArray(displayData?.top_recommendations) ? displayData.top_recommendations : []

    let filtered = [...dishes]

    if (filterPlatform !== 'All') {
      filtered = filtered.filter((d) => (d?.platform ?? '').toLowerCase() === filterPlatform.toLowerCase())
    }

    if (filterCuisine !== 'All') {
      filtered = filtered.filter((d) => (d?.cuisine_type ?? '').toLowerCase() === filterCuisine.toLowerCase())
    }

    switch (sortBy) {
      case 'price_asc':
        filtered.sort((a, b) => (a?.price_inr ?? 0) - (b?.price_inr ?? 0))
        break
      case 'price_desc':
        filtered.sort((a, b) => (b?.price_inr ?? 0) - (a?.price_inr ?? 0))
        break
      case 'protein_desc':
        filtered.sort((a, b) => (b?.protein_grams ?? 0) - (a?.protein_grams ?? 0))
        break
      case 'health_desc':
        filtered.sort((a, b) => (b?.health_score ?? 0) - (a?.health_score ?? 0))
        break
      default:
        filtered.sort((a, b) => (a?.rank ?? 999) - (b?.rank ?? 999))
    }

    return filtered
  }

  const filteredDishes = getFilteredDishes()
  const visibleDishes = filteredDishes.slice(0, visibleCount)
  const hasMore = filteredDishes.length > visibleCount
  const byCuisine = displayData && Array.isArray(displayData?.by_cuisine) ? displayData.by_cuisine : []
  const byPlatform = displayData && Array.isArray(displayData?.by_platform) ? displayData.by_platform : []

  // Available cuisine options from data for filtering
  const availableCuisines = ['All', ...byCuisine.map((c) => c?.cuisine).filter(Boolean)]
  const availablePlatforms = ['All', ...byPlatform.map((p) => p?.platform).filter(Boolean)]

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/50 via-white to-gray-50">
      {/* Hero / Header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-orange-600 via-amber-500 to-orange-400">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 h-32 w-32 rounded-full bg-white" />
          <div className="absolute bottom-5 right-20 h-48 w-48 rounded-full bg-white" />
          <div className="absolute top-20 right-1/3 h-20 w-20 rounded-full bg-white" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-10 sm:py-14">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <GiChickenLeg className="h-6 w-6 text-white" />
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">ChickenFit</h1>
              </div>
              <p className="text-orange-100 text-sm sm:text-base font-medium">Find Healthy Chicken Near Silk Board</p>
              <div className="flex items-center gap-1.5 mt-2 text-white/80 text-xs">
                <FiMapPin className="h-3.5 w-3.5" />
                <span>Silk Board, Bangalore</span>
              </div>
            </div>

            {/* Sample Data Toggle */}
            <div className="flex items-center gap-3">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={showSampleData}
                  onChange={() => setShowSampleData(!showSampleData)}
                />
                <div className="w-9 h-5 bg-white/30 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-white/50" />
                <span className="ml-2 text-xs font-medium text-white/90">Sample Data</span>
              </label>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        {/* Search / Preferences Form */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg -mt-8 relative z-10 p-5 sm:p-6 mb-8">
          <div className="flex items-center gap-2 mb-5">
            <FiFilter className="h-4 w-4 text-orange-600" />
            <h2 className="font-semibold text-gray-800 text-sm">Search Preferences</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            {/* Cuisine Type */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Cuisine Type</label>
              <div className="relative">
                <select
                  value={cuisineType}
                  onChange={(e) => setCuisineType(e.target.value)}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 transition-colors pr-8"
                >
                  {CUISINE_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Budget (INR): <span className="text-orange-600 font-bold">{budget}</span>
              </label>
              <input
                type="range"
                min={100}
                max={800}
                step={50}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                <span>100</span>
                <span>800</span>
              </div>
            </div>

            {/* Minimum Protein */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Min Protein (g): <span className="text-green-600 font-bold">{proteinMin}g</span>
              </label>
              <input
                type="range"
                min={20}
                max={60}
                step={5}
                value={proteinMin}
                onChange={(e) => setProteinMin(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-500"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                <span>20g</span>
                <span>60g</span>
              </div>
            </div>

            {/* Max Calories */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">
                Max Calories: <span className="text-amber-600 font-bold">{maxCalories}</span>
              </label>
              <input
                type="range"
                min={200}
                max={800}
                step={50}
                value={maxCalories}
                onChange={(e) => setMaxCalories(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                <span>200</span>
                <span>800</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleSearch}
            disabled={loading}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold rounded-xl text-sm shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <FiSearch className="h-4 w-4" />
                <span>Find Healthy Chicken</span>
              </>
            )}
          </button>
        </div>

        {/* Agent Thinking & Logs Panel — Always Visible During/After Search */}
        {showAgentPanel && (
          <div className="mb-8">
            <AgentThinkingPanel
              events={agentActivity.events}
              thinkingEvents={agentActivity.thinkingEvents}
              lastThinkingMessage={agentActivity.lastThinkingMessage}
              activeAgentName={agentActivity.activeAgentName}
              isConnected={agentActivity.isConnected}
              isProcessing={loading}
              isSearchComplete={isSearchComplete}
            />
          </div>
        )}

        {/* Loading State */}
        {loading && <LoadingState />}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-8">
            <div className="flex items-start gap-3">
              <FiAlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-800 text-sm mb-1">Search Failed</h3>
                <p className="text-sm text-red-600">{error}</p>
              </div>
              <button
                onClick={handleSearch}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-medium rounded-lg transition-colors"
              >
                <FiRefreshCw className="h-3 w-3" />
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Empty state (no data, no loading, no error, sample off) */}
        {!displayData && !loading && !error && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-orange-50 border border-orange-100 mb-4">
              <GiChickenLeg className="h-8 w-8 text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Ready to find healthy chicken?</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto mb-4">
              Set your preferences above and hit &quot;Find Healthy Chicken&quot; to discover top-rated, protein-packed chicken dishes near Silk Board.
            </p>
            <p className="text-xs text-gray-400">Or toggle &quot;Sample Data&quot; in the header to preview the interface.</p>
          </div>
        )}

        {/* Results */}
        {displayData && !loading && (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Total Dishes Found"
                value={displayData?.total_dishes_found ?? 0}
                icon={<BiDish className="h-5 w-5" />}
              />
              <StatCard
                label="Passed Health Filter"
                value={displayData?.dishes_passing_filter ?? 0}
                icon={<FiCheck className="h-5 w-5" />}
              />
              <StatCard
                label="Health Criteria"
                value={displayData?.health_filter_criteria ?? 'N/A'}
                icon={<MdHealthAndSafety className="h-5 w-5" />}
              />
            </div>

            {/* Summary Text */}
            {displayData?.summary && (
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 rounded-xl p-5">
                <p className="text-sm text-gray-700 leading-relaxed">{displayData.summary}</p>
              </div>
            )}

            {/* Filter / Sort Controls */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-600">
                  <MdOutlineSort className="h-4 w-4" />
                  <span>Sort & Filter</span>
                </div>
                <div className="flex flex-wrap gap-3 flex-1">
                  {/* Sort */}
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 pr-7"
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400 pointer-events-none" />
                  </div>

                  {/* Platform Filter */}
                  <div className="relative">
                    <select
                      value={filterPlatform}
                      onChange={(e) => setFilterPlatform(e.target.value)}
                      className="appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 pr-7"
                    >
                      {availablePlatforms.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                    <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400 pointer-events-none" />
                  </div>

                  {/* Cuisine Filter */}
                  <div className="relative">
                    <select
                      value={filterCuisine}
                      onChange={(e) => setFilterCuisine(e.target.value)}
                      className="appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-400 pr-7"
                    >
                      {availableCuisines.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                <span className="text-xs text-gray-400">{filteredDishes.length} results</span>
              </div>
            </div>

            {/* Dish Cards Grid */}
            {visibleDishes.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleDishes.map((dish, idx) => (
                    <DishCard key={`${dish?.dish_name ?? 'dish'}-${idx}`} dish={dish} />
                  ))}
                </div>
                {/* Load More */}
                {hasMore && (
                  <div className="text-center pt-2">
                    <button
                      onClick={() => setVisibleCount((prev) => prev + 12)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors shadow-sm"
                    >
                      <FiChevronDown className="h-4 w-4" />
                      Load More ({filteredDishes.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                <FiX className="h-8 w-8 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500 mb-1">No dishes found matching your criteria.</p>
                <p className="text-xs text-gray-400">Try adjusting your filters above.</p>
              </div>
            )}

            {/* Breakdown Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <BreakdownBar
                title="By Cuisine"
                icon={<BiDish className="h-4 w-4" />}
                items={byCuisine.map((c) => ({ label: c?.cuisine ?? 'Unknown', count: c?.count ?? 0 }))}
              />
              <BreakdownBar
                title="By Platform"
                icon={<IoFlameOutline className="h-4 w-4" />}
                items={byPlatform.map((p) => ({ label: p?.platform ?? 'Unknown', count: p?.count ?? 0 }))}
              />
            </div>
          </div>
        )}

        {/* Agent Info Section */}
        <div className="mt-10 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              <h3 className="font-semibold text-gray-800 text-xs uppercase tracking-wider">Agents Powering ChickenFit</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { name: 'ChickenFit Manager', purpose: 'Coordinates sub-agents, aggregates & ranks results', id: AGENT_ID, isManager: true },
                { name: 'Swiggy Crawler', purpose: 'Searches Swiggy for 15-25 chicken dishes', id: 'sub-swiggy', isManager: false },
                { name: 'Zomato Crawler', purpose: 'Searches Zomato for 15-25 chicken dishes', id: 'sub-zomato', isManager: false },
                { name: 'Other Platforms', purpose: 'Searches EatFit, FreshMenu, Faasos & more', id: 'sub-other', isManager: false },
              ].map((agent) => (
                <div key={agent.id} className="flex items-start gap-2.5 p-3 rounded-lg bg-gray-50 border border-gray-100">
                  <div className={`h-2 w-2 rounded-full mt-1.5 flex-shrink-0 ${loading && agent.isManager ? 'bg-orange-500 animate-pulse' : 'bg-gray-300'}`} />
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{agent.name}</p>
                    <p className="text-[10px] text-gray-500 leading-relaxed">{agent.purpose}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-4 text-center">
        <p className="text-xs text-gray-400">ChickenFit - Healthy Chicken Dish Finder | Powered by Lyzr Agent Studio</p>
      </footer>

      {/* Custom scrollbar styles for the dark panel */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #374151;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #4b5563;
        }
      `}</style>
    </div>
  )
}
