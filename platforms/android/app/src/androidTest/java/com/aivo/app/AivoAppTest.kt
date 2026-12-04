package com.aivo.app

import android.Manifest
import android.content.pm.PackageManager
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.assertFalse
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class AivoAppTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    @Test
    fun startsWithMicrophoneOffAndWithoutCapturePermission() {
        composeRule.onNodeWithContentDescription("Microphone status: off")
            .assertIsDisplayed()

        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val appInfo = context.packageManager.getPackageInfo(
            context.packageName,
            PackageManager.GET_PERMISSIONS,
        )
        val requestsMicrophonePermission =
            appInfo.requestedPermissions?.contains(Manifest.permission.RECORD_AUDIO) == true

        assertFalse("Microphone permission must not be requested by the baseline", requestsMicrophonePermission)
    }
}
