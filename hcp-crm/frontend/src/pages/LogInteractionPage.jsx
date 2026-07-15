import React, { useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchHCPs } from '../store/hcpSlice'
import {
  setFormData,
  resetForm,
  setEditingId,
  clearMessages,
  createInteraction,
  updateInteraction,
} from '../store/interactionSlice'
import InteractionForm from '../components/LogInteraction/InteractionForm'
import ChatPanel from '../components/LogInteraction/ChatPanel'
import styles from './LogInteractionPage.module.css'

export default function LogInteractionPage() {
  const dispatch = useDispatch()
  const { lastExtracted, lastAction } = useSelector((s) => s.chat)

  useEffect(() => {
    dispatch(fetchHCPs())
    dispatch(resetForm())
  }, [dispatch])

  // When AI extracts fields → push into form
  useEffect(() => {
    if (lastExtracted && (lastAction === 'log_interaction' || lastAction === 'edit_interaction')) {
      const mapped = {}
      if (lastExtracted.hcp_id) mapped.hcp_id = lastExtracted.hcp_id
      if (lastExtracted.hcp_name) mapped.hcp_name = lastExtracted.hcp_name
      if (lastExtracted.rep_name) mapped.rep_name = lastExtracted.rep_name
      if (lastExtracted.interaction_type) mapped.interaction_type = lastExtracted.interaction_type
      if (lastExtracted.date) mapped.date = lastExtracted.date
      if (lastExtracted.location) mapped.location = lastExtracted.location
      if (lastExtracted.outcomes) mapped.outcomes = lastExtracted.outcomes
      if (lastExtracted.notes) mapped.notes = lastExtracted.notes
      if (lastExtracted.sentiment) mapped.sentiment = lastExtracted.sentiment
      if (lastExtracted.ai_summary) mapped.ai_summary = lastExtracted.ai_summary
      if (lastExtracted.follow_up_required !== undefined)
        mapped.follow_up_required = lastExtracted.follow_up_required
      if (lastExtracted.follow_up_date) mapped.follow_up_date = lastExtracted.follow_up_date
      if (lastExtracted.products_discussed) {
        const raw = lastExtracted.products_discussed
        mapped.products_discussed = typeof raw === 'string'
          ? raw.split(',').map((s) => s.trim()).filter(Boolean)
          : raw
      }
      if (Object.keys(mapped).length > 0) {
        mapped.ai_extracted = true
        dispatch(setFormData(mapped))
      }
    }
  }, [lastExtracted, lastAction, dispatch])

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>Log Interaction</h1>
          <p className={styles.subtitle}>
            Complete the form manually, or use the AI assistant to log details conversationally.
          </p>
        </div>
      </header>

      <div className={styles.splitPanel}>
        {/* Left: Structured Form */}
        <section className={styles.formPanel}>
          <div className={styles.panelHeader}>
            <span className={styles.panelBadge}>Form</span>
            <h2 className={styles.panelTitle}>Structured Entry</h2>
          </div>
          <InteractionForm />
        </section>

        {/* Divider */}
        <div className={styles.divider}>
          <span className={styles.dividerLabel}>or</span>
        </div>

        {/* Right: Chat */}
        <section className={styles.chatPanelWrapper}>
          <div className={styles.panelHeader}>
            <span className={`${styles.panelBadge} ${styles.aiBadge}`}>AI</span>
            <h2 className={styles.panelTitle}>AI Assistant</h2>
          </div>
          <ChatPanel />
        </section>
      </div>
    </div>
  )
}
