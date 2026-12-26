# Themes for minisrv

Two looks for the WebTV pages, switchable at any time:

- **dj**: DJ Engineer, black and gold with the city skyline
- **classic**: the original WebTV colours and logo, with a WebTV splash

Copy this folder to `UserServiceDeps/djtheme` inside the folder that contains `app.js`, then run from there:

    node UserServiceDeps/djtheme/djtheme.js dj
    node UserServiceDeps/djtheme/djtheme.js classic
    node UserServiceDeps/djtheme/djtheme.js off

`off` removes everything the tool added. Once either theme is on, it can also be changed from the
client, under Settings > Theme (`wtv-setup:/theme`). Any user of the server can do that, and it
changes the look for everyone.

Stock files are never modified. After updating the server, run the command again so that the themed
pages are rebuilt from the new version.
