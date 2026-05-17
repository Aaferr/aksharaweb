package com.akshara.presentation.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.asLiveData
import com.akshara.domain.repository.AksharaRepository

class MainViewModel(private val repository: AksharaRepository) : ViewModel() {

    // Automatically converted from Room Flow to LiveData for UI observation
    val allSubjects = repository.getAllSubjects().asLiveData()

    val userProgress = repository.getUserProgress().asLiveData()

    // Used for showing a banner on Home Screen: "You seem weak in these chapters."
    val weakChaptersAlert = repository.getWeakChapters().asLiveData()

    // Example strength methods for the Radar Chart
    fun getScoreForMath() = repository.getSubjectStrength(1).asLiveData()
    fun getScoreForScience() = repository.getSubjectStrength(2).asLiveData()
    fun getScoreForSocial() = repository.getSubjectStrength(3).asLiveData()
}
