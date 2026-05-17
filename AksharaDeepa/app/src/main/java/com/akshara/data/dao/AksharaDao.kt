package com.akshara.data.dao

import androidx.room.*
import com.akshara.data.model.*
import kotlinx.coroutines.flow.Flow

@Dao
interface AksharaDao {

    // --- Subject & Chapter Queries ---
    
    @Query("SELECT * FROM subjects")
    fun getAllSubjects(): Flow<List<Subject>>

    @Query("SELECT * FROM chapters WHERE subjectId = :subId")
    fun getChaptersForSubject(subId: Int): Flow<List<Chapter>>

    @Update
    suspend fun updateChapter(chapter: Chapter)

    // --- Quiz & Question Queries ---

    @Query("SELECT * FROM questions WHERE chapterId = :chapterId")
    suspend fun getQuestionsForChapter(chapterId: Int): List<Question>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertQuizResult(result: QuizResult)

    // --- Logic Queries Data ---

    /**
     * Used for the Strength Map (Radar Chart). 
     * Calculates the average quiz score percentage for a specific subject.
     */
    @Query("""
        SELECT AVG(CAST(score AS FLOAT) / totalQuestions) 
        FROM quiz_results 
        WHERE chapterId IN (SELECT id FROM chapters WHERE subjectId = :subId)
    """)
    fun getSubjectAverageScore(subId: Int): Flow<Float?>

    /**
     * Gap Detection Logic: Fetches chapters where user's average score is below a given threshold (e.g., 0.40 or 40%).
     */
    @Query("""
        SELECT c.* FROM chapters c
        INNER JOIN quiz_results q ON c.id = q.chapterId
        GROUP BY c.id
        HAVING AVG(CAST(q.score AS FLOAT) / q.totalQuestions) < :threshold
    """)
    fun getWeakChapters(threshold: Float = 0.4f): Flow<List<Chapter>>

    // --- User Progress ---

    @Query("SELECT * FROM user_progress WHERE id = 1")
    fun getUserProgress(): Flow<UserProgress?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun updateUserProgress(progress: UserProgress)
}
