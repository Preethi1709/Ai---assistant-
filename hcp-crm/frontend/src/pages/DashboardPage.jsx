import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchInteractions } from '../store/interactionSlice'
import { fetchHCPs } from '../store/hcpSlice'
import { MdPeople, MdEventNote, MdAddBox, MdTrendingUp } from 'react-icons/md'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { list: interactions, loading } = useSelector((s) => s.interaction)
  const { list: hcps } = useSelector((s) => s.hcp)

  useEffect(() => {
    dispatch(fetchInteractions({ limit: 50 }))
    dispatch(fetchHCPs())
  }, [dispatch])

  const totalInteractions = interactions.length
  const followUps = interactions.filter((i) => i.follow_up_required).length
  const aiLogged = interactions.filter((i) => i.ai_extracted).length
  const recent = interactions.slice(0, 5)

  const sentimentCounts = {
    Positive: interactions.filter((i) => i.sentiment === 'Positive').length,
    Neutral: interactions.filter((i) => i.sentiment === 'Neutral').length,
    Negative: interactions.filter((i) => i.sentiment === 'Negative').length,
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Dashboard</h1>
      <p className={styles.subtitle}>Overview of your HCP engagement activity</p>

      {/* Stats */}
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <MdPeople className={styles.statIcon} style={{ color: '#1a56db' }} />
          <div>
            <div className={styles.statValue}>{hcps.length}</div>
            <div className={styles.statLabel}>Total HCPs</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <MdEventNote className={styles.statIcon} style={{ color: '#0ea5e9' }} />
          <div>
            <div className={styles.statValue}>{totalInteractions}</div>
            <div className={styles.statLabel}>Interactions</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <MdTrendingUp className={styles.statIcon} style={{ color: '#16a34a' }} />
          <div>
            <div className={styles.statValue}>{followUps}</div>
            <div className={styles.statLabel}>Follow-ups Due</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <span className={styles.aiStatIcon}>AI</span>
          <div>
            <div className={styles.statValue}>{aiLogged}</div>
            <div className={styles.statLabel}>AI-Logged</div>
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Recent interactions */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Recent Interactions</h2>
            <button className={styles.viewAll} onClick={() => navigate('/interactions')}>
              View all
            </button>
          </div>
          {loading ? (
            <p className={styles.empty}>Loading…</p>
          ) : recent.length === 0 ? (
            <p className={styles.empty}>No interactions yet.</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>HCP</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Sentiment</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((i) => (
                  <tr key={i._id || i.id}>
                    <td>{i.hcp_name || '—'}</td>
                    <td><span className={styles.typeBadge}>{i.interaction_type}</span></td>
                    <td>{i.date}</td>
                    <td>
                      <span className={`${styles.sentiment} ${styles[`sent${i.sentiment}`]}`}>
                        {i.sentiment || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Sentiment breakdown */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>Sentiment Breakdown</h2>
          </div>
          <div className={styles.sentimentBars}>
            {Object.entries(sentimentCounts).map(([key, val]) => (
              <div key={key} className={styles.barRow}>
                <span className={styles.barLabel}>{key}</span>
                <div className={styles.barTrack}>
                  <div
                    className={`${styles.barFill} ${styles[`bar${key}`]}`}
                    style={{
                      width: totalInteractions
                        ? `${Math.round((val / totalInteractions) * 100)}%`
                        : '0%',
                    }}
                  />
                </div>
                <span className={styles.barCount}>{val}</span>
              </div>
            ))}
          </div>

          {/* Quick action */}
          <button
            className={styles.ctaBtn}
            onClick={() => navigate('/log-interaction')}
          >
            <MdAddBox style={{ fontSize: 18 }} />
            Log New Interaction
          </button>
        </div>
      </div>
    </div>
  )
}
