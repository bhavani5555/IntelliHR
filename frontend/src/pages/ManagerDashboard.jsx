import { useEffect, useState } from 'react'
import {
  Users, CalendarCheck, ClipboardList, TrendingUp,
  RefreshCw, AlertCircle, Clock3, CheckCircle2
} from 'lucide-react'
import api from '../services/api'
import './ManagerDashboard.css'

function formatDate(value) {
  if (!value) return '-'

  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function StatusBadge({ status }) {
  const value = String(status || 'UNKNOWN').toUpperCase()

  const className =
    ['APPROVED', 'PRESENT', 'COMPLETED'].includes(value)
      ? 'manager-status success'
      : ['REJECTED', 'ABSENT'].includes(value)
        ? 'manager-status danger'
        : ['PENDING', 'DRAFT', 'IN_PROGRESS'].includes(value)
          ? 'manager-status warning'
          : 'manager-status neutral'

  return (
    <span className={className}>
      {value.replaceAll('_', ' ')}
    </span>
  )
}

function ManagerDashboard({ user }) {
  const [employees, setEmployees] = useState([])
  const [attendance, setAttendance] = useState([])
  const [leaves, setLeaves] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    try {
      setLoading(true)
      setError('')

      const results = await Promise.allSettled([
        api.get('/api/employees/team'),
        api.get('/api/attendance/team'),
        api.get('/api/leaves/team'),
        api.get('/api/performance-reviews/team'),
      ])

      const setters = [
        setEmployees,
        setAttendance,
        setLeaves,
        setReviews,
      ]

      const moduleNames = [
        'team members',
        'attendance',
        'leave requests',
        'performance reviews',
      ]

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          setters[index](
            Array.isArray(result.value.data) ? result.value.data : []
          )
        } else {
          setters[index]([])
          console.error(
            `Unable to load ${moduleNames[index]}:`,
            result.reason
          )
        }
      })

      if (results.every(result => result.status === 'rejected')) {
        setError('Unable to load Manager dashboard data. Please try again.')
      }
    } catch (err) {
      console.error('Manager dashboard loading failed:', err)
      setError(
        err.response?.data?.message ||
        'Unable to load Manager dashboard. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const today = new Date().toLocaleDateString('en-CA')

  const presentToday = new Set(
    attendance
      .filter(item =>
        String(item.attendanceDate).slice(0, 10) === today &&
        String(item.status).toUpperCase() === 'PRESENT'
      )
      .map(item => item.employeeId)
  ).size

  const pendingLeaves = leaves.filter(
    item => String(item.status).toUpperCase() === 'PENDING'
  )

  const pendingReviews = reviews.filter(
    item => ['DRAFT', 'IN_PROGRESS'].includes(
      String(item.status).toUpperCase()
    )
  )

  const recentAttendance = [...attendance]
    .sort((a, b) =>
      new Date(b.attendanceDate) - new Date(a.attendanceDate)
    )
    .slice(0, 5)

  const recentLeaves = [...leaves]
    .sort((a, b) =>
      new Date(b.createdAt || b.startDate) -
      new Date(a.createdAt || a.startDate)
    )
    .slice(0, 5)

  const recentReviews = [...reviews]
    .sort((a, b) =>
      new Date(b.reviewDate || b.createdAt) -
      new Date(a.reviewDate || a.createdAt)
    )
    .slice(0, 5)

  if (loading) {
    return (
      <div className="manager-dashboard-loading">
        <RefreshCw size={25} className="manager-loading-icon" />
        <p>Loading your team dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="manager-dashboard-error">
        <AlertCircle size={30} />
        <h3>Dashboard unavailable</h3>
        <p>{error}</p>
        <button onClick={loadDashboard}>
          <RefreshCw size={16} /> Try Again
        </button>
      </div>
    )
  }

  const managerName =
    user?.username || user?.email || 'Manager'

  return (
    <div className="manager-dashboard">

      <section className="manager-welcome">
        <div>
          <p className="manager-eyebrow">MANAGER WORKSPACE</p>
          <h1>Welcome, {managerName}!</h1>
          <p>Monitor your team and manage daily activities.</p>
        </div>
        <div className="manager-welcome-icon">
          <Users size={28} />
        </div>
      </section>

      <section className="manager-stats-grid">

        <article className="manager-stat-card">
          <div className="manager-stat-icon purple">
            <Users size={21} />
          </div>
          <p>Team Members</p>
          <h2>{employees.length}</h2>
          <span>Assigned direct reports</span>
        </article>

        <article className="manager-stat-card">
          <div className="manager-stat-icon green">
            <CalendarCheck size={21} />
          </div>
          <p>Present Today</p>
          <h2>{presentToday}</h2>
          <span>Team members marked present</span>
        </article>

        <article className="manager-stat-card">
          <div className="manager-stat-icon orange">
            <ClipboardList size={21} />
          </div>
          <p>Pending Leaves</p>
          <h2>{pendingLeaves.length}</h2>
          <span>Awaiting your review</span>
        </article>

        <article className="manager-stat-card">
          <div className="manager-stat-icon blue">
            <TrendingUp size={21} />
          </div>
          <p>Pending Reviews</p>
          <h2>{pendingReviews.length}</h2>
          <span>Team performance reviews</span>
        </article>

      </section>

      <section className="manager-panel">
        <div className="manager-panel-header">
          <div>
            <h3>My Team</h3>
            <p>Employees reporting directly to you</p>
          </div>
          <Users size={20} />
        </div>

        {employees.length === 0 ? (
          <div className="manager-empty-state">
            No team members assigned.
          </div>
        ) : (
          <div className="manager-table-wrapper">
            <table className="manager-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(item => (
                  <tr key={item.id}>
                    <td>
                      <strong>
                        {`${item.firstName || ''} ${item.lastName || ''}`.trim()}
                      </strong>
                      <span>{item.email}</span>
                    </td>
                    <td>{item.department || '-'}</td>
                    <td>{item.designation || '-'}</td>
                    <td>
                      <StatusBadge
                        status={item.active ? 'ACTIVE' : 'INACTIVE'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="manager-content-grid">

        <article className="manager-panel">
          <div className="manager-panel-header">
            <div>
              <h3>Team Attendance</h3>
              <p>Latest attendance records</p>
            </div>
            <CalendarCheck size={20} />
          </div>

          {recentAttendance.length === 0 ? (
            <div className="manager-empty-state">
              No attendance records found.
            </div>
          ) : (
            <div className="manager-record-list">
              {recentAttendance.map(item => (
                <div className="manager-record-row" key={item.id}>
                  <div>
                    <strong>{item.employeeName || 'Employee'}</strong>
                    <span>{formatDate(item.attendanceDate)}</span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="manager-panel">
          <div className="manager-panel-header">
            <div>
              <h3>Pending Leave Requests</h3>
              <p>Leave requests from your team</p>
            </div>
            <ClipboardList size={20} />
          </div>

          {pendingLeaves.length === 0 ? (
            <div className="manager-empty-state">
              No pending leave requests.
            </div>
          ) : (
            <div className="manager-record-list">
              {pendingLeaves.slice(0, 5).map(item => (
                <div className="manager-record-row" key={item.id}>
                  <div>
                    <strong>{item.employeeName || 'Employee'}</strong>
                    <span>
                      {item.leaveType || 'Leave'} - {formatDate(item.startDate)}
                    </span>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          )}
        </article>

      </section>

      <section className="manager-panel">
        <div className="manager-panel-header">
          <div>
            <h3>Team Performance</h3>
            <p>Recent performance review records</p>
          </div>
          <TrendingUp size={20} />
        </div>

        {recentReviews.length === 0 ? (
          <div className="manager-empty-state">
            No performance reviews found.
          </div>
        ) : (
          <div className="manager-table-wrapper">
            <table className="manager-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Review Period</th>
                  <th>Rating</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentReviews.map(item => (
                  <tr key={item.id}>
                    <td><strong>{item.employeeName || 'Employee'}</strong></td>
                    <td>{item.reviewPeriod || '-'}</td>
                    <td>{item.overallRating ?? '-'}</td>
                    <td><StatusBadge status={item.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  )
}

export default ManagerDashboard