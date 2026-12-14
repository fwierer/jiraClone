class TaskCard {
  constructor(task, taskItem) {
    this._id            = taskItem._id;
    this.taskId         = taskItem.taskId;
    this.date           = taskItem.date;
    this.plannedMinutes = taskItem.plannedMinutes || 0;
    this.actualMinutes  = taskItem.actualMinutes  || 0;
    this.completed      = taskItem.completed      || false;
    this.note           = taskItem.note           || '';

    this.title    = task?.title    || 'Untitled';
    this.priority = task?.priority || '—';
    this.dueDate  = task?.dueDate  || null;

    const subject        = taskItem.subjectId;
    this.subjectName     = subject?.name  || task?.subjectName  || 'No subject';
    this.subjectColor    = subject?.color || task?.color        || '#1D9E75';
  }

  get progress() {
    if (!this.plannedMinutes) return 0;
    return Math.min(100, Math.round((this.actualMinutes / this.plannedMinutes) * 100));
  }

  get goalLabel() {
    const m = this.plannedMinutes || 0;
    if (m === 0) return '—';
    return m >= 60 ? `${Math.floor(m/60)}h${m%60 ? ' '+m%60+'m' : ''}` : `${m}m`;
  }

  get actualLabel() {
    const m = this.actualMinutes || 0;
    if (m === 0) return '0m';
    return m >= 60 ? `${Math.floor(m/60)}h${m%60 ? ' '+m%60+'m' : ''}` : `${m}m`;
  }

  get dueDateLabel() {
    const d = this.dueDate || this.date;
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  get hasTaskItem() {
    return this._id !== this.taskId;
  }

  convertCardDataToHTML() {
    const accent = this.subjectColor;
    const bg     = this.subjectColor + '22';
    const subjectName = TaskCard.escapeHTML(this.subjectName);
    const title = TaskCard.escapeHTML(this.title);
    const note = TaskCard.escapeHTML(this.note);

    return `
      <div class="task-card m-2" role="button" tabindex="0" data-id="${this._id}" data-task-id="${this.taskId}" style="--accent:${accent}; cursor:pointer;">
        <div style="margin-bottom:10px;">
          <span class="subject-pill" style="background:${bg}; color:${accent};">
            <span class="subject-dot" style="background:${accent};"></span>
            ${subjectName}
          </span>
        </div>
        <p style="font-size:15px; font-weight:500; margin:0 0 4px;">${title}</p>
        <p style="font-size:13px; color:#666; margin:0 0 14px;">${note}</p>
        <div style="display:flex; gap:16px; margin-bottom:14px;">
          <div class="meta-row"><i class="ti ti-calendar-due"></i> ${this.dueDateLabel}</div>
          <div class="meta-row"><i class="ti ti-clock"></i> ${this.goalLabel}</div>
        </div>
        <div style="margin-bottom:6px; display:flex; justify-content:space-between;">
          <span style="font-size:12px; color:#888;">Time today</span>
          <span class="time-badge under">${this.actualLabel} / ${this.goalLabel}</span>
        </div>
        <div class="task-progress-bg">
          <div class="task-progress-fill" style="width:${this.progress}%; background:${accent};"></div>
        </div>
      </div>
    `;
  }

  static escapeHTML(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }
}
