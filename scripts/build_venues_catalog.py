"""Build Multi-Sport Venue Catalog (134+ FBS stadiums, 32 NHL arenas, 30 MLB ballparks)."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from typing import Any

import requests

from cfbd_client import CFBDClient
from config import DATA_DIR, normalize_team_name

# Exact coordinates & metadata for all 32 NHL Arenas and 30 MLB Ballparks
NHL_VENUES: list[tuple[str, str, str, str, str, float, float]] = [
    ("Anaheim Ducks", "Honda Center", "Pacific", "Anaheim", "CA", 33.8078, -117.8765),
    ("Utah Hockey Club", "Delta Center", "Central", "Salt Lake City", "UT", 40.7683, -111.9011),
    ("Boston Bruins", "TD Garden", "Atlantic", "Boston", "MA", 42.3662, -71.0621),
    ("Buffalo Sabres", "KeyBank Center", "Atlantic", "Buffalo", "NY", 42.8750, -78.8764),
    ("Calgary Flames", "Scotiabank Saddledome", "Pacific", "Calgary", "AB", 51.0374, -114.0519),
    ("Carolina Hurricanes", "Lenovo Center", "Metropolitan", "Raleigh", "NC", 35.8033, -78.7219),
    ("Chicago Blackhawks", "United Center", "Central", "Chicago", "IL", 41.8807, -87.6742),
    ("Colorado Avalanche", "Ball Arena", "Central", "Denver", "CO", 39.7487, -105.0077),
    ("Columbus Blue Jackets", "Nationwide Arena", "Metropolitan", "Columbus", "OH", 39.9693, -83.0061),
    ("Dallas Stars", "American Airlines Center", "Central", "Dallas", "TX", 32.7905, -96.8103),
    ("Detroit Red Wings", "Little Caesars Arena", "Atlantic", "Detroit", "MI", 42.3411, -83.0550),
    ("Edmonton Oilers", "Rogers Place", "Pacific", "Edmonton", "AB", 53.5469, -113.4979),
    ("Florida Panthers", "Amerant Bank Arena", "Atlantic", "Sunrise", "FL", 26.1584, -80.3256),
    ("Los Angeles Kings", "Crypto.com Arena", "Pacific", "Los Angeles", "CA", 34.0430, -118.2673),
    ("Minnesota Wild", "Xcel Energy Center", "Central", "Saint Paul", "MN", 44.9448, -93.1011),
    ("Montreal Canadiens", "Bell Centre", "Atlantic", "Montreal", "QC", 45.4961, -73.5693),
    ("Nashville Predators", "Bridgestone Arena", "Central", "Nashville", "TN", 36.1592, -86.7785),
    ("New Jersey Devils", "Prudential Center", "Metropolitan", "Newark", "NJ", 40.7336, -74.1711),
    ("New York Islanders", "UBS Arena", "Metropolitan", "Elmont", "NY", 40.7118, -73.7260),
    ("New York Rangers", "Madison Square Garden", "Metropolitan", "New York", "NY", 40.7505, -73.9934),
    ("Ottawa Senators", "Canadian Tire Centre", "Atlantic", "Ottawa", "ON", 45.2969, -75.9272),
    ("Philadelphia Flyers", "Wells Fargo Center", "Metropolitan", "Philadelphia", "PA", 39.9012, -75.1720),
    ("Pittsburgh Penguins", "PPG Paints Arena", "Metropolitan", "Pittsburgh", "PA", 40.4396, -79.9893),
    ("San Jose Sharks", "SAP Center", "Pacific", "San Jose", "CA", 37.3328, -121.9012),
    ("Seattle Kraken", "Climate Pledge Arena", "Pacific", "Seattle", "WA", 47.6221, -122.3540),
    ("St. Louis Blues", "Enterprise Center", "Central", "St. Louis", "MO", 38.6268, -90.2026),
    ("Tampa Bay Lightning", "Amalie Arena", "Atlantic", "Tampa", "FL", 27.9428, -82.4518),
    ("Toronto Maple Leafs", "Scotiabank Arena", "Atlantic", "Toronto", "ON", 43.6435, -79.3791),
    ("Vancouver Canucks", "Rogers Arena", "Pacific", "Vancouver", "BC", 49.2778, -123.1089),
    ("Vegas Golden Knights", "T-Mobile Arena", "Pacific", "Las Vegas", "NV", 36.1029, -115.1785),
    ("Washington Capitals", "Capital One Arena", "Metropolitan", "Washington", "DC", 38.8981, -77.0209),
    ("Winnipeg Jets", "Canada Life Centre", "Central", "Winnipeg", "MB", 49.8928, -97.1436),
]

MLB_VENUES: list[tuple[str, str, str, str, str, float, float]] = [
    ("Arizona Diamondbacks", "Chase Field", "NL West", "Phoenix", "AZ", 33.4455, -112.0667),
    ("Atlanta Braves", "Truist Park", "NL East", "Atlanta", "GA", 33.8907, -84.4677),
    ("Baltimore Orioles", "Oriole Park at Camden Yards", "AL East", "Baltimore", "MD", 39.2841, -76.6215),
    ("Boston Red Sox", "Fenway Park", "AL East", "Boston", "MA", 42.3467, -71.0972),
    ("Chicago Cubs", "Wrigley Field", "NL Central", "Chicago", "IL", 41.9484, -87.6553),
    ("Chicago White Sox", "Rate Field", "AL Central", "Chicago", "IL", 41.8299, -87.6338),
    ("Cincinnati Reds", "Great American Ball Park", "NL Central", "Cincinnati", "OH", 39.0979, -84.5082),
    ("Cleveland Guardians", "Progressive Field", "AL Central", "Cleveland", "OH", 41.4962, -81.6852),
    ("Colorado Rockies", "Coors Field", "NL West", "Denver", "CO", 39.7559, -104.9942),
    ("Detroit Tigers", "Comerica Park", "AL Central", "Detroit", "MI", 42.3390, -83.0485),
    ("Houston Astros", "Daikin Park", "AL West", "Houston", "TX", 29.7573, -95.3555),
    ("Kansas City Royals", "Kauffman Stadium", "AL Central", "Kansas City", "MO", 39.0517, -94.4803),
    ("Los Angeles Angels", "Angel Stadium", "AL West", "Anaheim", "CA", 33.8003, -117.8827),
    ("Los Angeles Dodgers", "Dodger Stadium", "NL West", "Los Angeles", "CA", 34.0739, -118.2400),
    ("Miami Marlins", "loanDepot park", "NL East", "Miami", "FL", 25.7781, -80.2197),
    ("Milwaukee Brewers", "American Family Field", "NL Central", "Milwaukee", "WI", 43.0280, -87.9712),
    ("Minnesota Twins", "Target Field", "AL Central", "Minneapolis", "MN", 44.9817, -93.2776),
    ("New York Mets", "Citi Field", "NL East", "Queens", "NY", 40.7571, -73.8458),
    ("New York Yankees", "Yankee Stadium", "AL East", "Bronx", "NY", 40.8296, -73.9262),
    ("Athletics", "Sutter Health Park", "AL West", "West Sacramento", "CA", 38.5804, -121.5138),
    ("Philadelphia Phillies", "Citizens Bank Park", "NL East", "Philadelphia", "PA", 39.9061, -75.1665),
    ("Pittsburgh Pirates", "PNC Park", "NL Central", "Pittsburgh", "PA", 40.4469, -80.0057),
    ("San Diego Padres", "Petco Park", "NL West", "San Diego", "CA", 32.7076, -117.1570),
    ("San Francisco Giants", "Oracle Park", "NL West", "San Francisco", "CA", 37.7786, -122.3893),
    ("Seattle Mariners", "T-Mobile Park", "AL West", "Seattle", "WA", 47.5914, -122.3325),
    ("St. Louis Cardinals", "Busch Stadium", "NL Central", "St. Louis", "MO", 38.6226, -90.1928),
    ("Tampa Bay Rays", "Tropicana Field", "AL East", "St. Petersburg", "FL", 27.7682, -82.6534),
    ("Texas Rangers", "Globe Life Field", "AL West", "Arlington", "TX", 32.7473, -97.0842),
    ("Toronto Blue Jays", "Rogers Centre", "AL East", "Toronto", "ON", 43.6414, -79.3894),
    ("Washington Nationals", "Nationals Park", "NL East", "Washington", "DC", 38.8730, -77.0074),
]


def _fetch_espn_logos(sport_path: str) -> dict[str, str]:
    logos: dict[str, str] = {}
    try:
        res = requests.get(f"https://site.api.espn.com/apis/site/v2/sports/{sport_path}/teams?limit=50", timeout=15)
        res.raise_for_status()
        data = res.json()
        for item in data.get("sports", [{}])[0].get("leagues", [{}])[0].get("teams", []):
            tm = item.get("team") or {}
            name = tm.get("displayName")
            logo = (tm.get("logos") or [{}])[0].get("href")
            if name and logo:
                logos[name] = logo
    except Exception:
        pass
    return logos


def build_venues_catalog(season: int = 2026) -> dict[str, Any]:
    client = CFBDClient()
    fbs_rows = client.get("/teams/fbs", {"year": season}, use_cache=True, ttl_seconds=86400) or []
    cfbd_venues = client.get("/venues", {}, use_cache=True, ttl_seconds=86400) or []
    venue_by_id = {int(v["id"]): v for v in cfbd_venues if v.get("id")}

    venues: list[dict[str, Any]] = []

    for row in fbs_rows:
        team = normalize_team_name(row.get("school"))
        loc = row.get("location") or {}
        vid = loc.get("id") or loc.get("venue_id")
        v_obj = venue_by_id.get(int(vid)) if vid else None
        lat = loc.get("latitude") or (v_obj.get("latitude") if v_obj else None)
        lng = loc.get("longitude") or (v_obj.get("longitude") if v_obj else None)
        if lat is None or lng is None:
            continue
        venues.append({
            "venue_id": f"cfb_{vid or team.lower().replace(' ', '_')}",
            "sport": "CFB",
            "name": loc.get("name") or (v_obj.get("name") if v_obj else f"{team} Stadium"),
            "team": team,
            "division": str(row.get("conference") or "FBS Independents"),
            "city": loc.get("city") or (v_obj.get("city") if v_obj else ""),
            "state": loc.get("state") or (v_obj.get("state") if v_obj else ""),
            "capacity": loc.get("capacity") or (v_obj.get("capacity") if v_obj else None),
            "lat": round(float(lat), 5),
            "lng": round(float(lng), 5),
            "logo": (row.get("logos") or [None])[0],
        })

    nhl_logos = _fetch_espn_logos("hockey/nhl")
    for team, name, div, city, state, lat, lng in NHL_VENUES:
        venues.append({
            "venue_id": f"nhl_{team.lower().replace(' ', '_').replace('.', '')}",
            "sport": "NHL",
            "name": name,
            "team": team,
            "division": div,
            "city": city,
            "state": state,
            "capacity": None,
            "lat": lat,
            "lng": lng,
            "logo": nhl_logos.get(team),
        })

    mlb_logos = _fetch_espn_logos("baseball/mlb")
    for team, name, div, city, state, lat, lng in MLB_VENUES:
        venues.append({
            "venue_id": f"mlb_{team.lower().replace(' ', '_').replace('.', '')}",
            "sport": "MLB",
            "name": name,
            "team": team,
            "division": div,
            "city": city,
            "state": state,
            "capacity": None,
            "lat": lat,
            "lng": lng,
            "logo": mlb_logos.get(team),
        })

    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "counts": {
            "CFB": sum(1 for v in venues if v["sport"] == "CFB"),
            "NHL": sum(1 for v in venues if v["sport"] == "NHL"),
            "MLB": sum(1 for v in venues if v["sport"] == "MLB"),
        },
        "venues": venues,
    }

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out_path = DATA_DIR / "venues.json"
    out_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {out_path} ({out_path.stat().st_size / 1024:.1f} KB, counts={payload['counts']})")
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Multi-Sport Stadiums Catalog")
    parser.add_argument("--season", type=int, default=2026)
    args = parser.parse_args()
    build_venues_catalog(season=args.season)


if __name__ == "__main__":
    main()
