# Akshara-Deepa: Product Requirements & Technical Design

This document covers the end-to-end architecture, design, and implementation approach for **Akshara-Deepa**, an offline-first learning companion for 10th-grade (SSLC) students in rural areas.

---

## 1. System Architecture

To ensure a robust, testable, and maintainable app, we will use **MVVM (Model-View-ViewModel) with Clean Architecture**.

```mermaid
graph TD
    subgraph Presentation Layer
        UI[Activity / Fragment]
        VM[ViewModel]
    end
    
    subgraph Domain Layer
        UC[Use Cases]
        RepoInt[Repository Interface]
    end
    
    subgraph Data Layer
        RepoImpl[Repository Implementation]
        Room[Room Database SQLite]
        WM[WorkManager]
    end

    UI -->|Observes States| VM
    VM -->|Executes| UC
    UC -->|Requests Data| RepoInt
    RepoInt -.->|Implemented by| RepoImpl
    RepoImpl -->|Reads/Writes| Room
    WM -->|Background tasks / Reminders| Room
```

* **Frontend:** Built with native Kotlin using Android Views or Jetpack Compose (if devices support it, though XML might be more backwards-compatible for very old devices).
* **Local Backend:** Room Database acts as the single source of truth. Data is pre-populated out-of-the-box (using a pre-packaged SQLite DB asset file).
* **Background Tasks:** Android WorkManager handles scheduling daily study reminders locally.

---

## 2. Database Schema (Room Entities)

The data must be strictly relational to support rapid querying of scores and chapter states.

| Table | Columns | Setup |
| :--- | :--- | :--- |
| **Subject** | `id` (PK), `name` (String), `icon_res` (Int), `color_hex` (String) | Stores core subjects (Math, Science, Social). |
| **Chapter** | `id` (PK), `subject_id` (FK), `title` (String), `is_completed` (Boolean), `weightage` (Int) | Links chapters to subjects. Tracks syllabus completion. |
| **Question** | `id` (PK), `chapter_id` (FK), `text` (String), `option_a` (String), `option_b` (String), `option_c` (String), `option_d` (String), `correct_option` (Char 'A'/'B'/'C'/'D'), `explanation` (String) | Pre-loaded MCQ bank. |
| **QuizResult** | `id` (PK), `chapter_id` (FK), `score` (Int), `total_questions` (Int), `timestamp` (Long) | Stores daily quiz results. Used for radar charts. |
| **UserProgress** | `id` (PK), `daily_goal_streak` (Int), `last_active_date` (Long) | Tracks daily user engagement. |

---

## 3. Sample Data (10th Grade SSLC)

### Subject: Science
* **Chapters:**
  1. Chemical Reactions and Equations
  2. Acids, Bases and Salts
  3. Metals and Non-metals
  4. Life Processes

### Subject: Mathematics
* **Chapters:**
  1. Arithmetic Progressions
  2. Triangles
  3. Pair of Linear Equations in Two Variables
  4. Polynomials

### Subject: Social Science
* **Chapters:**
  1. The Rise of Nationalism in Europe
  2. Resources and Development
  3. Power Sharing

---

## 4. Quiz Questions Example

| Chapter | Question | Options | Correct | Explanation |
| :--- | :--- | :--- | :--- | :--- |
| Life Processes | What is the main site of photosynthesis in plants? | A) Roots B) Stem C) Leaf D) Flower | **C** | Chloroplasts present in the leaves contain chlorophyll, which traps sunlight. |
| Arithmetic | What is the common difference of the AP 2, 4, 6, 8...? | A) 2 B) 4 C) -2 D) 1 | **A** | Because 4-2=2, 6-4=2, checking difference between consecutive terms. |
| Power Sharing| Which religion is followed by the majority of Sri Lankans?| A) Hinduism B) Buddhism C) Islam D) Christianity | **B** | Sinhala community forms the majority, and most are Buddhists. |

---

## 5. UI/UX Design Strategy

* **Low Cognitive Load:** Use large typography, clear icons, and avoid cluttered screens. Use high-contrast colors (e.g., deep blue and sunset orange) to prevent eye strain.
* **Iconography:** Use visual identifiers for subjects (e.g., 📐 for Math, 🔬 for Science) acknowledging that reading proficiency varies.
* **Motivating Language:** Use localized, encouraging phrases ("Great Start!", "Ready to practice?") rather than bland system text.
* **Component Usage:** 
    * *Home Screen:* Circular progress rings for overall syllabus completion, Daily Goal Tracker prominently at the top.
    * *Syllabus Screen:* Expandable RecyclerView lists showcasing chapters with ✅ / ❌ completion toggles.
    * *Analytics:* Radar/Spider Chart showing Subject Strengths using library like `MPAndroidChart`.

---

## 6. Kotlin Code Snippets

### A. Room DB Implementation
```kotlin
@Entity(tableName = "chapters",
    foreignKeys = [ForeignKey(entity = Subject::class, parentColumns = ["id"], childColumns = ["subjectId"])]
)
data class Chapter(
    @PrimaryKey val id: Int,
    val subjectId: Int,
    val title: String,
    val isCompleted: Boolean = false,
    val weightage: Int
)

@Dao
interface ProgressDao {
    @Query("SELECT AVG(score * 1.0 / totalQuestions) FROM quiz_results WHERE chapterId IN (SELECT id FROM chapters WHERE subjectId = :subId)")
    fun getSubjectAverageScore(subId: Int): Flow<Double>
    
    @Query("SELECT * FROM chapters WHERE id IN (SELECT chapterId FROM quiz_results GROUP BY chapterId HAVING AVG(score * 1.0 / totalQuestions) < 0.4)")
    fun getWeakChapters(): Flow<List<Chapter>>
}
```

### B. RecyclerView Adapter (Chapter List)
```kotlin
class ChapterAdapter(private val onChapterClick: (Chapter) -> Unit) : RecyclerView.Adapter<ChapterAdapter.ChapterViewHolder>() {
    private var chapters = listOf<Chapter>()

    fun submitList(newList: List<Chapter>) {
        chapters = newList
        notifyDataSetChanged()
    }

    inner class ChapterViewHolder(val view: View) : RecyclerView.ViewHolder(view) {
        val title: TextView = view.findViewById(R.id.chapterTitle)
        val statusIcon: ImageView = view.findViewById(R.id.statusIcon)

        fun bind(chapter: Chapter) {
            title.text = chapter.title
            statusIcon.setImageResource(if (chapter.isCompleted) R.drawable.ic_check_green else R.drawable.ic_circle_outline)
            view.setOnClickListener { onChapterClick(chapter) }
        }
    }
    // ... onCreateViewHolder, getItemCount implementations ...
}
```

### C. Quiz Logic (ViewModel)
```kotlin
class QuizViewModel(private val repository: QuizRepository) : ViewModel() {
    private val _currentQuestion = MutableLiveData<Question>()
    val currentQuestion: LiveData<Question> = _currentQuestion
    
    private val _score = MutableLiveData(0)
    val score: LiveData<Int> = _score

    private var questionQueue: List<Question> = emptyList()

    fun startQuiz(chapterId: Int) = viewModelScope.launch(Dispatchers.IO) {
        questionQueue = repository.getQuestionsForChapter(chapterId).shuffled().take(5) // Daily 5 questions
        nextQuestion()
    }

    fun submitAnswer(selectedOption: Char) {
        val q = _currentQuestion.value ?: return
        if (selectedOption == q.correctOption) {
            _score.value = (_score.value ?: 0) + 1
        }
    }

    fun nextQuestion() {
        if (questionQueue.isNotEmpty()) {
            _currentQuestion.postValue(questionQueue.first())
            questionQueue = questionQueue.drop(1)
        } else {
            // End of quiz - trigger save result to DAO
            saveQuizResult()
        }
    }
}
```

---

## 7. Logic Design

### Strength Map (Radar Chart)
1. **Fetch Data:** Get average quiz scores per subject via standard DAO queries.
2. **Normalize:** Convert scores to percentages (0-100%).
3. **Visualize:** Map Subjects to vertices on the Radar Chart. If Math = 40%, Science = 80%, Social = 60%, the chart naturally leans towards Science, visually indicating strength.
4. **Library:** Use `MPAndroidChart` `RadarChart` component mapping `Subject` to `RadarEntry`.

### Gap Detection (Weak Area Alerts)
* **Algorithm:** Set a threshold `T = 40%`. Run a background query checking average scores of the last 3 quizzes per chapter.
* If `avg < T`, flag the chapter as `WeaknessAlert`.
* **Action:** Display localized banner on Home: *"You seem to be stuck in Arithmetic Progressions. Do you want to review the key concepts?"*

### Daily Goal System
* Set standard goals: e.g., "Complete 1 Chapter checklist OR Play 1 Quiz".
* WorkManager schedules a local push notification at 6:00 PM if `UserProgress.last_active_date` is not today's date.
* Gamification: Simple streak counter increments on task completion.

---

## 8. GenAI Integration Strategies

Since this is an offline-first app, true GenAI dynamically generated texts requires an internet connection, which contradicts constraints. 

**Offline Context:**
* use **On-Device Machine Learning (ML Kit, MediaPipe)** models for text-to-speech to read out questions for low-literacy users.
* Use a **pre-generated dataset of AI explanations**. During development, use Gemini to generate hundreds of localized "analogies" or step-by-step explanations for each hard concept. Ship this as static text in the Room DB.

**When briefly connected to the internet:**
* **Personalized Study Tips:** The app can ship a highly compressed JSON of quiz results to a lightweight backend. The backend uses Gemini API to generate a *custom weekly study plan in Kannada/English* and sends it back to cache for offline reading.

---

## 9. Optimization Requirements

* **Initial Data Population:** Use `Room.databaseBuilder().createFromAsset("database/akshara.db")` to bundle thousands of questions directly into the APK without requiring an initial download.
* **Low Memory:** Recycle bitmaps meticulously. Avoid heavy animations. Keep APK under 15MB by using vector drawables (.xml) instead of PNGs/JPGs.
* **Battery Saving:** WorkManager fetches or processes gap-detection *only* when the device is idle and charging, ensuring learning tracking doesn't kill their battery.

---

## 10. Future Improvements (Phase 2)

1. **Bilingual Voice Support:** Integrate Android's native Text-to-Speech (TTS) engine, downloading Kannada language packs. Allows tapping a question to hear it read aloud.
2. **Adaptive Quizzes:** Instead of Random shuffling, implement spaced-repetition logic. If a student gets a question wrong, the exact question resurfaces 3 days later automatically.
3. **P2P Sync:** Allow students to "Bluetooth Share" their progress or fresh quiz packs with friends who haven't updated the app.
