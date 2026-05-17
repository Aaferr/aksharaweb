package com.akshara.domain.repository

import com.akshara.data.dao.AksharaDao
import com.akshara.data.model.Chapter
import com.akshara.data.model.Question
import com.akshara.data.model.QuizResult
import com.akshara.data.model.Subject
import com.akshara.data.model.UserProgress
import kotlinx.coroutines.flow.Flow

class AksharaRepository(private val dao: AksharaDao) {

    // --- Subject & Chapters ---
    fun getAllSubjects(): Flow<List<Subject>> = dao.getAllSubjects()

    fun getChaptersForSubject(subjectId: Int): Flow<List<Chapter>> = dao.getChaptersForSubject(subjectId)

    suspend fun updateChapterCompletion(chapter: Chapter, isCompleted: Boolean) {
        dao.updateChapter(chapter.copy(isCompleted = isCompleted))
    }

    // --- Quizzes ---
    suspend fun getQuestionsForChapter(chapterId: Int): List<Question> {
        return dao.getQuestionsForChapter(chapterId)
    }

    suspend fun submitQuizResult(chapterId: Int, score: Int, totalQuestions: Int) {
        val result = QuizResult(
            chapterId = chapterId,
            score = score,
            totalQuestions = totalQuestions
        )
        dao.insertQuizResult(result)
    }

    // --- Insight Logic (Strength & Gaps) ---
    fun getSubjectStrength(subjectId: Int): Flow<Float?> {
        return dao.getSubjectAverageScore(subjectId)
    }

    fun getWeakChapters(): Flow<List<Chapter>> {
        // Find chapters where average score < 40%
        return dao.getWeakChapters(0.4f) 
    }

    // --- User Progress ---
    fun getUserProgress(): Flow<UserProgress?> = dao.getUserProgress()

    suspend fun updateDailyStreak() {
        // Ideally fetch current, update streak if last active wasn't today, and replace.
        // Simplified Logic:
        val progress = UserProgress(id = 1, dailyGoalStreak = 1, lastActiveDate = System.currentTimeMillis())
        dao.updateUserProgress(progress)
    }
}
