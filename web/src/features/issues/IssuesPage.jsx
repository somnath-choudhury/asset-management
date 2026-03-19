import { useState } from "react";
import { useApp } from "../../core/useApp";
import DataTable from "../../shared/components/DataTable";
import ErrorBoundary from "../../shared/components/ErrorBoundary";

export default function IssuesPage() {
  const {
    issues,
    assets,
    users,
    reportIssue,
    updateIssueStatus,
    hasPermission,
    PERMISSIONS
  } = useApp();

  const [showReportForm, setShowReportForm] = useState(false);
  

  // Permission guard
  if (
    !hasPermission(PERMISSIONS.REPORT_ISSUE) &&
    !hasPermission(PERMISSIONS.UPDATE_ISSUE_STATUS)
  ) {
    return (
      <div className="alert alert-warning">
        You don't have permission to view this page.
      </div>
    );
  }

  const handleReportIssue = (assetId, title, description, priority) => {
    reportIssue(assetId, title, description, priority);
    setShowReportForm(false);
  };

  const handleUpdateStatus = (issueId, newStatus) => {
    updateIssueStatus(issueId, newStatus);
  };

  // Prepare table data
  const issueData = issues.map(issue => {
    const asset = assets.find(a => a.id === issue.assetId);
    const reportedBy = users.find(u => u.id === issue.reportedBy);

    return {
      ...issue,
      assetName: asset?.name || "Unknown Asset",
      assetCategory: asset?.category || "",
      reportedByName: reportedBy?.name || "Unknown User",
    };
  });

  // Table columns
  const columns = [
    {
      key: "id",
      header: "ID",
      render: (value) => `#${value}`,
    },
    {
      key: "title",
      header: "Issue",
      render: (value, issue) => (
        <div>
          <div className="fw-bold">{value}</div>
          <small className="text-muted">
            {issue.assetName} ({issue.assetCategory})
          </small>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (value) => {
        const map = {
          Open: "danger",
          "In Progress": "warning",
          Resolved: "success",
          Closed: "secondary",
        };
        return <span className={`badge bg-${map[value]}`}>{value}</span>;
      },
    },
    {
      key: "priority",
      header: "Priority",
      render: (value) => {
        const map = {
          Low: "secondary",
          Medium: "warning",
          High: "danger",
          Critical: "dark",
        };
        return <span className={`badge bg-${map[value]}`}>{value}</span>;
      },
    },
    {
      key: "reportedByName",
      header: "Reported By",
    },
    {
      key: "reportedDate",
      header: "Reported",
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: "actions",
      header: "Actions",
      render: (value, issue) =>
        hasPermission(PERMISSIONS.UPDATE_ISSUE_STATUS) &&
        issue.status !== "Closed" && (
          <select
            className="form-select form-select-sm"
            value={issue.status}
            onChange={(e) =>
              handleUpdateStatus(issue.id, e.target.value)
            }
          >
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
            <option>Closed</option>
          </select>
        ),
    },
  ];

  return (
    <ErrorBoundary>
      <div>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h3>Issue Management</h3>
            <p className="text-muted mb-0">
              Track and resolve asset issues
            </p>
          </div>

          {hasPermission(PERMISSIONS.REPORT_ISSUE) && (
            <button
              className="btn btn-primary"
              onClick={() => setShowReportForm(true)}
            >
              + Report Issue
            </button>
          )}
        </div>

        {/* Kanban */}
        <div className="mb-4">
          <h5>Kanban Board</h5>
          <KanbanBoard
            issues={issueData}
            onUpdateStatus={handleUpdateStatus}
            canUpdate={hasPermission(PERMISSIONS.UPDATE_ISSUE_STATUS)}
          />
        </div>

        {/* Table */}
        <h5 className="mb-3">All Issues</h5>
        <DataTable
          data={issueData}
          columns={columns}
          searchable
          sortable
          paginated
          pageSize={10}
        />

        {/* Modal */}
        {showReportForm && (
          <IssueForm
            onSave={handleReportIssue}
            onCancel={() => setShowReportForm(false)}
            assets={assets}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}

/* =========================
   KANBAN BOARD
========================= */

function KanbanBoard({ issues, onUpdateStatus, canUpdate }) {
  const statuses = ["Open", "In Progress", "Resolved", "Closed"];
  const [dragOver, setDragOver] = useState(null);

  const getIssues = (status) =>
    issues.filter(i => i.status === status);

  const handleDragStart = (e, id) => {
    e.dataTransfer.setData("id", id);
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("id");
    if (canUpdate && id) {
      onUpdateStatus(Number(id), status);
    }
    setDragOver(null);
  };

  return (
    <div className="row">
      {statuses.map(status => (
        <div key={status} className="col-md-3">
          <div
            className={`card h-100 ${
              dragOver === status ? "border-primary shadow" : ""
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(status);
            }}
            onDrop={(e) => handleDrop(e, status)}
            onDragLeave={() => setDragOver(null)}
          >
            <div className="card-header">
              <h6>{status}</h6>
              <small>{getIssues(status).length} issues</small>
            </div>

            <div className="card-body">
              {getIssues(status).map(issue => (
                <div
                  key={issue.id}
                  className="card mb-2"
                  draggable={canUpdate}
                  onDragStart={(e) =>
                    handleDragStart(e, issue.id)
                  }
                >
                  <div className="card-body p-2">
                    <h6>{issue.title}</h6>
                    <small className="text-muted">
                      {issue.description}
                    </small>
                  </div>
                </div>
              ))}

              {getIssues(status).length === 0 && (
                <div className="text-center text-muted small">
                  No issues
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* =========================
   ISSUE FORM
========================= */

function IssueForm({ onSave, onCancel, assets }) {
  const [formData, setFormData] = useState({
    assetId: "",
    title: "",
    description: "",
    priority: "Medium",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.assetId || !formData.title.trim()) {
      alert("Please select asset and enter title");
      return;
    }

    onSave(
      Number(formData.assetId),
      formData.title,
      formData.description,
      formData.priority
    );
  };

  return (
    <div className="modal show d-block">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5>Report Issue</h5>
            <button className="btn-close" onClick={onCancel}></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <select
                className="form-select mb-2"
                value={formData.assetId}
                onChange={(e) =>
                  setFormData({ ...formData, assetId: e.target.value })
                }
              >
                <option value="">Select Asset</option>
                {assets.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>

              <input
                className="form-control mb-2"
                placeholder="Issue title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />

              <textarea
                className="form-control mb-2"
                placeholder="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />

              <select
                className="form-select"
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={onCancel}>
                Cancel
              </button>
              <button className="btn btn-primary">Submit</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}