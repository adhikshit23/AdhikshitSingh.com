# AdhikshitSingh.com

Open index.html in a recent browser. All runtime files are included. To preview on a local server instead, run the following in this folder and visit http://localhost:8000/.

    python -m http.server 8000 --bind 127.0.0.1

## Make it yours

1. Edit profile.js in a text editor. Update the profile fields and fill in the remaining prompts in brackets. Save and refresh the browser.
2. Put your PDF and images alongside index.html. Enter their exact file names in the resume, photo and image fields, including extensions. File names are case sensitive on GitHub Pages. Use full HTTPS URLs for external pages and a plain email address for email.
3. To add a project or certificate, duplicate one complete object from its opening brace through its closing comma inside projects or certificates. Edit the copy. The card and detail dialog appear automatically. Add school or internship entries in the same way under education or experience.
4. Check every link and image before publishing. Empty contact and verification links show prompts. Empty resume opens a message. Remove unused entries and only publish information intended for public access.

## Publish free with GitHub Pages

Create a public repository on GitHub. Upload the extracted site files and fonts folder directly to the repository root, including your own images and PDF. Commit to main. Open Settings → Pages. Select Deploy from a branch, then main and / (root). Save. When deployment finishes, use Visit site on that settings page. Commit changes to main for future updates.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Animation development

The browser uses sculpture.min.js. Only rebuild if you change sculpture.js. Run these commands with Node.js installed in a development copy of this folder.

    npm install --no-save three@0.188.0 esbuild@0.28.2
    npx esbuild sculpture.js --bundle --minify --outfile=sculpture.min.js

Keep node_modules out of the published repository. The static trefoil.png is the fallback for browsers without WebGL 2. Keep the accompanying Three.js, Manrope and IBM Plex Mono licenses.
