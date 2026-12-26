const minisrv_service_file = true;

// Switches the whole server between the DJ Engineer and classic WebTV looks.
const theme = require(wtvshared.getServiceDep("djtheme/djtheme.js", true));
const names = { "dj": "DJ Engineer", "classic": "Classic WebTV" };
const wanted = request_headers.query.set;
let current = theme.current();
let problem = null;

if (names[wanted] && wanted !== current) {
	try {
		theme.apply(wanted);
		current = wanted;
	} catch (e) {
		problem = "Sorry, the theme could not be changed. See the server window for details.";
		console.error(" * Theme change failed:", e);
	}
}

if (names[wanted] && !problem) {
	// Expire everything so that no page or picture from the other theme is left behind
	headers = `200 OK
Connection: Keep-Alive
wtv-expire-all: wtv-
wtv-noback-all: wtv-
Content-Type: text/html`;
	data = `<html>
<head>
<display hideoptions nostatus skipback clearback fontsize=medium>
<title>Changing theme</title>
<meta http-equiv=Refresh content="1; url=wtv-home:/splash?">
</head>
<body bgcolor="#000000" text="#E6E1D6">
<center><spacer type=block height=150 width=1><br>
Switching to ${names[current]}...
</center>
</body>
</html>`;
} else {
	const choice = function (id, about) {
		return `<tr><td height=30 width=190><font color="#FFD36B"><b>${names[id]}</b></font>
<td>${(id === current) ? "In use now" : `<a href="wtv-setup:/theme?set=${id}">Switch to this</a>`}
<tr><td colspan=2><font size=-1>${about}</font>
<tr><td colspan=2 height=18>
`;
	}
	headers = `200 OK
Connection: Keep-Alive
wtv-expire: wtv-setup:/theme
Content-Type: text/html`;
	data = `<html>
<head>
<title>Theme</title>
<display nosave nosend>
</head>
<body bgcolor="#0B0A0E" text="#E6E1D6" link="#FFB400" vlink="#FFB400" fontsize=medium hspace=20 vspace=14>
<img src="${minisrv_config.config.service_logo}" width=87 height=67><br>
<font size=+2 color="#FFFFFF"><shadow><b>Theme</b></shadow></font>
<hr>
${problem ? `<font color="#FF8A5C">${problem}</font><br><br>` : ""}<table cellspacing=0 cellpadding=0 width=500>
${choice("dj", "Black and gold, with the city skyline.")}${choice("classic", "The original WebTV colors and logo.")}</table>
<font size=-1>This changes the look for everyone who uses this server.</font><br><br>
<a href="wtv-setup:/setup">Settings</a> &nbsp;&nbsp; <a href="wtv-home:/home">Home</a>
</body>
</html>`;
}
