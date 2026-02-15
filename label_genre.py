import pandas as pd
import os

# --- SETUP PATHS ---
current_dir = os.path.dirname(os.path.abspath(__file__))
csv_path = os.path.join(current_dir, "spotify_millsongdata.csv")

# --- GENRE KEYWORDS ---
# Define your genres and the keywords that signal them
genre_keywords = {
    "sad": [
        "sad", "cry", "tears", "lonely", "pain", "hurt", "alone", "broken", 
        "sorrow", "grief", "miss you", "goodbye", "died", "death", "blue", 
        "rain", "dark", "empty", "heartbreak"
    ],
    "happy": [
        "happy", "joy", "smile", "laugh", "good", "fun", "party", "dance", 
        "shine", "love", "wonderful", "sun", "bright", "celebrate", "friends", 
        "excitement", "glad", "cheerful"
    ],
    "romantic": [
        "love", "heart", "kiss", "baby", "forever", "together", "soul", 
        "beautiful", "darling", "sweet", "hold me", "passion", "romance", 
        "adore", "cherish"
    ],
    "party": [
        "party", "dance", "drink", "club", "night", "move", "shake", "beat", 
        "celebrate", "dj", "music", "rhythm", "groove", "tonight", "floor", 
        "hands up"
    ],
    "rock": [
        "rock", "roll", "guitar", "drum", "wild", "loud", "scream", "rage", 
        "fire", "burn", "power", "noise", "metal", "heavy"
    ],
    "inspirational": [
        "hope", "dream", "believe", "strength", "rise", "fight", "win", 
        "success", "future", "world", "change", "light", "faith", "courage"
    ]
}

def determine_genre(text):
    """
    Analyzes text and returns the best fitting genre.
    It counts keyword matches and picks the genre with the most hits.
    """
    if not isinstance(text, str):
        return "pop" # Default fallback

    text = text.lower()
    scores = {genre: 0 for genre in genre_keywords}

    for genre, keywords in genre_keywords.items():
        for keyword in keywords:
            # Simple count of keyword occurrences
            scores[genre] += text.count(keyword)
    
    # Find the genre with the highest score
    best_genre = max(scores, key=scores.get)
    
    # If no keywords matched at all, default to 'pop'
    if scores[best_genre] == 0:
        return "pop"
        
    return best_genre

# --- MAIN EXECUTION ---
print("Loading dataset...")
try:
    # Load the CSV
    df = pd.read_csv(csv_path, on_bad_lines='skip', engine='python')
    print(f"Original Data Loaded: {df.shape}")

    # Apply the genre determination logic
    print("Analyzing lyrics to assign genres...")
    df['genre'] = df['text'].apply(determine_genre)

    # Show some examples
    print("\n--- Example Classifications ---")
    print(df[['song', 'genre']].head(10))
    
    print("\n--- Genre Distribution ---")
    print(df['genre'].value_counts())

    # Save the updated CSV
    df.to_csv(csv_path, index=False)
    print(f"\n✅ Success! Updated dataset saved to: {csv_path}")
    print("You can now run 'python train_model.py' if you want to re-train your recommendations based on this new data structure (optional, but good for consistency).")

except Exception as e:
    print(f"❌ Error: {e}")