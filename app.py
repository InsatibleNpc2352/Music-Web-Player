import pickle
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
import spotipy
from spotipy.oauth2 import SpotifyClientCredentials
import random
import os
import requests
import re

app = Flask(__name__)
CORS(app)

# --- Spotify Config ---
CLIENT_ID = "a768fd28d0fa40f1a7e7ed06bd01557e"
CLIENT_SECRET = "3865e042b376429eb12e0b705fa06d49"

try:
    client_credentials_manager = SpotifyClientCredentials(client_id=CLIENT_ID, client_secret=CLIENT_SECRET)
    sp = spotipy.Spotify(client_credentials_manager=client_credentials_manager)
    print("✅ Spotify Client Initialized")
except:
    sp = None

# --- Load Data ---
current_dir = os.path.dirname(os.path.abspath(__file__))
try:
    music = pickle.load(open(os.path.join(current_dir, 'df.pkl'), 'rb'))
    similarity = pickle.load(open(os.path.join(current_dir, 'similarity.pkl'), 'rb'))
    print("✅ Data Loaded")
except:
    music = pd.DataFrame()
    similarity = []

# --- Helper Functions ---

def get_spotify_data(song_name, artist_name):
    if not sp: return None
    try:
        search_query = f"{song_name} {artist_name}"
        results = sp.search(q=search_query, type="track", limit=1)
        if results and results["tracks"]["items"]:
            track = results["tracks"]["items"][0]
            return {
                "cover": track["album"]["images"][0]["url"],
                "title": track["name"],
                "artist": track["artists"][0]["name"],
                "album": track["album"]["name"]
            }
    except:
        pass
    return None

def format_song(row, spotify_data):
    title = spotify_data['title'] if spotify_data else row['song']
    artist = spotify_data['artist'] if spotify_data else row['artist']
    cover = spotify_data['cover'] if spotify_data else "https://i.postimg.cc/0QNxYz4V/social.png"
    
    return {
        "id": int(row.name) if hasattr(row, 'name') else random.randint(1, 100000),
        "title": title,
        "artist": artist,
        "cover": cover,
    }

# --- Routes ---

@app.route('/api/songs', methods=['GET'])
def get_songs():
    if music.empty: return jsonify([])
    sample = music.sample(12)
    data = [format_song(row, get_spotify_data(row['song'], row['artist'])) for _, row in sample.iterrows()]
    return jsonify(data)

@app.route('/api/search', methods=['GET'])
def search():
    query = request.args.get('q', '').lower()
    if not query: return jsonify([])
    mask = music['song'].str.lower().str.contains(query) | music['artist'].str.lower().str.contains(query)
    results = music[mask].head(8)
    data = [format_song(row, get_spotify_data(row['song'], row['artist'])) for _, row in results.iterrows()]
    return jsonify(data)

@app.route('/api/recommend', methods=['POST'])
def recommend():
    song_name = request.json.get('song')
    matches = music[music['song'].str.lower() == song_name.lower()]
    if matches.empty: return jsonify([]), 404
    idx = matches.index[0]
    distances = sorted(list(enumerate(similarity[idx])), reverse=True, key=lambda x: x[1])[1:6]
    data = [format_song(music.iloc[i[0]], get_spotify_data(music.iloc[i[0]].song, music.iloc[i[0]].artist)) for i in distances]
    return jsonify(data)

# --- NEW: YouTube Proxy Endpoint ---
@app.route('/api/youtube', methods=['GET'])
def get_youtube_id():
    query = request.args.get('q')
    if not query: return jsonify({"error": "No query"}), 400
    
    # Simple scraper to get the first video ID
    # Uses generic search page. NOTE: This can be brittle if YouTube changes layout.
    # A robust app would use the official API Key, but this works for prototypes.
    try:
        search_url = f"https://www.youtube.com/results?search_query={query}"
        response = requests.get(search_url)
        # Regex to find the first video ID
        video_ids = re.findall(r"watch\?v=(\S{11})", response.text)
        if video_ids:
            return jsonify({"videoId": video_ids[0]})
        else:
            return jsonify({"error": "No video found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)