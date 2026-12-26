const minisrv_service_file = true;

// DJ Engineer splash: logo first, then the city and road "connecting" screen.
const next_url = "wtv-home:/home?";
const on_road = request_headers.query.stage === "road";
// Respect the "fast splash" user setting by going straight to the home page.
const fast_splash = wtvshared.parseBool(session_data.getSessionData("fast_splash"));
headers = `200 OK
Connection: Keep-Alive
${on_road ? "" : "wtv-expire-all: wtv-\nwtv-expire-all: http\n"}Content-Type: text/html`

if (on_road) {
    data = `<html>
<head>
<display hideoptions nostatus showwhencomplete skipback clearback fontsize=medium>
<title>Connecting to DJ Engineer</title>
<meta http-equiv=Refresh content="5; url=${next_url}">
</head>
<body bgcolor="#000000" text="#449944">
<center>
<br><br><br>
<img src="wtv-star:/ROMCache/djconnecting.gif" width=420 height=42>
<br>
<img src="wtv-star:/ROMCache/djcity.gif" width=373 height=126>
<br>
<img src="wtv-star:/ROMCache/djroad.gif" width=144 height=90>
</center>
</body>
</html>`;
} else {
    data = `<html>
<head>
<display hideoptions nostatus showwhencomplete skipback clearback fontsize=medium>
<title>DJ Engineer</title>
<meta http-equiv=Refresh content="${fast_splash ? "0; url=" + next_url : "4; url=wtv-home:/splash?stage=road"}">
</head>
<body bgcolor="#000000" text="#449944">
<bgsound src="file://ROM/Sounds/Splash.mid">
<center>
<spacer type=block height=88 width=21><br>
<img src="wtv-star:/ROMCache/splash_minisrv.gif" width=232 height=174>
</center>
</body>
</html>`;
}
