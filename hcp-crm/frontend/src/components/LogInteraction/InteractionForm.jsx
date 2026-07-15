import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  setFormField,
  resetForm,
  createInteraction,
  updateInteraction,
  clearMessages,
} from '../../store/interactionSlice'
import styles from './InteractionForm.module.css'

const INTERACTION_TYPES = ['Visit', 'Call', 'Email', 'Conference']
const SENTIMENTS = ['Positive', 'Neutral', 'Negative']
const PRODUCTS = [
  'CardioMax 10mg',
  'HeartGuard Plus',
  'OncoPro 5mg',
  'NeuroClear',
  'DiabShield',
  'RheumReliever',
  'EndoBalance',
]

export default function InteractionForm() {
  const dispatch = useDispatch()
  const { formData, submitLoading, error, success, editingId } = useSelector(
    (s) => s.interaction
  )
  const { list: hcps } = useSelector((s) => s.hcp)

  // Auto-fill hcp_name when hcp_id changes
  useEffect(() => {
    if (formData.hcp_id && hcps.length) {
      const found = hcps.find(
        (h) => (h._id || h.id) === formData.hcp_id
      )
      if (found && found.name !== formData.hcp_name) {
        dispatch(setFormField({ field: 'hcp_name', value: found.name }))
      }
    }
  }, [formData.hcp_id, hcps, dispatch])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    dispatch(setFormField({ field: name, value: type === 'checkbox' ? checked : value }))
  }

  const handleProductToggle = (product) => {
    const current = formData.products_discussed || []
    const updated = current.includes(product)
      ? current.filter((p) => p !== product)
      : [...current, product]
    dispatch(setFormField({ field: 'products_discussed', value: updated }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...formData,
      products_discussed: formData.products_discussed || [],
    }
    if (editingId) {
      dispatch(updateInteraction({ id: editingId, data: payload }))
    } else {
      dispatch(createInteraction(payload))
    }
  }

  const handleReset = () => {
    dispatch(resetForm())
    dispatch(clearMessages())
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {/* Success / Error banners */}
      {success && (
        <div className={`${styles.banner} ${styles.bannerSuccess}`} role="alert">
          ✓ {success}
        </div>
      )}
      {error && (
        <div className={`${styles.banner} ${styles.bannerError}`} role="alert">
          ✕ {error}
        </div>
      )}

      {formData.ai_extracted && (
        <div className={`${styles.banner} ${styles.bannerAI}`} role="status">
          ✦ Fields pre-filled by AI assistant — review before submitting.
        </div>
      )}

      <div className={styles.scrollArea}>
        {/* HCP */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="hcp_id">
            Healthcare Professional <span className={styles.required}>*</span>
          </label>
          <select
            id="hcp_id"
            name="hcp_id"
            className={styles.select}
            value={formData.hcp_id}
            onChange={handleChange}
            required
          >
            <option value="">Select HCP…</option>
            {hcps.map((h) => (
              <option key={h._id || h.id} value={h._id || h.id}>
                {h.name} — {h.specialty}
              </option>
            ))}
          </select>
        </div>

        {/* Rep Name */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="rep_name">
            Representative Name <span className={styles.required}>*</span>
          </label>
          <input
            id="rep_name"
            name="rep_name"
            type="text"
            className={styles.input}
            placeholder="Your name"
            value={formData.rep_name}
            onChange={handleChange}
            required
          />
        </div>

        {/* Interaction Type */}
        <div className={styles.field}>
          <label className={styles.label}>
            Interaction Type <span className={styles.required}>*</span>
          </label>
          <div className={styles.radioGroup}>
            {INTERACTION_TYPES.map((t) => (
              <label key={t} className={styles.radioLabel}>
                <input
                  type="radio"
                  name="interaction_type"
                  value={t}
                  checked={formData.interaction_type === t}
                  onChange={handleChange}
                />
                {t}
              </label>
            ))}
          </div>
        </div>

        {/* Date + Time */}
        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="date">
              Date <span className={styles.required}>*</span>
            </label>
            <input
              id="date"
              name="date"
              type="date"
              className={styles.input}
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="time">Time</label>
            <input
              id="time"
              name="time"
              type="time"
              className={styles.input}
              value={formData.time}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Location */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="location">Location</label>
          <input
            id="location"
            name="location"
            type="text"
            className={styles.input}
            placeholder="Clinic, hospital, phone, etc."
            value={formData.location}
            onChange={handleChange}
          />
        </div>

        {/* Products */}
        <div className={styles.field}>
          <label className={styles.label}>Products Discussed</label>
          <div className={styles.chipGroup}>
            {PRODUCTS.map((p) => (
              <button
                key={p}
                type="button"
                className={`${styles.chip} ${
                  (formData.products_discussed || []).includes(p) ? styles.chipActive : ''
                }`}
                onClick={() => handleProductToggle(p)}
                aria-pressed={(formData.products_discussed || []).includes(p)}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Outcomes */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="outcomes">Outcomes</label>
          <textarea
            id="outcomes"
            name="outcomes"
            className={styles.textarea}
            placeholder="What was the result of this interaction?"
            rows={2}
            value={formData.outcomes}
            onChange={handleChange}
          />
        </div>

        {/* Sentiment */}
        <div className={styles.field}>
          <label className={styles.label}>Sentiment</label>
          <div className={styles.radioGroup}>
            {SENTIMENTS.map((s) => (
              <label key={s} className={`${styles.radioLabel} ${styles[`sentiment${s}`]}`}>
                <input
                  type="radio"
                  name="sentiment"
                  value={s}
                  checked={formData.sentiment === s}
                  onChange={handleChange}
                />
                {s}
              </label>
            ))}
          </div>
        </div>

        {/* Follow-up */}
        <div className={styles.field}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              name="follow_up_required"
              checked={formData.follow_up_required}
              onChange={handleChange}
            />
            Follow-up required
          </label>
        </div>

        {formData.follow_up_required && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="follow_up_date">Follow-up Date</label>
            <input
              id="follow_up_date"
              name="follow_up_date"
              type="date"
              className={styles.input}
              value={formData.follow_up_date}
              onChange={handleChange}
            />
          </div>
        )}

        {/* Notes */}
        <div className={styles.field}>
          <label className={styles.label} htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            className={styles.textarea}
            placeholder="Additional observations, samples given, materials left, etc."
            rows={3}
            value={formData.notes}
            onChange={handleChange}
          />
        </div>

        {/* AI Summary (read-only if AI-filled) */}
        {formData.ai_summary && (
          <div className={styles.field}>
            <label className={styles.label} htmlFor="ai_summary">
              AI Summary <span className={styles.aiBadgeInline}>AI</span>
            </label>
            <textarea
              id="ai_summary"
              name="ai_summary"
              className={`${styles.textarea} ${styles.aiField}`}
              rows={3}
              value={formData.ai_summary}
              onChange={handleChange}
            />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.btnSecondary}
          onClick={handleReset}
          disabled={submitLoading}
        >
          Reset
        </button>
        <button
          type="submit"
          className={styles.btnPrimary}
          disabled={submitLoading}
        >
          {submitLoading
            ? 'Saving…'
            : editingId
            ? 'Update Interaction'
            : 'Log Interaction'}
        </button>
      </div>
    </form>
  )
}
