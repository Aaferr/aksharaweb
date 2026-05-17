package com.akshara.presentation.viewmodel

import android.os.CountDownTimer
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.akshara.data.model.Question
import com.akshara.domain.repository.AksharaRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class QuizViewModel(private val repository: AksharaRepository) : ViewModel() {

    private val _currentQuestion = MutableLiveData<Question?>()
    val currentQuestion: LiveData<Question?> = _currentQuestion

    private val _score = MutableLiveData(0)
    val score: LiveData<Int> = _score

    private val _isQuizFinished = MutableLiveData(false)
    val isQuizFinished: LiveData<Boolean> = _isQuizFinished

    // ======== TIMER STATE ========
    private val _timeRemaining = MutableLiveData<Int>(30)
    val timeRemaining: LiveData<Int> = _timeRemaining

    private val _isTimeUpEvent = MutableLiveData<Boolean>()
    val isTimeUpEvent: LiveData<Boolean> = _isTimeUpEvent

    private var countdownTimer: CountDownTimer? = null
    // =============================

    private var questionQueue: List<Question> = emptyList()
    private var totalDailyQuestions = 5 // Capped to 5 per chapter/day
    private var currentChapterId: Int = -1

    fun startQuiz(chapterId: Int) {
        currentChapterId = chapterId
        _isQuizFinished.value = false
        _score.value = 0
        
        viewModelScope.launch(Dispatchers.IO) {
            val allQuestions = repository.getQuestionsForChapter(chapterId)
            
            // Randomly select 5 questions for daily practice
            questionQueue = allQuestions.shuffled().take(totalDailyQuestions)
            
            // Adjust total if chapter has less than 5 questions somehow
            totalDailyQuestions = questionQueue.size 
            
            nextQuestion()
        }
    }

    fun submitAnswer(selectedOption: Char) {
        stopTimer() // Instantly kill the timer so it doesn't tick during transitions
        
        val q = _currentQuestion.value ?: return
        
        if (selectedOption.equals(q.correctOption, ignoreCase = true)) {
            _score.value = (_score.value ?: 0) + 1
        }
        
        // Wait briefly so user sees the correct answer color, then go to next
        nextQuestion()
    }

    fun nextQuestion() {
        if (questionQueue.isNotEmpty()) {
            _currentQuestion.postValue(questionQueue.first())
            questionQueue = questionQueue.drop(1)
            startTimer() // Kick off the fresh 30s countdown for the new question
        } else {
            finishQuiz()
        }
    }

    // ======== TIMER LOGIC ========
    private fun startTimer() {
        stopTimer() // Ensure no overlapping timers creating memory leaks
        _isTimeUpEvent.postValue(false)
        
        countdownTimer = object : CountDownTimer(30000L, 1000L) {
            override fun onTick(millisUntilFinished: Long) {
                _timeRemaining.postValue((millisUntilFinished / 1000).toInt())
            }

            override fun onFinish() {
                _timeRemaining.postValue(0)
                _isTimeUpEvent.postValue(true) // Trigger UI "Time's up" Snackbar or Banner
                
                // Automatically move to the next question as requested
                nextQuestion() 
            }
        }.start()
    }

    private fun stopTimer() {
        countdownTimer?.cancel()
        countdownTimer = null
    }

    fun pauseTimer() {
        // If app goes to background, cancel the timer. 
        // You'll need to recalculate remaining time to resume properly if crucial, 
        // or just restart the timer. For now, stopping prevents background crashes.
        stopTimer() 
    }

    fun resumeTimer() {
        val timeLeftMs = (_timeRemaining.value ?: 30) * 1000L
        if (timeLeftMs > 0 && !_isQuizFinished.value!!) {
            countdownTimer = object : CountDownTimer(timeLeftMs, 1000L) {
                override fun onTick(millisUntilFinished: Long) {
                    _timeRemaining.postValue((millisUntilFinished / 1000).toInt())
                }
                override fun onFinish() {
                    _timeRemaining.postValue(0)
                    _isTimeUpEvent.postValue(true)
                    nextQuestion()
                }
            }.start()
        }
    }

    override fun onCleared() {
        super.onCleared()
        // NEVER forget this. Otherwise the timer leaks the ViewModel into memory!
        stopTimer()
    }
    // =============================

    private fun finishQuiz() {
        stopTimer()
        _isQuizFinished.postValue(true)
        val finalScore = _score.value ?: 0
        
        // Save to DB in background
        viewModelScope.launch(Dispatchers.IO) {
            repository.submitQuizResult(
                chapterId = currentChapterId,
                score = finalScore,
                totalQuestions = totalDailyQuestions
            )
            repository.updateDailyStreak()
        }
    }
}
