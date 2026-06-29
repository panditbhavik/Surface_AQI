import streamlit as st
import pandas as pd
import numpy as np
import plotly.graph_objects as go
import pydeck as pdk
import folium
from folium.plugins import Geocoder
from streamlit_folium import st_folium
import math

# --- PAGE CONFIG ---
st.set_page_config(
    page_title="GeoAI Air Quality",
    page_icon="🌍",
    layout="wide",
    initial_sidebar_state="expanded",
)

# --- CSS INJECTION (Streamlit Framework Pattern) ---
css = """
<style>
:root {
    --bg: #09090b;
    --bg-subtle: #0c0c0f;
    --card: #1e293b;
    --card-hover: #131316;
    --border: #334155;
    --border-subtle: #1e293b;
    --text: #fafafa;
    --text-muted: #94a3b8;
    --text-dim: #cbd5e1;
    --accent: #3b82f6;
    --green: #22c55e;
    --green-muted: rgba(34,197,94,0.12);
    --red: #ef4444;
    --red-muted: rgba(239,68,68,0.12);
    --amber: #f59e0b;
    --amber-muted: rgba(245,158,11,0.12);
    --radius: 10px;
}

header[data-testid="stHeader"], footer { display: none !important; }
html, body, [data-testid="stAppViewContainer"], [data-testid="stApp"], .main, .block-container {
    background-color: var(--bg) !important;
    color: var(--text) !important;
    font-family: 'DM Sans', -apple-system, sans-serif !important;
}

.metric-card { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.25rem; }
.metric-label { font-size: 0.85rem; color: var(--text-muted); font-weight: 500; }
.metric-value { font-size: 1.75rem; font-weight: 700; color: var(--text); }

.chart-wrap { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.2rem; }
.chart-title { font-size: 1rem; font-weight: 600; color: var(--text); margin-bottom: 0.5rem; }
.chart-subtitle { font-size: 0.8rem; color: var(--text-dim); margin-bottom: 1rem; }

.source-item { background: var(--card); padding: 1rem; border-radius: var(--radius); margin-bottom: 1rem; border-left: 4px solid var(--accent); }
.source-title { font-size: 1.1rem; font-weight: 600; color: var(--text); }
.source-meta { font-size: 0.85rem; color: var(--accent); margin: 0.2rem 0; }
</style>
"""
st.markdown(css, unsafe_allow_html=True)

# --- HELPER FUNCTIONS ---
def metric_card(label, value):
    return f"""
    <div class="metric-card">
        <div class="metric-label">{label}</div>
        <div class="metric-value">{value}</div>
    </div>
    """

def hex_to_rgb(h):
    """Convert hex color to RGBA list for PyDeck."""
    h = h.lstrip('#')
    return [int(h[i:i+2], 16) for i in (0, 2, 4)] + [200]

def generate_mock_grid(layer="aqi", date_index=4):
    data = []
    lat_start, lat_end = 8.0, 37.0
    lng_start, lng_end = 68.0, 97.0
    step = 1.0
    
    # Simulate temporal spread based on date index (0 to 8)
    spread_factor = 1.0 + (date_index * 0.15)
    
    hotspots = [
        {"lat": 28.6, "lng": 77.2, "intensity": 1.0 * spread_factor}, # Delhi
        {"lat": 19.0, "lng": 72.8, "intensity": 0.9 * spread_factor}, # Mumbai
        {"lat": 13.0, "lng": 80.2, "intensity": 0.6 * spread_factor}, # Chennai
        {"lat": 22.5, "lng": 88.3, "intensity": 0.8 * spread_factor}, # Kolkata
        {"lat": 12.9, "lng": 77.6, "intensity": 0.5 * spread_factor}, # Bangalore
        {"lat": 17.3, "lng": 78.4, "intensity": 0.4 * spread_factor}, # Hyderabad
        {"lat": 30.5, "lng": 75.5, "intensity": 0.8 * spread_factor}, # Punjab
        {"lat": 26.5, "lng": 80.3, "intensity": 0.7 * spread_factor}, # Kanpur
        {"lat": 25.6, "lng": 85.1, "intensity": 0.6 * spread_factor}, # Patna
        {"lat": 23.0, "lng": 72.6, "intensity": 0.7 * spread_factor}, # Ahmedabad
    ]
    
    def is_in_india(lat, lng):
        # Rough geographical filtering to avoid filling the ocean with dots
        if lat < 20.0 and lng < 72.0: return False # Arabian Sea
        if lat < 16.0 and lng > 80.0: return False # Bay of Bengal
        if lat > 28.0 and lng > 88.0: return False # NE / China
        if lat > 32.0 and lng < 74.0: return False # NW / Pak / Afghan
        return True

    for lat in np.arange(lat_start, lat_end, step):
        for lng in np.arange(lng_start, lng_end, step):
            if not is_in_india(lat, lng):
                continue
                
            max_impact = 0
            for hs in hotspots:
                dist = math.sqrt((lat - hs["lat"])**2 + (lng - hs["lng"])**2)
                impact = hs["intensity"] / (dist + 0.5)
                if impact > max_impact: max_impact = impact
            
            # Add some noise
            np.random.seed(int(lat*100 + lng*10 + date_index))
            max_impact *= (0.8 + np.random.rand() * 0.4)
            
            if layer == "aqi":
                aqi = min(500, max(20, max_impact * 300))
                color = '#22c55e'
                if aqi > 50: color = '#eab308'
                if aqi > 100: color = '#f97316'
                if aqi > 200: color = '#ef4444'
                if aqi > 300: color = '#b91c1c'
                if aqi > 400: color = '#7f1d1d'
                data.append({"lat": lat, "lng": lng, "value": aqi, "color": color})
            else:
                hcho = max_impact * 12
                if hcho > 4:
                    data.append({"lat": lat, "lng": lng, "value": hcho, "color": '#ec4899', "opacity": min(1, hcho/15)})
    return data

# --- SIDEBAR & CONTROLS ---
dates = ['Oct 1, 2023', 'Oct 8, 2023', 'Oct 15, 2023', 'Oct 22, 2023', 'Oct 29, 2023', 'Nov 5, 2023', 'Nov 12, 2023', 'Nov 19, 2023', 'Nov 26, 2023']

with st.sidebar:
    st.markdown("## 🌍 GeoAI Air Quality")
    st.markdown("Dashboard simulating CNN-LSTM surface PM2.5/NO2 predictions and HCHO hotspot mapping.")
    
    st.markdown("---")
    st.markdown("### 📅 Temporal Controls")
    selected_date = st.select_slider(
        "Select Date (Post-Harvest Season)",
        options=dates,
        value='Oct 29, 2023'
    )
    date_idx = dates.index(selected_date)
    
    st.markdown("---")
    st.markdown("### 📍 Regional Hotspots")
    
    # Dynamic values based on date index
    delhi_aqi = min(500, int(250 + (date_idx * 35)))
    kanpur_aqi = min(500, int(180 + (date_idx * 25)))
    
    mumbai_aqi = min(500, int(150 + (date_idx * 15)))
    
    st.markdown(f"""
    **Delhi**: {delhi_aqi} AQI ↗  
    **Kanpur**: {kanpur_aqi} AQI ↗  
    **Mumbai**: {mumbai_aqi} AQI ↗  
    **Chennai**: 95 AQI ↘
    """)

# --- MAIN APP ---

tab1, tab2, tab3, tab4 = st.tabs(["Wind: Surface AQI", "Flame: HCHO Anomalies", "Cube: 3D Spatial Analysis (New!)", "Database: Data Sources"])

with tab1:
    st.markdown(f"### Surface AQI (CNN-LSTM) - {selected_date}")
    col1, col2 = st.columns([3, 1])
    
    grid_aqi = generate_mock_grid("aqi", date_idx)
    
    with col1:
        # Map
        m = folium.Map(location=[22.0, 80.0], zoom_start=4, tiles="CartoDB dark_matter")
        Geocoder().add_to(m)
        for cell in grid_aqi:
            folium.Circle(
                location=[cell["lat"], cell["lng"]],
                radius=35000,
                color=cell["color"],
                fill=True,
                fill_opacity=0.4,
                weight=0,
                tooltip=f"AQI: {cell['value']:.1f}"
            ).add_to(m)
        st_folium(m, width=900, height=500, returned_objects=[], key="aqi_map")
        
    with col2:
        st.markdown("<div class='chart-wrap'>", unsafe_allow_html=True)
        st.markdown("<div class='chart-title'>Model Metrics</div>", unsafe_allow_html=True)
        st.markdown("<div class='chart-subtitle'>Evaluation on CPCB held-out data</div>", unsafe_allow_html=True)
        st.markdown(metric_card("Pearson R", "0.968"), unsafe_allow_html=True)
        st.markdown("<br>", unsafe_allow_html=True)
        st.markdown(metric_card("RMSE", "4.65 µg/m³"), unsafe_allow_html=True)
        st.markdown("<br>", unsafe_allow_html=True)
        st.markdown(metric_card("MAE", "3.12 µg/m³"), unsafe_allow_html=True)
        
        st.markdown("""
        <div style='margin-top:20px; font-size:12px; color:var(--text-muted)'>
        <b>Sources:</b> INSAT-3D, ERA5, CPCB
        </div>
        </div>
        """, unsafe_allow_html=True)

with tab2:
    st.markdown(f"### HCHO Anomalies (TROPOMI) - {selected_date}")
    col1, col2 = st.columns([2, 1])
    
    grid_hcho = generate_mock_grid("hcho", date_idx)
    
    with col1:
        m2 = folium.Map(location=[22.0, 80.0], zoom_start=4, tiles="CartoDB dark_matter")
        Geocoder().add_to(m2)
        for cell in grid_hcho:
            folium.Circle(
                location=[cell["lat"], cell["lng"]],
                radius=35000,
                color=cell["color"],
                fill=True,
                fill_opacity=cell["opacity"],
                weight=0,
                tooltip=f"HCHO: {cell['value']:.1f} x10^15"
            ).add_to(m2)
        st_folium(m2, width=700, height=500, returned_objects=[], key="hcho_map")

    with col2:
        st.markdown("<div class='chart-wrap'>", unsafe_allow_html=True)
        st.markdown("<div class='chart-title'>HCHO vs Fire Correlation</div>", unsafe_allow_html=True)
        st.markdown("<div class='chart-subtitle'>Lagged correlation over IGP</div>", unsafe_allow_html=True)
        
        df = pd.DataFrame({
            "month": dates,
            "hcho": [6.2, 7.1, 8.5, 11.2, 12.8, 14.5, 13.2, 10.5, 8.0],
            "fires": [120, 350, 800, 1500, 2100, 2800, 2400, 1100, 400]
        })
        
        fig = go.Figure()
        fig.add_trace(go.Scatter(x=df.month, y=df.hcho, fill='tozeroy', name='HCHO Column', marker=dict(color='#ec4899')))
        fig.add_trace(go.Scatter(x=df.month, y=df.fires, name='Active Fires', yaxis='y2', line=dict(color='#f97316', width=2)))
        
        # Highlight selected date
        fig.add_vline(x=selected_date, line_width=2, line_dash="dash", line_color="white")
        
        fig.update_layout(
            paper_bgcolor="rgba(0,0,0,0)",
            plot_bgcolor="rgba(0,0,0,0)",
            margin=dict(l=0, r=0, t=10, b=0),
            yaxis=dict(showgrid=False, color="#ec4899"),
            yaxis2=dict(showgrid=False, overlaying='y', side='right', color="#f97316"),
            xaxis=dict(showgrid=False, color="#94a3b8"),
            showlegend=False,
            height=300
        )
        st.plotly_chart(fig, use_container_width=True, config={"displayModeBar": False})
        
        st.markdown("""
        <div style='margin-top:10px; font-size:12px; color:var(--text-muted)'>
        <b>Sources:</b> Sentinel-5P, NASA FIRMS
        </div>
        </div>
        """, unsafe_allow_html=True)

with tab3:
    st.markdown("### 🛰️ 3D Spatial Analysis (Extraordinary Feature)")
    st.markdown("A breathtaking 3D topological view of the Air Quality Index across the Indo-Gangetic Plain. Hold **Shift + Drag** to tilt and rotate the map in 3D space.")
    
    # Use the actual grid data we generated for AQI so it matches perfectly
    grid_aqi_3d = generate_mock_grid("aqi", date_idx)
    df_3d = pd.DataFrame(grid_aqi_3d)
    
    df_3d['color_rgb'] = df_3d['color'].apply(hex_to_rgb)
    
    # PyDeck ColumnLayer creates proper 3D bars based on the 'value' column
    layer = pdk.Layer(
        "ColumnLayer",
        data=df_3d,
        get_position=["lng", "lat"],
        get_elevation="value",
        elevation_scale=500, # Exaggerate height for 3D effect
        radius=35000,
        get_fill_color="color_rgb",
        pickable=True,
        auto_highlight=True,
        extruded=True,
    )
    
    view_state = pdk.ViewState(
        latitude=22.0,
        longitude=80.0,
        zoom=4.0,
        pitch=50,
        bearing=15
    )
    
    r = pdk.Deck(
        layers=[layer],
        initial_view_state=view_state,
        tooltip={"text": "AQI Level: {value}"},
        map_style=None # Allows Streamlit to handle the basemap natively without Mapbox tokens
    )
    
    st.pydeck_chart(r, use_container_width=True)

with tab4:
    st.markdown("### Data Sources & Metadata")
    st.markdown("Provenance for the datasets used to train the CNN-LSTM and generate maps.")
    
    sources = [
        ("Aerosol Optical Depth (AOD)", "INSAT-3D", "MOSDAC / ISRO", "https://www.mosdac.gov.in/insat-3d-data-products"),
        ("Trace Gases (NO₂, SO₂, CO, O₃, HCHO)", "Sentinel-5P TROPOMI", "Google Earth Engine", "https://developers.google.com/earth-engine/datasets/catalog/sentinel-5p/"),
        ("Surface Air Quality", "Ground Stations", "CPCB", "https://airquality.cpcb.gov.in/ccr/#/caaqm-dashboard-all/caaqm-landing/caaqm-data-repository"),
        ("Active Fire Hotspots", "MODIS / VIIRS", "NASA FIRMS", "https://firms.modaps.eosdis.nasa.gov/active_fire/"),
        ("Meteorological Reanalysis", "ERA5 / IMDAA", "ECMWF", "https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels")
    ]
    
    for title, sat, prov, url in sources:
        st.markdown(f"""
        <div class="source-item">
            <div class="source-title">{title}</div>
            <div class="source-meta">{sat} • {prov}</div>
            <a href="{url}" target="_blank" style="color:var(--text); font-size:14px;">Access Data ↗</a>
        </div>
        """, unsafe_allow_html=True)
