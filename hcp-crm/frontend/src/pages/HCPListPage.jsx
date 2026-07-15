import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchHCPs, createHCP } from '../store/hcpSlice'
import { MdSearch, MdAdd, MdPerson } from 'react-icons/md'
import styles from './HCPListPage.module.css'

const TIERS = { A: '#1a56db', B: '#0ea5e9', C: '#9ca3af' }

const EMPTY_HCP = {
  name: '', specialty: '', institution: '', email: '', phone: '', npi_number: '', territory: '', tier: 'B',
}

export default function HCPListPage() {
  const dispatch = useDispatch()
  const { list, loading } = useSelector((s) => s.hcp)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_HCP)

  useEffect(() => {
    dispatch(fetchHCPs(search))
  }, [search, dispatch])

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    await dispatch(createHCP(form))
    dispatch(fetchHCPs(''))
    setShowForm(false)
    setForm(EMPTY_HCP)
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Healthcare Professionals</h1>
          <p className={styles.subtitle}>{list.length} HCPs in your territory</p>
        </div>
        <button className={styles.addBtn} onClick={() => setShowForm(true)}>
          <MdAdd /> Add HCP
        </button>
      </div>

      {/* Search */}
      <div className={styles.searchRow}>
        <div className={styles.searchBox}>
          <MdSearch className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search by name or specialty…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Add HCP Form */}
      {showForm && (
        <div className={styles.formCard}>
          <h3 className={styles.formTitle}>Add New HCP</h3>
          <form className={styles.grid2} onSubmit={handleSubmit}>
            {[
              { name: 'name', label: 'Full Name', required: true },
              { name: 'specialty', label: 'Specialty', required: true },
              { name: 'institution', label: 'Institution', required: true },
              { name: 'email', label: 'Email' },
              { name: 'phone', label: 'Phone' },
              { name: 'npi_number', label: 'NPI Number' },
              { name: 'territory', label: 'Territory' },
            ].map(({ name, label, required }) => (
              <div key={name} className={styles.field}>
                <label className={styles.label}>{label}{required && ' *'}</label>
                <input
                  name={name}
                  className={styles.input}
                  value={form[name]}
                  onChange={handleChange}
                  required={required}
                />
              </div>
            ))}
            <div className={styles.field}>
              <label className={styles.label}>Tier</label>
              <select name="tier" className={styles.input} value={form.tier} onChange={handleChange}>
                <option value="A">A – High Priority</option>
                <option value="B">B – Medium Priority</option>
                <option value="C">C – Low Priority</option>
              </select>
            </div>
            <div className={`${styles.formActions} ${styles.spanFull}`}>
              <button type="button" className={styles.cancelBtn} onClick={() => setShowForm(false)}>
                Cancel
              </button>
              <button type="submit" className={styles.saveBtn}>Save HCP</button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <p className={styles.loading}>Loading HCPs…</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Specialty</th>
                <th>Institution</th>
                <th>Territory</th>
                <th>Tier</th>
                <th>NPI</th>
              </tr>
            </thead>
            <tbody>
              {list.map((h) => (
                <tr key={h._id || h.id}>
                  <td>
                    <div className={styles.nameCell}>
                      <span className={styles.avatar}><MdPerson /></span>
                      <div>
                        <div className={styles.hcpName}>{h.name}</div>
                        <div className={styles.hcpEmail}>{h.email || '—'}</div>
                      </div>
                    </div>
                  </td>
                  <td>{h.specialty}</td>
                  <td>{h.institution}</td>
                  <td>{h.territory || '—'}</td>
                  <td>
                    <span
                      className={styles.tier}
                      style={{ background: `${TIERS[h.tier] || '#9ca3af'}22`, color: TIERS[h.tier] || '#9ca3af' }}
                    >
                      Tier {h.tier || '—'}
                    </span>
                  </td>
                  <td className={styles.npi}>{h.npi_number || '—'}</td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr><td colSpan={6} className={styles.empty}>No HCPs found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
