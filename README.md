# local-weather-app
A Free Code Camp Challenge



User Story: I can see the weather in my current location.

User Story: I can see a different icon or background image (e.g. snowy mountain, hot desert) depending on the weather.

User Story: I can push a button to toggle between Fahrenheit and Celsius.

We recommend using the Open Weather API.

https://sliqric7053.github.io/local-weather-app/

## Weather Desk preview

This redesign targets the live `gh-pages` branch; the historical `master` source is separate. Serve locally with `python3 -m http.server 8000` and open <http://localhost:8000>. Search and weather require Open-Meteo. The app does not ask for coordinates on load. The local date shown comes from the forecast response.

The optional English assistant uses the browser's built-in Prompt API to choose one of three brief planning suggestions based on the displayed conditions and dated temperature range. It cannot change the weather data and does not provide a forecast or safety advisory. There is no remote inference, telemetry or fake fallback; an explicitly initiated model download may be offered on eligible devices. Manual search and units work without AI.

Run the adapter checks with `node --test local-ai.test.js`. They use test doubles, not an actual native model.

Local AI readiness is checked only after you select **Check local AI**. Chrome may prepare or download a model during this check; creating a session and generating a suggestion require a separate button press.
