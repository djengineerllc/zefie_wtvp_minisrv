const minisrv_service_file = true;

headers =`200 OK
Connection: Keep-Alive
wtv-expire-all: wtv-home:/splash
Content-type: text/html`

const cryptstatus = (socket.secure ? "Encrypted" : "Not Encrypted")
const comp_type = wtvmime.shouldWeCompress(socket.ssid,'text/html');
let compstatus = "uncompressed";
switch (comp_type) {
	case 1:
		compstatus = "wtv-lzpf";
		break;
	case 2:
		compstatus = "gzip (level 9)";
		break;
}

const wtv_system_sysconfig = session_data.get("wtv-system-sysconfig");
const wtv_client_bootrom_version = session_data.get("wtv-client-bootrom-version");
const wtv_system_chipversion_str = session_data.get("wtv-system-chipversion");
const notImplementedAlert = new clientShowAlert({
	'image': minisrv_config.config.service_logo,
	'message': "This feature is not available.",
	'buttonlabel1': "Okay",
	'buttonaction1': "client:donothing",
	'noback': true,
}).getURL();

const ownMinisrv = new clientShowAlert({
	'image': minisrv_config.config.service_logo,
	'message': "To run your own minisrv, please visit the following link on your PC:<br><br><strong>https://zef.pw/minisrv</strong>",
	'buttonlabel1': "Okay",
	'buttonaction1': "client:donothing",
	'noback': true,
}).getURL();

const supportZefieAlert = new clientShowAlert({
	'image': minisrv_config.config.service_logo,
	'message': "If you would like to support zefie or minisrv, please visit the following link on your PC:<br><br><font size=-1><strong>https://zef.pw/helpminisrv</strong></font>",
	'buttonlabel1': "Okay",
	'buttonaction1': "client:donothing",
	'noback': true,
}).getURL();


if (ssid_sessions[socket.ssid].get("wtv-used-8675309") || ssid_sessions[socket.ssid].get("wtv-need-upgrade")) {
data =`<html>
<head>
<title>MiniBrowser Home</title>
<body text=cbcbcb bgcolor=4c5a67 vlink=dddddd link=dddddd hspace=0 vspace=0 fontsize=medium>
<table cellspacing=0 cellpadding=0>
<tr><td>
<td width=100% height=80 valign=top align=left novtilebg>
<spacer type=block width=11 height=11><br>
<spacer type=block width=10 height=1>
<img src=file://ROM/Cache/WebTVLogoJewel.gif width=90 height=69>
<td width=100% height=80 valign=top novtilebg><td abswidth=460 height=54 valign=top align=right novtilebg><spacer height=32 type=block><b><shadow><blackface><font color=cbcbcb>MiniBrowser Home &nbsp; </font></blackface></shadow></b>
</td></tr></table>
<table>
<tr align=top>
<td width=10 height=10>
<td valign=top width=100%>
<tr>
<td>
</table>

<table>
<tr><td>
<ul>
<li><a href="wtv-tricks:/tricks">WTV Tricks</a></li>
<li><a href="wtv-flashrom:/big-willie">Big Willie</a> (Custom ROMs)</li>
<li><a href="wtv-flashrom:/willie">Ultra Willie</a> (Stock ROMs)</li>
<li><a href="wtv-head-waiter:/no-mini">Get me outta here!</a> (Unset MiniBrowser Flags)</li>
</ul>
<br>

<form name="urlaccess">
&nbsp;<input type="text" name="visitsite" value="wtv-" border="1" bgcolor="#BBAEC8" text="#423852" cursor="#423852" align="center" width="314" executeurl autoactivate>
<input type="submit" value="Go" width=20>
</form>
`
} else {
const user_name = session_data.getSessionData("subscriber_username") || "guest";
let unread_mail = 0;
try {
	if (session_data.getSessionData("registered")) unread_mail = parseInt(session_data.mailstore.countUnreadMessages(0)) || 0;
} catch (e) {
	unread_mail = 0; // never let a mail problem stop the home page from loading
}
const img = "wtv-star:/ROMCache/";

// one button in the gold bar under the banner
const navItem = function (label, url, width) {
	return `<td abswidth=${width} height=26 align=center valign=middle href="${url}"><font color="#FFD36B"><shadow><b>${label}</b></shadow></font>\n`;
}

// one side panel: gold heading, then a list of links
const panel = function (title, items) {
	let out = `<table bgcolor="#1C1A22" border=0 cellspacing=0 cellpadding=0 width=132>
<tr><td colspan=2 height=22 valign=middle background="${img}djcolhead.gif" bgcolor="#3A2B0B"><font color="#FFFFFF"><b>&nbsp;${title}</b></font>
<tr><td colspan=2 absheight=3>\n`;
	items.forEach(function (item) {
		out += `<tr><td abswidth=7><td abswidth=125 height=20 valign=middle href="${item[1]}"><font color="#FFB400">&#149;</font><font color="#E6E1D6">&nbsp;${item[0]}</font>\n`;
	});
	return out + `<tr><td colspan=2 absheight=4>\n</table>\n`;
}

const heading = function (title) {
	return `<tr><td height=22 valign=middle background="${img}djcolhead.gif" bgcolor="#3A2B0B"><font color="#FFFFFF"><b>&nbsp;${title}</b></font>\n<tr><td absheight=5>\n`;
}

data = `<html><head>
<display hspace=0 vspace=0 fontsize=small showwhencomplete>
<title>
Home for ${user_name}
</title>
</head>
<body bgcolor="#0B0A0E" link="#FFB400" text="#E6E1D6" vlink="#FFB400">
<table border=0 cellspacing=0 cellpadding=0 width=560 bgcolor="#000000" background="${img}djbanner.gif">
<tr>
<td abswidth=112 absheight=88 align=center valign=middle><img src="${minisrv_config.config.service_logo}" width=94 height=73>
<td abswidth=448 absheight=88 valign=top><spacer type=block height=12 width=1><br>
<font size=+2 color="#FFFFFF"><shadow><b>Hey, ${user_name}</b></shadow></font><br>
<spacer type=block height=6 width=1><br>
<img src="${img}djeq.gif" width=54 height=20>
</table>
<table border=0 cellspacing=0 cellpadding=0 width=560 bgcolor="#2A1F08" background="${img}djbar.gif">
<tr>
${navItem("Mail" + (unread_mail > 0 ? ` (${unread_mail})` : ""), "wtv-mail:/listmail", 82)}${navItem("Favorites", "wtv-favorite:/favorite", 92)}${navItem("Music", "wtv-setup:/sound", 72)}${navItem("Search", "http://frogfind.com", 78)}${navItem("ROMs", "wtv-flashrom:/willie", 72)}${navItem("Settings", "wtv-setup:/setup", 92)}${navItem("Help", "wtv-guide:/help?topic=Index&subtopic=Glossary", 72)}</table>
<table border=0 cellspacing=0 cellpadding=0 width=560>
<tr><td colspan=7 absheight=7>
<tr>
<td abswidth=6>
<td abswidth=132 valign=top>
${panel("Community", [
	["Chat", "wtv-chat:/home"],
	["Discuss", "wtv-news:/lobby"],
	["Messenger", "wtv-setup:/messenger"]
])}<spacer type=block height=6 width=1><br>
${panel("Account", [
	["Relogin", "client:relogin"],
	["Configure", "wtv-setup:/serve-billing-overview"],
	["Password", "wtv-setup:/edit-password"],
	["Add User", "wtv-setup:/accounts"],
	(session_data.getSessionData("registered")) ? ["Unregister", "wtv-tricks:/unregister"] : ["Register", "wtv-tricks:/register"]
])}<td abswidth=8>
<td abswidth=268 valign=top>
<table border=0 cellspacing=0 cellpadding=0 width=268>
${heading("Go to a page")}<tr><td>
<form name="urlaccess">
<input type="text" name="visitsite" value="wtv-" border="1" bgcolor="#1C1A22" text="#FFD36B" cursor="#FFB400" width="206" executeurl autoactivate>
<input type="submit" value="Go" width=20>
</form>
<tr><td absheight=5>
${heading("Welcome")}<tr><td valign=top>
You have ${unread_mail > 0 ? `<a href="wtv-mail:/listmail"><b>${unread_mail} new message${unread_mail === 1 ? "" : "s"}</b></a>` : "no new mail"}.<br>
This server is operated by ${minisrv_config.config.service_owner}.<br>
${(typeof minisrv_config.config.service_description === "string") ? minisrv_config.config.service_description : ""}
<tr><td absheight=7>
${heading("Try these")}<tr><td valign=top>
<font color="#FFB400">&#149;</font>&nbsp;<a href="proto://www.webtv.net/">Protoweb</a>: the web as it was<br>
<font color="#FFB400">&#149;</font>&nbsp;<a href="wtv-tricks:/charmap">WebTV Character Map</a><br>
<spacer type=block height=6 width=1><br>
<font size=-1 color="#8F897C">minisrv ${minisrv_version_string.split(" ")[3]} by zefie</font>
</table>
<td abswidth=8>
<td abswidth=132 valign=top>
${panel("Tools", [
	["WTV Tricks", "wtv-tricks:/tricks"],
	["Pagebuilder", "wtv-author:/documents"],
	["Clear Cache", "wtv-tricks:/blastbacklist?return_to=wtv-home:/home"]
])}<spacer type=block height=6 width=1><br>
${panel("More Stuff", [
	["Switch server", "wtv-tricks:/cSetup"],
	["Run a server", ownMinisrv],
	["Archives", "http://archive.midnightchannel.net/zefie/media/"],
	["Help zefie", supportZefieAlert],
	["Change theme", "wtv-setup:/theme"]
])}<td abswidth=6>
</table>
`
}
data += "</body>\n</html>";
