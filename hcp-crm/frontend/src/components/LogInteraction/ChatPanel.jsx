import React, { useRef, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { MdSend, MdRefresh, MdSmartToy } from 'react-icons/md'
import { sendChatMessage, addUserMessage, clearChat } from '../../store/chatSlice'
import styles from './ChatPanel.module.css'

const SUGGESTED_PROMPTS = [
  "I just visited Dr. Sarah Mitchell at St. Mary's and discussed CardioMax.",
  "Log a phone call with Dr. James Patel about OncoPro 5mg dosing.",
  "Schedule a follow-up with Dr. Linda Chen for next Monday.",
  "Update the last interaction to say the sentiment was Positive.",
  "Summarise my recent interactions with Dr. Robert Kim.",
]

export default function ChatPanel() {
  const dispatch = useDispatch()
  const { messages, loading, sessionId, lastAction } = useSelector((s) => s.chat)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text) => {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    dispatch(addUserMessage(trimmed))
    setInput('')

    const history = messages.map((m) => ({ role: m.role, content: m.content }))
    dispatch(sendChatMessage({ sessionId, message: trimmed, history }))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const handleSuggestion = (prompt) => {
    setInput(prompt)
    inputRef.current?.focus()
  }

  return (
    <div className={styles.panel}>
      {/* Messages */}
      <div className={styles.messages} role="log" aria-live="polite">
        {messages.length === 0 && (
          <div className={styles.welcome}>
            <MdSmartToy className={styles.welcomeIcon} />
            <p className={styles.welcomeTitle}>AI Interaction Assistant</p>
            <p className={styles.welcomeText}>
              Describe your HCP interaction in natural language and I'll extract
              the details and log it for you.
            </p>
            <div className={styles.suggestions}>
              {SUGGESTED_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  className={styles.suggestionBtn}
                  onClick={() => handleSuggestion(p)}
                  type="button"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`${styles.bubble} ${
              msg.role === 'user' ? styles.userBubble : styles.assistantBubble
            }`}
          >
            {msg.role === 'assistant' && (
              <div className={styles.avatarRow}>
                <span className={styles.avatar}>
                  <MdSmartToy />
                </span>
                <span className={styles.senderName}>AI Assistant</span>
              </div>
            )}
            <p className={styles.bubbleText}>{msg.content}</p>
          </div>
        ))}

        {loading && (
          <div className={`${styles.bubble} ${styles.assistantBubble}`}>
            <div className={styles.avatarRow}>
              <span className={styles.avatar}><MdSmartToy /></span>
              <span className={styles.senderName}>AI Assistant</span>
            </div>
            <div className={styles.typing}>
              <span /><span /><span />
            </div>
          </div>
        )}

        {/* Action confirmation badge */}
        {lastAction && !loading && (
          <div className={styles.actionBadge} role="status">
            {lastAction === 'log_interaction' && '✓ Interaction logged — form has been updated'}
            {lastAction === 'edit_interaction' && '✓ Interaction updated — form has been updated'}
            {lastAction === 'schedule_follow_up' && '✓ Follow-up scheduled'}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className={styles.inputArea}>
        <textarea
          ref={inputRef}
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe the interaction (e.g. 'I visited Dr. Smith on Monday and discussed NeuroClear…')"
          rows={2}
          disabled={loading}
          aria-label="Chat input"
        />
        <div className={styles.inputActions}>
          <button
            className={styles.clearBtn}
            onClick={() => dispatch(clearChat())}
            title="Clear conversation"
            type="button"
            aria-label="Clear chat"
          >
            <MdRefresh />
          </button>
          <button
            className={styles.sendBtn}
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            type="button"
            aria-label="Send message"
          >
            <MdSend />
            {loading ? 'Thinking…' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}
