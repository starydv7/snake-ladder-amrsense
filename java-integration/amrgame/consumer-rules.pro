# The game page calls these methods through JavaScript. Keep them when the app is minified.
-keepclassmembers class org.amrsense.amrgame.AmrGameActivity$JsBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
