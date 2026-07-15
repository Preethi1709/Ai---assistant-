import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  fetchInteractions,
  deleteInteraction,
  setFormData,
  setEditingId,
} from '../store/interactionSlice'
import { MdEdit, MdDelete, MdFilterList, MdAdd } from 'react-icons/md'
import styles from './InteractionsListPage.module.css'

const SENTIMENT_STYLES = {
  Positive: styles.sentPositive,
  Neutral: styles.sentNeutral,
  Negative: styles.sentNegative,
}

export default function InteractionsListPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { list, loading } = useSelector((s) => s.interaction)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    dispatch(fetchInteractions({ limit: 100 }))
  }, [dispatch])

  const filtered = filter
    ? list.filter(
        (i) =>
          (i.hcp_name || '').toLowerCase().includes(filter.toLowerCase()) ||
          (i.interaction_type || '').toLowerCase().includes(filter.toLowerCase()) ||
          (i.rep_name || '').toLowerCase().includes(filter.toLowerCase())
      )
    : list

  const handleEdit = (interaction) => {
    const id = interaction._id || interaction.id
    dispatch(setEditingId(id))
    dispatch(
      setFormData({
        hcp_id: interaction.hcp_id || '',
        hcp_name: interaction.hcp_name || '',
        rep_name: interaction.rep_name || '',
        interaction_type: interaction.interaction_type || '',
        date: interaction.date || '',
        time: interaction.time || '',
        location: interaction.location || '',
        products_discussed: interaction.products_discussed || [],
        outcomes: interaction.outcomes || '',
        follow_up_required: interaction.follow_up_required || false,
        follow_up_date: interaction.follow_up_date || '',
        notes: interaction.notes || '',
        sentiment: interaction.sentiment || '',
        ai_summary: interaction.ai_summary || '',
        ai_extracted: false,
      })
    )
    navigate('/log-interaction')
  }

  const handleDelete = (id) => {
    if (window.confirm('Delete this interaction?')) {
      dispatch(deleteInteraction(id))
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Interactions</h1>
          <p className={styles.subtitle}>{filtered.length} logged interactions</p>
        </div>
        <button className={styles.addBtn} onClick={() => navigate('/log-interaction')}>
          <MdAdd /> Log New
        </button>
      </div>

      <div className={styles.filterRow}>
        <MdFilterList className={styles.filterIcon} />
        <input
          className={styles.filterInput}
          placeholder="Filter by HCP, type, or rep…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      {loading ? (
        <p className={styles.loading}>Loading…</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>HCP</th>
                <th>Type</th>
                <th>Date</th>
                <th>Rep</th>
                <th>Products</th>
                <th>Sentiment</th>
                <th>Follow-up</th>
                <th>Source</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((i) => {
                const id = i._id || i.id
                return (
                  <tr key={id}>
                    <td className={styles.hcpCell}>{i.hcp_name || '—'}</td>
                    <td>
                      <span className={styles.typeBadge}>{i.interaction_type}</span>
                    </td>
                    <td>{i.date}</td>
                    <td>{i.rep_name}</td>
                    <td className={styles.products}>
                      {(i.products_discussed || []).join(', ') || '—'}
                    </td>
                    <td>
                      {i.sentiment ? (
                        <span className={`${styles.sentiment} ${SENTIMENT_STYLES[i.sentiment]}`}>
                          {i.sentiment}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      {i.follow_up_required ? (
                        <span className={styles.followUp}>
                          {i.follow_up_date || 'Yes'}
                        </span>
                      ) : (
                        <span className={styles.noFollowUp}>No</span>
                      )}
                    </td>
                    <td>
                      {i.ai_extracted ? (
                        <span className={styles.aiBadge}>AI</span>
                      ) : (
                        <span className={styles.formBadge}>Form</span>
                      )}
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <button
                          className={styles.editBtn}
                          onClick={() => handleEdit(i)}
                          title="Edit"
                          aria-label={`Edit interaction with ${i.hcp_name}`}
                        >
                          <MdEdit />
                        </button>
                        <button
                          className={styles.deleteBtn}
                          onClick={() => handleDelete(id)}
                          title="Delete"
                          aria-label={`Delete interaction with ${i.hcp_name}`}
                        >
                          <MdDelete />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className={styles.empty}>
                    No interactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
