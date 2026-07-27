import { FormEvent, useState } from 'react'
import { toast } from 'react-toastify'
import { createIssue } from '../features/campaignRequests/campaignRequestSlice'
import { useAppDispatch } from '../app/hooks'
import type { Issue, IssueSeverity } from '../types'

interface IssueFormProps {
  campaignRequestId: string
  issues: Issue[]
}

function IssueForm({ campaignRequestId, issues }: IssueFormProps) {
  const dispatch = useAppDispatch()
  const [severity, setSeverity] = useState<IssueSeverity>('medium')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!description.trim()) {
      toast.error('Please add an issue description')
      return
    }

    setSubmitting(true)
    try {
      await dispatch(
        createIssue({
          id: campaignRequestId,
          issue: { severity, description: description.trim() },
        })
      ).unwrap()
      setDescription('')
      toast.success('Issue reported')
    } catch (err: unknown) {
      toast.error(typeof err === 'string' ? err : 'Failed to report issue')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="form" style={{ marginTop: '1.5rem', textAlign: 'left' }}>
      <h3>Issues</h3>
      {issues.length === 0 ? (
        <p>No issues logged yet.</p>
      ) : (
        <ul className="issue-list">
          {issues.map((issue) => (
            <li key={issue._id} className="issue-item">
              <strong className={`severity severity-${issue.severity}`}>
                {issue.severity}
              </strong>
              <p>{issue.description}</p>
              <small>
                {issue.createdAt
                  ? new Date(issue.createdAt).toLocaleString('en-US')
                  : ''}
              </small>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="severity">Severity</label>
          <select
            id="severity"
            name="severity"
            value={severity}
            onChange={(e) => setSeverity(e.target.value as IssueSeverity)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="issue-description">Description</label>
          <textarea
            id="issue-description"
            className="form-control"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue"
            required
          />
        </div>
        <div className="form-group">
          <button className="btn btn-block btn-danger" type="submit" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Add Issue'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default IssueForm
