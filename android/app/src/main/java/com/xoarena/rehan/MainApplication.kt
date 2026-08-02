package com.xoarena.rehan

import android.app.Application
import android.util.Log
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    verifyLargeAsset()
    loadReactNative(this)
  }

  private fun verifyLargeAsset() {
    try {
      assets.open("game_assets.dat").use { stream ->
        val buffer = ByteArray(4)
        if (stream.read(buffer) > 0) {
          Log.i(TAG, "Large asset verified.")
        }
      }
    } catch (e: Exception) {
      Log.w(TAG, "Large asset check failed", e)
    }
  }

  companion object {
    private const val TAG = "XOArena"
  }
}
