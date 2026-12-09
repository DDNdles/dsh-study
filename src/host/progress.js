export class ProgressService {
  /** Manage per-question practice completion and latest attempt state. */
  constructor({ db }) {
    this.db = db
  }

  mark({ source_id, question_id, course_code, last_answer, last_correct } = {}) {
    if (!source_id || !question_id) {
      throw new Error('需要提供 source_id 和 question_id')
    }
    const question = this.db.prepare('SELECT course_code FROM questions WHERE source_id=? AND id=?')
      .get(source_id, question_id)
    const resolvedCourseCode = question?.course_code || course_code
    if (!resolvedCourseCode) {
      throw new Error(`题目 ${source_id}/${question_id} 不存在或未安装`)
    }
    const now = new Date().toISOString()
    const normalizedCorrect = last_correct === true || last_correct === 1
      ? 1
      : last_correct === false || last_correct === 0
        ? 0
        : null
    const answerText = last_answer !== undefined && last_answer !== null ? String(last_answer) : ''
    const prior = this.db.prepare('SELECT * FROM question_progress WHERE source_id=? AND question_id=?')
      .get(source_id, question_id)
    if (!prior) {
      this.db.prepare(`
        INSERT INTO question_progress(
          source_id, question_id, course_code, status, practice_count, last_answer, last_correct, last_practiced_at
        ) VALUES(?, ?, ?, 'done', 1, ?, ?, ?)
      `).run(source_id, question_id, resolvedCourseCode, answerText, normalizedCorrect, now)
    } else {
      this.db.prepare(`
        UPDATE question_progress
        SET status='done',
            practice_count=practice_count+1,
            last_answer=CASE WHEN ? THEN ? ELSE last_answer END,
            last_correct=CASE WHEN ? THEN ? ELSE last_correct END,
            last_practiced_at=?
        WHERE source_id=? AND question_id=?
      `).run(
        last_answer !== undefined ? 1 : 0, answerText,
        last_correct !== undefined ? 1 : 0, normalizedCorrect,
        now, source_id, question_id,
      )
    }
    return this.get(source_id, question_id)
  }

  unmark({ source_id, question_id } = {}) {
    if (!source_id || !question_id) {
      throw new Error('需要提供 source_id 和 question_id')
    }
    const changes = this.db.prepare('DELETE FROM question_progress WHERE source_id=? AND question_id=?')
      .run(source_id, question_id).changes
    return { removed: changes > 0, source_id, question_id }
  }

  get(source_id, question_id) {
    return this.db.prepare('SELECT * FROM question_progress WHERE source_id=? AND question_id=?')
      .get(source_id, question_id) ?? null
  }
}
