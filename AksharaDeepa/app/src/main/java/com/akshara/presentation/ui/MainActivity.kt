package com.akshara.presentation.ui

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.lifecycle.ViewModelProvider
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import com.akshara.R
import com.akshara.data.database.AksharaDatabase
import com.akshara.domain.repository.AksharaRepository
import com.akshara.presentation.viewmodel.MainViewModel
import com.akshara.presentation.viewmodel.MainViewModelFactory
import com.akshara.worker.DailyGoalWorker
import java.util.Calendar
import java.util.concurrent.TimeUnit

class MainActivity : AppCompatActivity() {

    private lateinit var viewModel: MainViewModel
    private lateinit var recyclerView: RecyclerView

    private val requestPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted: Boolean ->
        if (isGranted) {
            scheduleDailyReminder()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Initialize Architecture 
        val dao = AksharaDatabase.getDatabase(this).aksharaDao()
        val repository = AksharaRepository(dao)
        val factory = MainViewModelFactory(repository)
        viewModel = ViewModelProvider(this, factory)[MainViewModel::class.java]

        // Setup UI
        recyclerView = findViewById(R.id.subjectsRecyclerView)
        recyclerView.layoutManager = LinearLayoutManager(this)

        // 🔔 Setup Notifications System
        createNotificationChannel()
        askNotificationPermission()

        // Observe Data
        viewModel.allSubjects.observe(this) { subjects -> }
        viewModel.weakChaptersAlert.observe(this) { weakChapters -> }
    }

    // ======== 🔔 NOTIFICATION SYSTEM ========
    
    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val name = "Akshara Daily Reminders"
            val descriptionText = "Reminders to complete your daily syllabus goal"
            val importance = NotificationManager.IMPORTANCE_DEFAULT
            val channel = NotificationChannel("akshara_reminders", name, importance).apply {
                description = descriptionText
            }
            val notificationManager: NotificationManager =
                getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }

    private fun askNotificationPermission() {
        // Tiramisu is Android 13 (API 33) where run-time notification permissions were added
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) ==
                PackageManager.PERMISSION_GRANTED) {
                scheduleDailyReminder()
            } else {
                requestPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        } else {
            // Android 12 or lower doesn't need explicit runtime permission
            scheduleDailyReminder()
        }
    }

    private fun scheduleDailyReminder() {
        // Calculate exact time delay until the very next 18:00 (6:00 PM)
        val currentDate = Calendar.getInstance()
        val dueDate = Calendar.getInstance()

        dueDate.set(Calendar.HOUR_OF_DAY, 18)
        dueDate.set(Calendar.MINUTE, 0)
        dueDate.set(Calendar.SECOND, 0)
        
        // If it's already past 6 PM today, schedule it for 6 PM tomorrow
        if (dueDate.before(currentDate)) {
            dueDate.add(Calendar.HOUR_OF_DAY, 24)
        }
        
        val timeDiff = dueDate.timeInMillis - currentDate.timeInMillis

        // Schedule WorkManager securely in the background
        val dailyWorkRequest = PeriodicWorkRequestBuilder<DailyGoalWorker>(24, TimeUnit.HOURS)
            .setInitialDelay(timeDiff, TimeUnit.MILLISECONDS)
            .build()

        WorkManager.getInstance(this).enqueueUniquePeriodicWork(
            "daily_study_reminder",
            ExistingPeriodicWorkPolicy.KEEP, // DO NOT override the current timer if the user re-opens the app!
            dailyWorkRequest
        )
    }
}
