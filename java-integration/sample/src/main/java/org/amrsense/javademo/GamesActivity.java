package org.amrsense.javademo;

import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import org.amrsense.amrgame.AmrGame;

/** Stand-in for the AMRsense app's Games section: Infection Escape plus the new game. */
public class GamesActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        LinearLayout list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        list.setPadding(dp(16), dp(16), dp(16), dp(16));
        list.setBackgroundColor(Color.parseColor("#FDF8EF"));

        list.addView(card(0, "Infection Escape", "Your existing game", v ->
                Toast.makeText(this, "Infection Escape opens here in the real app", Toast.LENGTH_SHORT).show()));

        // The only line the real app needs:
        list.addView(card(org.amrsense.amrgame.R.drawable.amr_snl_icon, getString(org.amrsense.amrgame.R.string.amr_game_title),
                getString(org.amrsense.amrgame.R.string.amr_game_subtitle), v ->
                        AmrGame.open(this, DemoApp.DEMO_USER, null, "Asha")));
        setContentView(list);
    }

    private LinearLayout card(int icon, String title, String subtitle, android.view.View.OnClickListener click) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setPadding(dp(14), dp(14), dp(14), dp(14));
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(Color.WHITE);
        bg.setCornerRadius(dp(18));
        bg.setStroke(dp(1), Color.parseColor("#EADFC8"));
        row.setBackground(bg);
        row.setClickable(true);
        row.setOnClickListener(click);
        if (icon != 0) {
            ImageView img = new ImageView(this);
            img.setImageResource(icon);
            row.addView(img, new LinearLayout.LayoutParams(dp(56), dp(56)));
        }
        LinearLayout text = new LinearLayout(this);
        text.setOrientation(LinearLayout.VERTICAL);
        text.setPadding(dp(12), 0, 0, 0);
        TextView t = new TextView(this);
        t.setText(title);
        t.setTextSize(18);
        t.setTextColor(Color.parseColor("#2B2118"));
        t.setTypeface(t.getTypeface(), android.graphics.Typeface.BOLD);
        TextView s = new TextView(this);
        s.setText(subtitle);
        s.setTextColor(Color.parseColor("#7A6A55"));
        text.addView(t);
        text.addView(s);
        row.addView(text);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.bottomMargin = dp(12);
        row.setLayoutParams(lp);
        return row;
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }
}
