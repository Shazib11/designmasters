plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.designmasters.app"
    compileSdk = 36
    defaultConfig {
        // This name can never change once the app is on the Play Store.
        applicationId = "com.designmasters.app"
        minSdk = 24
        targetSdk = 36
        versionCode = 8
        versionName = "1.7.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        // After buying a domain, change only this line and release a new version.
        buildConfigField("String", "SITE", "\"https://designmasters.pages.dev\"")
    }
    buildFeatures { compose = true; buildConfig = true }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlin { jvmToolchain(17) }
    // The signing key lives only with the owner and in GitHub secrets (KEYSTORE_B64, KEYSTORE_PASS), never in this code.
    val ks = System.getenv("KEYSTORE_FILE")
    if (!ks.isNullOrEmpty()) signingConfigs.create("play") {
        storeFile = file(ks); storePassword = System.getenv("KEYSTORE_PASS"); keyAlias = "designmasters"; keyPassword = System.getenv("KEYSTORE_PASS")
    }
    buildTypes {
        release {
            if (!ks.isNullOrEmpty()) signingConfig = signingConfigs.getByName("play")
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        }
    }
    androidResources { localeFilters += listOf("en", "bn") }
    lint { abortOnError = true; checkReleaseBuilds = true }
}

dependencies {
    val bom = platform("androidx.compose:compose-bom:2025.09.00")
    implementation(bom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended:1.7.8")
    implementation("androidx.activity:activity-compose:1.11.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.9.4")
    implementation("androidx.core:core-ktx:1.17.0")
    implementation("androidx.work:work-runtime-ktx:2.10.5")
    implementation("androidx.core:core-splashscreen:1.0.1")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20250517")
    androidTestImplementation(bom)
    androidTestImplementation("androidx.test.ext:junit:1.3.0")
    androidTestImplementation("androidx.test:runner:1.7.0")
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
