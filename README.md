# PoE Skill Tree Heat Map

Clickable Path of Exile 2 passive skill tree for communicating allocation, targets, distances, and potential synergy.

Open `index.html` or the GitHub Pages site. It is a single self-contained HTML/CSS/JS file with:

- clickable passive nodes with pan/zoom
- allocated/target marking and shortest-path distances
- a dropdown of builds supplied by the user, with Shield Wall first and an off option
- combinable intention themes
- a synergy heat map irradiating through connections, based on node keywords, stat numbers, node type, build relevance, and graph distance
- state/build JSON export and import
- an in-file handoff section explaining the data schema, build format, heat-map logic, and how another AI can continue the project

This is a communication/planning surface only. It does not affect the game and does not sync automatically with any AI; export the state JSON and give it to your AI, then import builds/state it returns.
