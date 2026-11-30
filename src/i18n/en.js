export default {
  // Common
  back: 'Back', step: 'Step {cur}/{total}', continue: 'Continue', loading: 'Loading…', close: 'Close', listen: '🔊 Listen',
  locked: 'Locked', start: 'START',

  // Language
  lang_title: 'Choose your language', lang_sub: 'You can change it later in Settings',

  // Home
  home_kicker: 'AMRSENSE', home_title: 'Awareness Game', home_sub: 'Snake & Ladder · Play, Learn & Stop AMR',
  feat_q: '200 AMR questions', feat_p: '1–4 players', feat_off: 'Works offline',
  resume_title: 'Game in progress', resume_info: '{n} players · {name}\'s turn', resume_btn: '▶ Resume game', resume_discard: 'Discard saved game',
  play_now: '▶  Play now', new_game: '✨ Start a new game', play_note: 'You choose the players, avatars and colours',
  quick_title: '⚡ Quick play · one tap', quick_2p: '2 Players', quick_bot: 'vs Computer',
  daily_title: 'Today\'s AMR question', daily_done: 'Done for today. Come back tomorrow!', daily_go: 'Answer',
  streak: '🔥 {n} day streak', streak_none: '🔥 Start your streak', streak_best: 'Best {n}',
  nav_cards: 'AMR Cards', nav_settings: 'Settings', cards_count: '{n}/{total}',
  daily_correct: 'Correct! 🔥 {n} day streak', daily_wrong: 'Not quite, but your streak continues! 🔥 {n}',

  // Quiz
  quiz_cpu: 'Computer is thinking…', quiz_correct: 'Correct! +{points} points', quiz_wrong: 'Not quite. No penalty, keep learning!',
  reward_extra: '🎲 Reward card: Extra roll!', reward_shield: '🛡️ Reward card: Vaccine Shield! It blocks your next superbug bite.',

  // Snake / ladder / shield / finish
  snake_chip: 'Superbug bite · {from} → {to}', snake_btn: 'Got it', lesson: 'AMR lesson',
  ladder_chip: 'Good habit · {from} → {to}', ladder_lesson: 'AMR lesson · +{points} points', ladder_btn: 'Awesome',
  shield_chip: 'Vaccine Shield', shield_title: 'Shield saved you!', shield_text: '{name}\'s Vaccine Shield blocked the superbug on square {from}. No slide down!', shield_btn: 'Great!',
  finish_title: '{name} reached 100!', finish_text: 'Finished in position {rank}. Bonus +{bonus} points.',

  // Board
  st_turn: '{name}\'s turn', st_rolling: '{name} is rolling…', st_rolled: '{name} rolled {n}', st_cpu: 'Computer is playing…', st_tap: '{name}, tap the dice!',
  dice_tap: 'TAP · {s}s', dice_rolling: 'Rolling…', dice_moving: 'Moving…', dice_cpu: 'CPU…', dice_paused: 'Paused', dice_wait: 'Wait',
  toast_exact: 'Need an exact roll to reach 100', toast_timeout: '⏰ Time up! {name} missed this turn', toast_extra: '🎲 Extra roll for {name}!',
  fx_snake: '🐍 Superbug bite!', fx_ladder: '🪜 Climb up!', fx_shield: '🛡️ Blocked!',
  roll_pop: '{name} rolled', sq: 'Sq {n}', pts: '{n} pts', level_n: 'Level {n}', shield_have: '🛡️',
  paused_title: 'Game paused', paused_text: 'Your game is saved. The turn timer is stopped.', resume: '▶ Resume',
  sound_on: '🔊 Sound on', sound_off: '🔇 Sound off', music_on: '🎵 Music on', music_off: '🎵 Music off', save_exit: '💾 Save & exit',
  tut1_t: 'Tap the dice', tut1_b: 'When it is your turn, tap the dice. You have 15 seconds, or your turn passes to the next player.',
  tut2_t: 'Blue ? squares', tut2_b: 'Land on a blue ? to answer an AMR question. A right answer wins a reward card: an extra roll or a Vaccine Shield.',
  tut3_t: 'Snakes and ladders', tut3_b: 'Snakes are superbugs that pull you down. Ladders are good habits that lift you up.',
  tut_next: 'Next', tut_go: 'Let\'s play!',

  // Game mode
  mode_title: 'How do you want to play?', mode_sub: 'Tap one option', mode_choose: 'Choose how to play',
  mode_single_t: 'Play vs Computer', mode_single_b: 'Solo', mode_single_x: 'You against a computer opponent. You choose how strong it is.',
  mode_local_t: 'Play with Friends & Family', mode_local_b: '2–4', mode_local_x: 'Take turns on this one phone. You choose 2, 3 or 4 players.',
  mode_ch_t: 'AMR Learning Challenge', mode_ch_b: 'Learn', mode_ch_x: 'More AMR questions. Play alone vs computer or with up to 4 players.',
  mode_camp_t: 'Classroom / Health camp', mode_camp_b: 'Teams', mode_camp_x: 'A teacher or health worker runs a group game with 2–4 teams. A scoreboard keeps the score across games.',

  // Player count
  count_title: 'Who is playing?', count_sub_local: 'Friends & Family – same phone', count_sub_ch: 'AMR Learning Challenge', count_sub_camp: 'Classroom / Health camp',
  c1_t: 'Me vs Computer', c1_x: 'One player + computer', c2_t: '2 Players', c2_x: 'You and a friend', c3_t: '3 Players', c3_x: 'Three-way challenge', c4_t: '4 Players', c4_x: 'Full group game',
  t2_t: '2 Teams', t3_t: '3 Teams', t4_t: '4 Teams', team_x: 'Teams take turns',
  count_next: 'Continue to player setup', count_choose: 'Choose number of players',
  count_note_bot: 'You will play against the computer.', count_note_n: '{n} players will share this phone.', count_note_more: 'Each player chooses an avatar and colour next.', count_none: 'Nothing is selected yet. Tap a card.',

  // Player setup
  setup_title: 'Create your players', setup_sub: 'Every player picks an avatar, then a colour', setup_next: 'Continue to settings', setup_ready: '{ready} of {total} ready · pick avatar & colour',
  name_ph: '{name} (name optional)', ready_ok: '✔ Ready', step1: 'Step 1 · Choose avatar', step2: 'Step 2 · Choose token colour',
  colour_is: 'Colour: {c}', colour_taken: 'Colours marked ✕ are taken by another player.', taken: 'taken',
  bot_title: 'Computer opponent', bot_sub: 'You choose its look too',
  grp_kids: 'Girls & Boys', grp_adults: 'Women & Men', grp_heroes: 'Health heroes', grp_animals: 'Animals', grp_rewards: 'Rewards',
  unlock_at: 'Finish Level {n}', player_n: 'Player {n}', team_n: 'Team {n}', computer: 'Computer',
  col_red: 'Red', col_blue: 'Blue', col_yellow: 'Yellow', col_green: 'Green', col_purple: 'Purple', col_orange: 'Orange', col_pink: 'Pink', col_teal: 'Teal',

  // Game settings
  gs_title: 'Customise your game', gs_sub: 'Choose a level and how you want to play', gs_start: '🚀 Start Level {n}', gs_level: 'Level', gs_level_hint: '{tag}. Finish a level to unlock the next one.',
  gs_bot: 'Computer skill', bot_easy: 'Easy', bot_easy_x: 'Plays gently', bot_med: 'Medium', bot_med_x: 'Sometimes wrong', bot_hard: 'Hard', bot_hard_x: 'Usually right',
  gs_freq: 'AMR question frequency', fq_light: 'Light', fq_light_x: '5 questions', fq_std: 'Standard', fq_std_x: '10 questions', fq_learn: 'Learning', fq_learn_x: '20 questions',
  gs_dur: 'Game duration', du_quick: 'Quick', du_quick_x: 'First to 100 wins', du_std: 'Standard', du_std_x: 'Half the players finish', du_ext: 'Extended', du_ext_x: 'Full ranking',
  gs_rule: 'Winning rule', ru_exact: 'Exact 100', ru_exact_x: 'Need exact roll to finish', ru_bounce: 'Bounce back', ru_bounce_x: 'Overshoot bounces back',
  gs_six: 'Extra roll on six', six_off: 'Off', six_off_x: 'Simple', six_on: 'On', six_on_x: 'Traditional',

  // Levels
  lv1_name: 'Beginner', lv1_tag: 'Basics of antibiotics, germs and hygiene',
  lv2_name: 'Explorer', lv2_tag: 'Doctors, vaccines and everyday choices',
  lv3_name: 'Expert', lv3_tag: 'Resistance, One Health and the environment',
  lv4_name: 'AMR Champion', lv4_tag: 'The toughest AMR questions',

  // App settings
  as_title: 'Settings', as_sub: 'Language, sound and accessibility', as_lang: 'Language',
  as_sound: 'Sound effects', as_sound_x: 'Dice, snakes, ladders', as_music: 'Music', as_music_x: 'Soft background music',
  as_haptics: 'Vibration', as_haptics_x: 'Feel the dice and snake bites', as_read: 'Read aloud', as_read_x: 'Questions and facts are read out',
  as_read_missing: 'This phone has no {lang} voice yet. Add it in Android Settings → Text-to-speech.',
  as_shake: 'Shake to roll', as_shake_x: 'Shake the phone to roll the dice',
  as_text: 'Text size', tx_normal: 'Normal', tx_large: 'Large', tx_xl: 'Extra large',
  as_shapes: 'Colour-blind shapes', as_shapes_x: 'Show a shape on every token', as_motion: 'Less animation', as_motion_x: 'For slow phones or motion sickness',
  as_easy: 'Easy mode', as_easy_x: 'Large text and read aloud, in one tap', as_easy_btn: '👵 Turn on easy mode',
  as_style: 'Style', as_dice: 'Dice', as_board: 'Board',
  dice_classic: 'Classic', dice_gold: 'Gold', dice_emerald: 'Emerald', dice_royal: 'Royal',
  board_classic: 'Classic', board_festival: 'Festival', board_night: 'Night', board_royal: 'Royal',
  as_note: 'This game is for AMR awareness. Always follow your doctor\'s advice.',

  // Cards
  cards_title: 'AMR Cards', cards_sub: '{n} of {total} collected. Land on snakes and ladders to collect them.', card_locked: 'Not found yet',
  card_snake: 'Superbug', card_ladder: 'Good habit', card_new: '🃏 New AMR card!',

  // Results
  res_title: 'Level {n} complete!', res_wins: '{name} wins', res_unlocked: 'Level {n} · {name} unlocked! Harder AMR questions, more points.', res_all: 'You finished every level. You are an AMR Champion!',
  res_reached: 'Reached 100', res_stopped: 'Stopped at {n}', res_knowledge: '🧠 Knowledge: {c}/{a} correct ({p}%)', res_noq: '🧠 No questions answered',
  res_note: 'Game points are for fun. Knowledge accuracy shows how well each player answered AMR questions.',
  res_next: '{icon} Next: Level {n} · {name}', res_home: '🏠 Home', res_replay: '🔁 Replay level', res_share: '📤 Share on WhatsApp', res_cert: '📜 Certificate',
  res_new: '🎁 New unlocked!', rw_avatar: 'Avatar: {name}', rw_dice: 'Dice: {name}', rw_board: 'Board: {name}',
  camp_board: '🏫 Camp scoreboard', camp_games: '{n} games played', camp_wins: '{n} wins', camp_pts: '{n} pts', camp_reset: 'Reset scoreboard',
  share_text: '{name} won Level {n} in the AMRsense Awareness Game! 🧠 {c}/{a} AMR answers correct. Play, learn and stop AMR.',
  share_text_noq: '{name} won Level {n} in the AMRsense Awareness Game! Play, learn and stop AMR.',
  sc_won: '{name} won!', sc_amr: 'AMR answers: {c}/{a} correct', sc_tag: 'Play · Learn · Stop AMR',
  cert_title: 'Certificate of Achievement', cert_given: 'This certificate is proudly awarded to', cert_for: 'for completing all 4 levels of the AMRsense Awareness Game and becoming an', cert_champ: 'AMR Champion', cert_date: 'Date: {d}',
  share_fail: 'Could not share. The image was saved instead.',

  // Achievements
  ach_champion: 'Game Champion', ach_ladder: 'Ladder Climber', ach_survivor: 'Snake Survivor', ach_shield: 'Shield Hero', ach_learner: 'Curious Learner', ach_master: 'AMR Quiz Master', ach_perfect: 'Perfect Score',

  // Mascots
  mascot_good: 'Dr. Dhaal', mascot_bad: 'Superbug',

  // Avatars
  av_girl: 'Girl', av_boy: 'Boy', av_child: 'Child', av_student_girl: 'Student (girl)', av_student_boy: 'Student (boy)',
  av_woman: 'Woman', av_man: 'Man', av_hijab: 'Woman with headscarf', av_turban: 'Man with turban', av_person: 'Person', av_grandma: 'Grandmother', av_grandpa: 'Grandfather',
  av_doctor_w: 'Doctor (woman)', av_doctor_m: 'Doctor (man)', av_scientist: 'Scientist', av_farmer_w: 'Farmer (woman)', av_farmer_m: 'Farmer (man)', av_teacher: 'Teacher', av_heroine: 'Super heroine', av_hero: 'Superhero',
  av_tiger: 'Tiger', av_lion: 'Lion', av_panda: 'Panda', av_elephant: 'Elephant', av_peacock: 'Peacock', av_cow: 'Cow',
  av_robot: 'Robot', av_alien: 'Alien', av_cyborg: 'Cyborg', av_ufo: 'Spaceship',
  av_asha: 'ASHA health worker', av_vet: 'Vet', av_champion: 'AMR Champion',

  // Levels round 3
  w1: 'Village', w2: 'Hospital', w3: 'Farm', w4: 'Superbug\'s lair',
  new_l1: 'Learn the basics. A right answer wins a reward card.',
  new_l2: 'New: 3 right answers in a row = Combo bonus +15 points!',
  new_l3: 'New: after a right answer, you choose your reward card.',
  new_l4: 'New: the Superbug boss sits on the board. Land on it and you are pushed back 10 squares!',
  map_title: 'Choose a level', map_sub: 'Earn ⭐⭐ in a level to open the next world', map_lock: 'Get ⭐⭐ in Level {n}', map_play: 'Play', map_new: 'New',
  intro_new: 'New in this level', intro_go: 'Let\'s go!',
  stars_title: 'Your stars', stars_ok: '⭐⭐ earned! Level {n} is open.', stars_need: 'Get ⭐⭐ (60% AMR answers right) to open Level {n}.', stars_tip: 'Answer AMR questions correctly to earn stars.', stars_best: 'Best: {s}',
  combo: '🔥 Combo x3! +{n} bonus points',
  choose_title: 'Choose your reward card', choose_extra: '🎲 Extra roll', choose_shield: '🛡️ Vaccine Shield', choose_have: 'You already have a shield',
  boss_chip: 'Superbug boss · {from} → {to}', boss_title: 'Superbug attack!', boss_text: '{name} landed on the Superbug and was pushed back to square {to}.',
  boss_fact: 'Superbugs spread when antibiotics are misused. Prevention and wise use keep them away.', boss_btn: 'Got it', boss_moved: '🦠 The Superbug moved to square {n}',
  boss_block: '{name}\'s Vaccine Shield blocked the Superbug boss!', fx_boss: '🦠 Superbug attack!',
  gs_level_now: 'Level {n} · {world}', ach_combo: 'Combo Star'
};
