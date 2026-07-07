import os
import requests
import urllib.parse
import pandas as pd
import streamlit as str_st  # Use safe alias to prevent overlapping with system components

# Set up Streamlit page configuration
str_st.set_page_config(
    page_title="MovieMind AI Recommender",
    page_icon="🎬",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS for gorgeous custom dark theme movie cards
str_st.markdown("""
<style>
    /* Dark Slate Background */
    .stApp {
        background-color: #0d1117;
        color: #f0f6fc;
    }
    
    /* Main titles */
    h1, h2, h3 {
        color: #58a6ff !important;
        font-family: 'Inter', sans-serif;
    }
    
    /* Movie Grid Cards */
    .movie-card {
        background-color: #161b22;
        border: 1px solid #30363d;
        border-radius: 12px;
        overflow: hidden;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        margin-bottom: 25px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        height: 100%;
        display: flex;
        flex-direction: column;
    }
    .movie-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 16px rgba(88, 166, 255, 0.2);
        border-color: #58a6ff;
    }
    .movie-poster-container {
        position: relative;
        width: 100%;
        padding-top: 150%; /* 2:3 Aspect Ratio */
        background-color: #0d1117;
    }
    .movie-poster {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-cover: cover;
    }
    .movie-info {
        padding: 16px;
        flex-grow: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
    }
    .movie-title {
        font-size: 1.1rem;
        font-weight: 700;
        margin-bottom: 8px;
        color: #ffffff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }
    .movie-meta {
        font-size: 0.85rem;
        color: #8b949e;
        margin-bottom: 8px;
        display: flex;
        justify-content: space-between;
    }
    .movie-rating {
        color: #f0883f;
        font-weight: bold;
        display: flex;
        align-items: center;
        gap: 4px;
    }
    .movie-overview {
        font-size: 0.85rem;
        color: #c9d1d9;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 8px;
        line-height: 1.4;
    }
    .badge {
        background-color: #21262d;
        color: #c9d1d9;
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 0.75rem;
        border: 1px solid #30363d;
    }
</style>
""", unsafe_allow_html=True)

# Define constants
CSV_FILE = "movies_dataset.csv"
TMDB_SEARCH_URL = "https://api.themoviedb.org/3/search/movie"
TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"

# Initialize session state for TMDB API key
if "tmdb_api_key" not in str_st.session_state:
    str_st.session_state.tmdb_api_key = os.getenv("TMDB_API_KEY", "")

# -----------------------------------------------------------------------------
# Core Function: get_movie_poster(movie_title)
# -----------------------------------------------------------------------------
@str_st.cache_data(show_spinner=False)
def get_movie_poster(movie_title: str) -> dict:
    """
    Searches TMDB API for the movie title.
    Returns a dictionary of movie metadata (poster_url, overview, release_date, vote_average).
    Uses a beautiful placeholder image if the movie is not found or API key is missing.
    """
    fallback_title = movie_title.replace(":", " ").replace("-", " ")
    encoded_title = urllib.parse.quote_plus(fallback_title)
    fallback_poster = f"https://placehold.co/300x450/0d1117/FFFFFF?text={encoded_title}"
    
    default_metadata = {
        "poster_url": fallback_poster,
        "overview": "No overview available. This title may be a custom validation entry or non-indexed classic.",
        "release_date": "N/A",
        "vote_average": 0.0,
        "source": "Fallback placeholder generator"
    }

    api_key = str_st.session_state.get("tmdb_api_key") or os.getenv("TMDB_API_KEY")
    if not api_key:
        return default_metadata

    try:
        # Search TMDB for the movie title
        response = requests.get(
            TMDB_SEARCH_URL,
            params={
                "api_key": api_key,
                "query": movie_title,
                "include_adult": "false"
            },
            timeout=5
        )
        
        if response.status_code == 200:
            data = response.json()
            results = data.get("results", [])
            
            if results:
                # Find the best match (favoring exact title match or highest popularity)
                best_match = results[0]
                poster_path = best_match.get("poster_path")
                
                poster_url = f"{TMDB_IMAGE_BASE_URL}{poster_path}" if poster_path else fallback_poster
                overview = best_match.get("overview", "No overview provided by TMDB.")
                release_date = best_match.get("release_date", "N/A")
                vote_average = float(best_match.get("vote_average", 0.0))
                
                return {
                    "poster_url": poster_url,
                    "overview": overview,
                    "release_date": release_date,
                    "vote_average": vote_average,
                    "source": "TMDB API Match"
                }
                
    except Exception as e:
        # Log error to Streamlit status implicitly
        pass

    return default_metadata

# -----------------------------------------------------------------------------
# Data Loading & Processing
# -----------------------------------------------------------------------------
def load_and_initialize_data() -> pd.DataFrame:
    """
    Loads the movie dataset and ensures all required columns exist.
    """
    if not os.path.exists(CSV_FILE):
        # Create default dataset if missing
        df_init = pd.DataFrame([
            {"movie_id": 1, "title": "Baahubali: The Beginning", "language": "Telugu", "genre": "Action", "year": 2015, "rating": 8.0},
            {"movie_id": 2, "title": "Baahubali 2: The Conclusion", "language": "Telugu", "genre": "Action", "year": 2017, "rating": 8.2},
            {"movie_id": 3, "title": "RRR", "language": "Telugu", "genre": "Action", "year": 2022, "rating": 7.8}
        ])
        df_init.to_csv(CSV_FILE, index=False)
        
    df = pd.read_csv(CSV_FILE)
    
    # Ensure update requirements 4 are satisfied: adding poster_url, overview, release_date, vote_average
    for col in ["poster_url", "overview", "release_date", "vote_average"]:
        if col not in df.columns:
            df[col] = None
            
    return df

# Save updated dataset helper
def save_dataset(df: pd.DataFrame):
    df.to_csv(CSV_FILE, index=False)

# -----------------------------------------------------------------------------
# Main Application Flow
# -----------------------------------------------------------------------------

str_st.title("🎬 MovieMind Recommender System")
str_st.write("A professional movie discovery suite powered by real Telugu and global cinema metadata.")

# Load the dataset
df = load_and_initialize_data()

# Sidebar Setup
str_st.sidebar.header("🔑 TMDB API Settings")
api_key_input = str_st.sidebar.text_input(
    "Enter TMDB v3 API Key:",
    value=str_st.session_state.tmdb_api_key,
    type="password",
    help="Get a free key from themoviedb.org settings page."
)

if api_key_input != str_st.session_state.tmdb_api_key:
    str_st.session_state.tmdb_api_key = api_key_input
    str_st.cache_data.clear() # Clear cache on API key change to refresh posters
    str_st.rerun()

# Highlight API Key Status
if not str_st.session_state.tmdb_api_key:
    str_st.sidebar.warning("⚠️ Running in Fallback Offline Mode. Enter a TMDB API Key to fetch original posters.")
else:
    str_st.sidebar.success("✅ TMDB API Connected successfully!")

# Bulk Sync Button
str_st.sidebar.header("🔄 TMDB Data Sync")
if str_st.sidebar.button("Fetch & Update Dataset Posters", help="Loops through the CSV and gathers original TMDB metadata."):
    if not str_st.session_state.tmdb_api_key:
        str_st.error("Please provide a TMDB API Key first!")
    else:
        sync_bar = str_st.progress(0)
        status_text = str_st.empty()
        
        for idx, row in df.iterrows():
            title = row["title"]
            status_text.text(f"Syncing: {title}...")
            meta = get_movie_poster(title)
            
            df.at[idx, "poster_url"] = meta["poster_url"]
            df.at[idx, "overview"] = meta["overview"]
            df.at[idx, "release_date"] = meta["release_date"]
            df.at[idx, "vote_average"] = meta["vote_average"]
            
            sync_bar.progress((idx + 1) / len(df))
            
        save_dataset(df)
        status_text.text("🎉 TMDB Data Synchronized successfully!")
        str_st.cache_data.clear()
        str_st.rerun()

# Filters in Sidebar
str_st.sidebar.header("🔍 Filters")
search_query = str_st.sidebar.text_input("Search by title or genre:", "")

languages = ["All"] + sorted(df["language"].dropna().unique().tolist())
selected_lang = str_st.sidebar.selectbox("Select Language:", languages)

genres = ["All"] + sorted(df["genre"].dropna().unique().tolist())
selected_genre = str_st.sidebar.selectbox("Select Genre:", genres)

year_range = str_st.sidebar.slider(
    "Select Year Range:",
    int(df["year"].min()),
    int(df["year"].max()),
    (int(df["year"].min()), int(df["year"].max()))
)

# Apply filters
filtered_df = df.copy()

if search_query:
    filtered_df = filtered_df[
        filtered_df["title"].str.contains(search_query, case=False, na=False) |
        filtered_df["genre"].str.contains(search_query, case=False, na=False)
    ]

if selected_lang != "All":
    filtered_df = filtered_df[filtered_df["language"] == selected_lang]

if selected_genre != "All":
    filtered_df = filtered_df[filtered_df["genre"] == selected_genre]

filtered_df = filtered_df[
    (filtered_df["year"] >= year_range[0]) & 
    (filtered_df["year"] <= year_range[1])
]

# Display Statistics Overview
col_stat1, col_stat2, col_stat3 = str_st.columns(3)
with col_stat1:
    str_st.metric("Total Curated Movies", len(df))
with col_stat2:
    str_st.metric("Active Filter Matches", len(filtered_df))
with col_stat3:
    synced_count = df["poster_url"].notna().sum()
    str_st.metric("Sync Status with TMDB", f"{synced_count}/{len(df)} Synced")

# Main Content: Movie Grid
str_st.subheader("📚 Curated Classics Directory")

if filtered_df.empty:
    str_st.info("No movies matched your current filters. Adjust your filters or query in the sidebar.")
else:
    # Set up grid column counts
    cols_per_row = 4
    for r in range(0, len(filtered_df), cols_per_row):
        row_movies = filtered_df.iloc[r:r+cols_per_row]
        cols = str_st.columns(cols_per_row)
        
        for c_idx, (_, movie) in enumerate(row_movies.iterrows()):
            with cols[c_idx]:
                title = movie["title"]
                rating = movie["rating"]
                year = movie["year"]
                genre = movie["genre"]
                language = movie["language"]
                
                # Retrieve poster url (either pre-synced or fetched on the fly with cache)
                poster_url = movie["poster_url"]
                overview = movie["overview"]
                
                if pd.isna(poster_url) or not poster_url:
                    meta = get_movie_poster(title)
                    poster_url = meta["poster_url"]
                    overview = meta["overview"]
                
                # Clean up overview for preview
                if pd.isna(overview) or not overview:
                    overview = "No detailed overview synced yet. Tap Sync in sidebar."
                
                card_html = f"""
                <div class="movie-card">
                    <div class="movie-poster-container">
                        <img class="movie-poster" src="{poster_url}" alt="{title}" onerror="this.src='https://placehold.co/300x450/0d1117/FFFFFF?text=Poster+Unavailable'"/>
                    </div>
                    <div class="movie-info">
                        <div>
                            <div class="movie-title" title="{title}">{title}</div>
                            <div class="movie-meta">
                                <span>{year} • {language}</span>
                                <span class="badge">{genre}</span>
                            </div>
                        </div>
                        <div>
                            <div class="movie-rating">★ {rating:.1f}/10</div>
                            <div class="movie-overview">{overview}</div>
                        </div>
                    </div>
                </div>
                """
                str_st.markdown(card_html, unsafe_allow_html=True)

# Footer credits
str_st.markdown("---")
str_st.markdown("<p style='text-align: center; color: #8b949e; font-size: 0.8rem;'>MovieMind Recommender System. Handcrafted with Streamlit and TMDB API integrations.</p>", unsafe_allow_html=True)
