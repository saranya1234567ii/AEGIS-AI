import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, Send, Sparkles, Trash2, X } from 'lucide-react'
import api from '../api/client'

const SUGGESTIONS = [
  'What are the current active alerts and monitored stations?',
  'Explain how Flood risk scores are calculated in AEGIS AI.',
  'What should I do during a Cyclone or Extreme Rainfall warning?',
  'How does AEGIS AI assess Earthquake seismic hazard?',
]

export default function AegisAssistant() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am **AEGIS Intelligence Assistant**. Ask me about active disaster alerts, AI risk predictions, live weather telemetry, evacuation guidance, or how to use AEGIS AI.',
    },
  ])
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading, open])

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim()
    if (!text || loading) return

    const nextMessages = [...messages, { role: 'user', content: text }]
    setMessages(nextMessages)
    if (!textOverride) setInput('')
    setLoading(true)

    try {
      const history = nextMessages.slice(-6).map((m) => ({ role: m.role, content: m.content }))
      const { data } = await api.post('/assistant/chat', { message: text, history })
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply || 'No response received.' }])
    } catch (err) {
      const errMsg =
        err.response?.data?.error ||
        'Unable to reach AEGIS Intelligence Assistant right now. For urgent emergencies, call 112 / 1070 / 108.'
      setMessages((prev) => [...prev, { role: 'assistant', content: errMsg }])
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: 'Chat cleared. How can I assist you with disaster monitoring, risk assessments, or preparedness?',
      },
    ])
  }

  return (
    <>
      {/* Floating Launcher */}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Open AEGIS Intelligence Assistant"
        className="fixed bottom-5 right-5 z-[1050] px-4 py-3 rounded-full btn-gold flex items-center gap-2 shadow-xl"
      >
        <Sparkles className="w-4 h-4" />
        <span className="text-xs font-bold hidden sm:inline">AEGIS Assistant</span>
      </button>

      {/* Chat Drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-20 right-4 sm:right-5 z-[1060] w-[calc(100vw-2rem)] sm:w-[400px] h-[520px] max-h-[75vh] surface-panel rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-[#362761] bg-slate-50 dark:bg-[#170f2e] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#facc15] to-[#eab308] flex items-center justify-center">
                  <Bot className="w-4 h-4 text-[#140d26]" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">AEGIS Intelligence Assistant</h3>
                  <p className="text-[10px] text-slate-500 dark:text-[#b8aed2]">Grounded in live AEGIS telemetry</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  title="Clear chat"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-[#facc15]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  title="Close"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#facc15] text-[#140d26] font-medium'
                        : 'bg-slate-100 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761] text-slate-800 dark:text-[#faf8ff]'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#140d26] border border-slate-200 dark:border-[#362761] text-slate-500 dark:text-[#b8aed2] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#facc15] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#facc15] animate-bounce [animation-delay:120ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#facc15] animate-bounce [animation-delay:240ms]" />
                  </div>
                </div>
              )}

              {messages.length === 1 && !loading && (
                <div className="pt-2 space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#b8aed2]">Suggested Questions</p>
                  {SUGGESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#231842] border border-slate-200 dark:border-[#3a2a68] hover:border-[#facc15]/50 text-[11px] transition"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage()
              }}
              className="p-3 border-t border-slate-200 dark:border-[#362761] bg-slate-50 dark:bg-[#170f2e] space-y-1.5"
            >
              <div className="flex gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={1000}
                  placeholder="Ask about flood risk, alerts, weather..."
                  className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-[#110b22] border border-slate-300 dark:border-[#362761] text-xs focus:outline-none focus:border-[#facc15]"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="px-3 py-2 rounded-lg btn-gold disabled:opacity-50"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-[#8f84ad] text-center">
                AI decision support only. For real emergencies call 112 / 1070 / 108.
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
