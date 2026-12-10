# brief.json (night) -> brief-light.json (day): the same geometry and movers, other tones and light.
import json
b = json.load(open('brief.json'))
TONE = {
 'sky': '#b7b59c', 'skyglow': '#d6d0b6',
 'skyline': '#8f8d7a', 'towerL': '#77755f', 'blockR': '#74725d', 'towerLside': '#62604c', 'blockRside': '#605e4a',
 'ground': '#86805f', 'rubble': '#8a8674', 'slab': '#827e6c', 'station': '#a9a593', 'roof': '#b9b5a3',
 'mast': '#6f6d60', 'dish': '#c4c0ae', 'growth': '#6d7a4a', 'reedsL': '#6d7a4a', 'reedsR': '#6d7a4a',
 'door': '#2a2924', 'doorlamp': '#84371f', 'termpost': '#45433b', 'terminal': '#55544a', 'screen': '#4f9d98',
 'unitbase': '#4e4b42', 'unitbody': '#9a4a2a',
 'foreL': '#3a3832', 'foreR': '#3a3832', 'foreL2': '#4e4b42', 'foreR2': '#4e4b42', 'girder': '#403e37', 'girder2': '#55524a',
}
for s in b['shapes']:
    s['tone'] = TONE.get(s['id'], '#7d7b6a' if s['id'].startswith('farside') else s['tone'])
    if s['id'] == 'doorlamp': s['emis'] = 60
    if s['id'] == 'screen': s['emis'] = 90
# by day the ground has no lamp pools to break it: a worn path to the door and a darker patch of turf
i = next(k for k, s in enumerate(b['shapes']) if s['id'] == 'ground') + 1
G = {'kind': 'plane', 'pitch': 62, 'horizon': 0.62}
b['shapes'][i:i] = [
 {'id': 'turf', 'plane': 'play', 'kind': 'ellipse', 'box': [0.14, 0.855, 0.30, 0.13], 'tone': '#79754f', 'form': G, 'pattern': {'kind': 'streaks', 'cell': 0.03}},
 {'id': 'path', 'plane': 'play', 'kind': 'ellipse', 'box': [0.47, 0.825, 0.26, 0.11], 'tone': '#958f6d', 'form': G, 'pattern': 'none'},
 {'id': 'stationshade', 'plane': 'play', 'tone': '#5f5a40', 'form': G, 'pattern': 'none', 'outline': [[0.50, 0.808], [0.702, 0.808], [0.775, 0.862], [0.572, 0.862]]},
 {'id': 'turf2', 'plane': 'play', 'kind': 'ellipse', 'box': [0.66, 0.90, 0.24, 0.12], 'tone': '#7c7852', 'form': G, 'pattern': {'kind': 'streaks', 'cell': 0.03}},
]
# by day no lamp models the station: a shade side on its right, and the tall things throw their shadows
j = next(k for k, s in enumerate(b['shapes']) if s['id'] == 'station') + 1
b['shapes'].insert(j, {'id': 'stationside', 'plane': 'play', 'box': [0.655, 0.50, 0.045, 0.31], 'tone': '#8d8977', 'form': {'kind': 'plane', 'yaw': -55}, 'pattern': {'kind': 'panels', 'cell': 0.1}, 'cast': 'none'})
for s in b['shapes']:
    if s['id'] in ('unitbody', 'termpost'): s['cast'] = 'form'
# by day nothing pools on the ground: low dune ripples give it lit and shade bands
for s in b['shapes']:
    if s['id'] == 'ground': s['form'] = {'kind': 'plane', 'pitch': 62, 'horizon': 0.62, 'ridged': {'along': 'u', 'period': 0.22, 'profile': 'round'}}
# the plan's regions, true to the day's haze
for r in b['regions']:
    if r['name'] == 'skyline': r['L'] = [68, 90]
    if r['name'] == 'ground': r['L'] = [50, 72]
b['light'] = {
 'key': {'azimuth': 135, 'elevation': 42, 'color': '#fff1d2', 'intensity': 1.0},
 'fill': {'near': 0.55, 'far': 0.68},
 'haze': {'color': '#d3ccb1', 'from': 0.2, 'to': 0.52},
 'lamps': [],
 'mirrors': [],
}
json.dump(b, open('brief-light.json', 'w'), indent=1)
print('brief-light.json:', len(b['shapes']), 'shapes')
